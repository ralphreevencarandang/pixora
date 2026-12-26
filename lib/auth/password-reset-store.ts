import {
  RESET_COOLDOWN_SECONDS,
  RESET_MAX_SENDS,
  RESET_RATE_WINDOW_SECONDS,
  RESET_TOKEN_TTL_SECONDS,
} from "@/lib/auth/password-reset-config";
import {
  generatePasswordResetToken,
  hashPasswordResetToken,
} from "@/lib/auth/password-reset-crypto";
import { pool } from "@/lib/db";

export type ResetRow = {
  email: string;
  user_id: string | null;
  token_hash: string | null;
  expires_at: Date | null;
  used_at: Date | null;
  created_at: Date;
  last_sent_at: Date;
  window_started_at: Date;
  send_count: number;
};

export type AccountLookup = {
  id: string;
  hasPassword: boolean;
  oauthProviders: string[];
};

export type Reservation =
  | { status: "reserved"; token: string; tokenHash: string; previousRow: ResetRow | null }
  | { status: "cooldown"; retryAfterSeconds: number }
  | { status: "rate-limited"; retryAfterSeconds: number };

export async function reserveResetSend(email: string): Promise<Reservation> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const existing = await client.query<ResetRow>(
      "SELECT * FROM password_reset_tokens WHERE email = $1 FOR UPDATE",
      [email],
    );
    const previousRow = existing.rows[0] ?? null;
    const now = new Date();
    let sendCount = 1;
    let windowStartedAt = now;

    if (previousRow) {
      const cooldownMs =
        previousRow.last_sent_at.getTime() + RESET_COOLDOWN_SECONDS * 1000 - now.getTime();
      if (cooldownMs > 0) {
        await client.query("ROLLBACK");
        return { status: "cooldown", retryAfterSeconds: Math.ceil(cooldownMs / 1000) };
      }

      const windowMs = RESET_RATE_WINDOW_SECONDS * 1000;
      const windowEndsAt = previousRow.window_started_at.getTime() + windowMs;
      if (now.getTime() < windowEndsAt) {
        if (previousRow.send_count >= RESET_MAX_SENDS) {
          await client.query("ROLLBACK");
          return {
            status: "rate-limited",
            retryAfterSeconds: Math.max(1, Math.ceil((windowEndsAt - now.getTime()) / 1000)),
          };
        }
        sendCount = previousRow.send_count + 1;
        windowStartedAt = previousRow.window_started_at;
      }
    }

    const token = generatePasswordResetToken();
    const tokenHash = hashPasswordResetToken(token);
    const expiresAt = new Date(now.getTime() + RESET_TOKEN_TTL_SECONDS * 1000);

    await client.query(
      `INSERT INTO password_reset_tokens
         (email, user_id, token_hash, expires_at, used_at, created_at, last_sent_at, window_started_at, send_count)
       VALUES ($1, NULL, $2, $3, NULL, $4, $4, $5, $6)
       ON CONFLICT (email) DO UPDATE SET
         user_id = NULL,
         token_hash = EXCLUDED.token_hash,
         expires_at = EXCLUDED.expires_at,
         used_at = NULL,
         created_at = EXCLUDED.created_at,
         last_sent_at = EXCLUDED.last_sent_at,
         window_started_at = EXCLUDED.window_started_at,
         send_count = EXCLUDED.send_count`,
      [email, tokenHash, expiresAt, now, windowStartedAt, sendCount],
    );
    await client.query("COMMIT");
    return { status: "reserved", token, tokenHash, previousRow };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

export async function restoreResetRow(email: string, previousRow: ResetRow | null) {
  if (!previousRow) {
    await pool.query("DELETE FROM password_reset_tokens WHERE email = $1", [email]);
    return;
  }
  await pool.query(
    `UPDATE password_reset_tokens
     SET user_id = $2, token_hash = $3, expires_at = $4, used_at = $5, created_at = $6,
         last_sent_at = $7, window_started_at = $8, send_count = $9
     WHERE email = $1`,
    [
      email,
      previousRow.user_id,
      previousRow.token_hash,
      previousRow.expires_at,
      previousRow.used_at,
      previousRow.created_at,
      previousRow.last_sent_at,
      previousRow.window_started_at,
      previousRow.send_count,
    ],
  );
}

export async function clearResetToken(email: string, tokenHash: string) {
  await pool.query(
    `UPDATE password_reset_tokens
     SET user_id = NULL, token_hash = NULL, expires_at = NULL, used_at = NULL
     WHERE email = $1 AND token_hash = $2`,
    [email, tokenHash],
  );
}

export async function attachResetUser(email: string, userId: string, tokenHash: string) {
  await pool.query(
    "UPDATE password_reset_tokens SET user_id = $2 WHERE email = $1 AND token_hash = $3",
    [email, userId, tokenHash],
  );
}

export async function findAccount(email: string): Promise<AccountLookup | null> {
  const result = await pool.query<AccountLookup>(
    `SELECT u.id,
       EXISTS (
         SELECT 1 FROM neon_auth.account a
         WHERE a."userId" = u.id AND a."providerId" = 'credential' AND a.password IS NOT NULL
       ) AS "hasPassword",
       COALESCE((
         SELECT array_agg(DISTINCT a."providerId" ORDER BY a."providerId")
         FROM neon_auth.account a
         WHERE a."userId" = u.id AND a."providerId" IN ('google', 'github')
       ), ARRAY[]::text[]) AS "oauthProviders"
     FROM neon_auth."user" u
     WHERE lower(u.email) = $1
     LIMIT 1`,
    [email],
  );
  return result.rows[0] ?? null;
}

export async function restoreClaimedToken(email: string, tokenHash: string) {
  await pool
    .query(
      `UPDATE password_reset_tokens SET token_hash = $2, used_at = NULL
       WHERE email = $1 AND token_hash IS NULL AND used_at IS NOT NULL`,
      [email, tokenHash],
    )
    .catch((error) => console.error("Could not restore claimed reset token.", error));
}
