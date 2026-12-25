import { normalizeEmail } from "@/lib/auth/otp-config";
import {
  hashPasswordResetToken,
  isPlausibleResetToken,
} from "@/lib/auth/password-reset-crypto";
import {
  sendOAuthSignInNoticeEmail,
  sendPasswordResetEmail,
} from "@/lib/auth/password-reset-email";
import {
  attachResetUser,
  clearResetToken,
  findAccount,
  reserveResetSend,
  restoreClaimedToken,
  restoreResetRow,
  type ResetRow,
} from "@/lib/auth/password-reset-store";
import { resetNeonAuthPassword } from "@/lib/auth/neon-password-reset";
import { pool } from "@/lib/db";
import { readSmtpConfig } from "@/lib/mailer";

export type RequestResetResult =
  | { status: "sent" }
  | { status: "oauth-notice"; providers: string[] }
  | { status: "not-found" }
  | { status: "cooldown"; retryAfterSeconds: number }
  | { status: "rate-limited"; retryAfterSeconds: number }
  | { status: "mail-unavailable" }
  | { status: "mail-failed" };

export type PasswordResetTokenStatus = "valid" | "invalid" | "expired";

export type ConfirmResetResult =
  | { status: "reset"; email: string }
  | { status: "invalid-token" }
  | { status: "expired-token" }
  | { status: "failed" };

export async function requestPasswordReset(input: {
  email: string;
  origin: string;
}): Promise<RequestResetResult> {
  const smtpConfig = readSmtpConfig();
  if (!smtpConfig) return { status: "mail-unavailable" };

  const email = normalizeEmail(input.email);
  const account = await findAccount(email);
  if (!account || (!account.hasPassword && account.oauthProviders.length === 0)) {
    return { status: "not-found" };
  }

  const reservation = await reserveResetSend(email);
  if (reservation.status !== "reserved") return reservation;

  try {
    if (!account.hasPassword) {
      try {
        await sendOAuthSignInNoticeEmail(smtpConfig, {
          to: email,
          providers: account.oauthProviders,
        });
      } catch (error) {
        console.error("Could not send OAuth sign-in notice email.", error);
        await restoreResetRow(email, reservation.previousRow).catch((restoreError) =>
          console.error("Could not restore password reset row.", restoreError),
        );
        return { status: "mail-failed" };
      }
      await clearResetToken(email, reservation.tokenHash);
      return { status: "oauth-notice", providers: account.oauthProviders };
    }

    await attachResetUser(email, account.id, reservation.tokenHash);
    try {
      await sendPasswordResetEmail(smtpConfig, {
        to: email,
        origin: input.origin,
        token: reservation.token,
      });
    } catch (error) {
      console.error("Could not send password reset email.", error);
      await restoreResetRow(email, reservation.previousRow).catch((restoreError) =>
        console.error("Could not restore password reset row.", restoreError),
      );
      return { status: "mail-failed" };
    }
    return { status: "sent" };
  } catch (error) {
    await restoreResetRow(email, reservation.previousRow).catch(() => {});
    throw error;
  }
}

export async function getPasswordResetTokenStatus(
  tokenInput: string,
): Promise<PasswordResetTokenStatus> {
  const token = tokenInput.trim();
  if (!isPlausibleResetToken(token)) return "invalid";

  const result = await pool.query<Pick<ResetRow, "user_id" | "expires_at" | "used_at">>(
    "SELECT user_id, expires_at, used_at FROM password_reset_tokens WHERE token_hash = $1 LIMIT 1",
    [hashPasswordResetToken(token)],
  );
  const row = result.rows[0];
  if (!row || !row.user_id || row.used_at || !row.expires_at) return "invalid";
  if (row.expires_at.getTime() <= Date.now()) return "expired";
  return "valid";
}

export async function confirmPasswordReset(
  tokenInput: string,
  newPassword: string,
): Promise<ConfirmResetResult> {
  const token = tokenInput.trim();
  if (!isPlausibleResetToken(token)) return { status: "invalid-token" };
  const tokenHash = hashPasswordResetToken(token);

  const found = await pool.query<{
    email: string;
    user_id: string | null;
    expires_at: Date | null;
    used_at: Date | null;
  }>(
    "SELECT email, user_id, expires_at, used_at FROM password_reset_tokens WHERE token_hash = $1 LIMIT 1",
    [tokenHash],
  );
  const row = found.rows[0];
  if (!row || !row.user_id || row.used_at) return { status: "invalid-token" };
  if (!row.expires_at || row.expires_at.getTime() <= Date.now()) return { status: "expired-token" };

  const claimed = await pool.query<{ email: string; user_id: string }>(
    `UPDATE password_reset_tokens
     SET token_hash = NULL, used_at = now()
     WHERE email = $1 AND token_hash = $2 AND used_at IS NULL AND expires_at > now()
     RETURNING email, user_id`,
    [row.email, tokenHash],
  );
  const claim = claimed.rows[0];
  if (!claim || !claim.user_id) return { status: "invalid-token" };

  let resetResult;
  try {
    resetResult = await resetNeonAuthPassword(claim.user_id, newPassword);
  } catch (error) {
    await restoreClaimedToken(claim.email, tokenHash);
    throw error;
  }

  if (!resetResult.ok) {
    await restoreClaimedToken(claim.email, tokenHash);
    return { status: "failed" };
  }

  await pool
    .query(
      'UPDATE neon_auth."user" SET "emailVerified" = true, "updatedAt" = now() WHERE id = $1',
      [claim.user_id],
    )
    .catch((error) => console.error("Could not mark reset user as verified.", error));
  await pool
    .query('DELETE FROM neon_auth.session WHERE "userId" = $1', [claim.user_id])
    .catch((error) => console.error("Could not revoke sessions after password reset.", error));

  return { status: "reset", email: claim.email };
}
