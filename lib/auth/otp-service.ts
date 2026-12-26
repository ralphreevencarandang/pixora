import { auth } from "@/lib/auth/server";
import {
  getAuthErrorMessage,
  mapAuthServerError,
} from "@/lib/auth-validation";
import { pool } from "@/lib/db";
import { readSmtpConfig, sendSmtpMail, type SmtpConfig } from "@/lib/mailer";
import {
  OTP_MAX_ATTEMPTS,
  OTP_MAX_SENDS,
  OTP_RATE_WINDOW_SECONDS,
  OTP_RESEND_COOLDOWN_SECONDS,
  OTP_TTL_SECONDS,
  normalizeEmail,
} from "@/lib/auth/otp-config";
import {
  doesOtpCodeMatch,
  generateOtpCode,
  generateOtpSalt,
  hashOtpCode,
} from "@/lib/auth/otp-crypto";

type AuthUserLookup = {
  id: string;
  isVerified: boolean;
};

type OtpRow = {
  email: string;
  code_hash: string;
  code_salt: string;
  expires_at: Date;
  attempts: number;
  created_at: Date;
  last_sent_at: Date;
  window_started_at: Date;
  send_count: number;
};

type Reservation =
  | { status: "reserved"; code: string; previousRow: OtpRow | null }
  | { status: "cooldown"; retryAfterSeconds: number }
  | { status: "rate-limited"; retryAfterSeconds: number };

export type StartOtpResult =
  | { status: "sent"; email: string }
  | { status: "already-verified" }
  | { status: "cooldown"; retryAfterSeconds: number }
  | { status: "rate-limited"; retryAfterSeconds: number }
  | { status: "auth-error"; fieldErrors: Record<string, string>; formError: string | null }
  | { status: "mail-unavailable" }
  | { status: "mail-failed" };

export type ResendOtpResult =
  | { status: "sent"; email: string }
  | { status: "cooldown"; retryAfterSeconds: number }
  | { status: "rate-limited"; retryAfterSeconds: number }
  | { status: "no-pending" }
  | { status: "already-verified" }
  | { status: "mail-unavailable" }
  | { status: "mail-failed" };

export type VerifyOtpResult =
  | { status: "verified" }
  | { status: "invalid" }
  | { status: "expired" }
  | { status: "wrong"; attemptsLeft: number }
  | { status: "too-many-attempts" }
  | { status: "no-account" };

async function findAuthUser(email: string): Promise<AuthUserLookup | null> {
  const result = await pool.query<AuthUserLookup>(
    'SELECT id, "emailVerified" AS "isVerified" FROM neon_auth."user" WHERE lower(email) = $1 LIMIT 1',
    [email],
  );
  return result.rows[0] ?? null;
}

async function removeUnverifiedAuthUser(userId: string) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const deleted = await client.query(
      'DELETE FROM neon_auth."user" WHERE id = $1 AND "emailVerified" = false RETURNING id',
      [userId],
    );
    if (deleted.rowCount) {
      await client.query('DELETE FROM neon_auth.session WHERE "userId" = $1', [userId]);
      await client.query('DELETE FROM neon_auth.account WHERE "userId" = $1', [userId]);
      await client.query('DELETE FROM neon_auth.member WHERE "userId" = $1', [userId]);
      await client.query('DELETE FROM neon_auth.invitation WHERE "inviterId" = $1', [userId]);
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

async function reserveOtpSend(email: string): Promise<Reservation> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const existing = await client.query<OtpRow>(
      "SELECT * FROM email_verification_codes WHERE email = $1 FOR UPDATE",
      [email],
    );
    const previousRow = existing.rows[0] ?? null;
    const now = new Date();
    let sendCount = 1;
    let windowStartedAt = now;

    if (previousRow) {
      const cooldownMs =
        previousRow.last_sent_at.getTime() + OTP_RESEND_COOLDOWN_SECONDS * 1000 - now.getTime();
      if (cooldownMs > 0) {
        await client.query("ROLLBACK");
        return { status: "cooldown", retryAfterSeconds: Math.ceil(cooldownMs / 1000) };
      }

      const windowMs = OTP_RATE_WINDOW_SECONDS * 1000;
      const windowEndsAt = previousRow.window_started_at.getTime() + windowMs;
      if (now.getTime() < windowEndsAt) {
        if (previousRow.send_count >= OTP_MAX_SENDS) {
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

    const code = generateOtpCode();
    const salt = generateOtpSalt();
    const codeHash = hashOtpCode(code, salt);
    const expiresAt = new Date(now.getTime() + OTP_TTL_SECONDS * 1000);

    await client.query(
      `INSERT INTO email_verification_codes
         (email, code_hash, code_salt, expires_at, attempts, created_at, last_sent_at, window_started_at, send_count)
       VALUES ($1, $2, $3, $4, 0, $5, $5, $6, $7)
       ON CONFLICT (email) DO UPDATE SET
         code_hash = EXCLUDED.code_hash,
         code_salt = EXCLUDED.code_salt,
         expires_at = EXCLUDED.expires_at,
         attempts = 0,
         created_at = EXCLUDED.created_at,
         last_sent_at = EXCLUDED.last_sent_at,
         window_started_at = EXCLUDED.window_started_at,
         send_count = EXCLUDED.send_count`,
      [email, codeHash, salt, expiresAt, now, windowStartedAt, sendCount],
    );
    await client.query("COMMIT");
    return { status: "reserved", code, previousRow };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

async function restoreOtpRow(email: string, previousRow: OtpRow | null) {
  if (!previousRow) {
    await pool.query("DELETE FROM email_verification_codes WHERE email = $1", [email]);
    return;
  }
  await pool.query(
    `UPDATE email_verification_codes
     SET code_hash = $2, code_salt = $3, expires_at = $4, attempts = $5,
         created_at = $6, last_sent_at = $7, window_started_at = $8, send_count = $9
     WHERE email = $1`,
    [
      email,
      previousRow.code_hash,
      previousRow.code_salt,
      previousRow.expires_at,
      previousRow.attempts,
      previousRow.created_at,
      previousRow.last_sent_at,
      previousRow.window_started_at,
      previousRow.send_count,
    ],
  );
}

async function sendOtpEmail(config: SmtpConfig, email: string, code: string) {
  const minutes = Math.round(OTP_TTL_SECONDS / 60);
  const text = [
    `Your Pixora verification code is ${code}`,
    "",
    `It expires in ${minutes} minutes. If you didn't sign up for Pixora, you can ignore this email.`,
  ].join("\n");
  const html = [
    "<p>Your Pixora verification code is:</p>",
    `<p style="font-family: Arial, sans-serif; font-size: 28px; font-weight: 700; letter-spacing: 6px;">${code}</p>`,
    `<p>It expires in ${minutes} minutes. If you didn't sign up for Pixora, you can ignore this email.</p>`,
  ].join("");

  await sendSmtpMail(config, {
    to: email,
    subject: "Your Pixora verification code",
    text,
    html,
  });
}

export async function startSignupVerification(input: {
  name: string;
  email: string;
  password: string;
}): Promise<StartOtpResult> {
  const email = normalizeEmail(input.email);
  const smtpConfig = readSmtpConfig();
  if (!smtpConfig) return { status: "mail-unavailable" };

  const existingUser = await findAuthUser(email);
  if (existingUser?.isVerified) return { status: "already-verified" };

  const reservation = await reserveOtpSend(email);
  if (reservation.status !== "reserved") return reservation;

  try {
    if (existingUser) await removeUnverifiedAuthUser(existingUser.id);

    const signUpResult = await auth.signUp.email({
      email,
      password: input.password,
      name: input.name,
    });
    if (signUpResult.error) {
      console.error("Neon Auth sign-up failed.", signUpResult.error);
      await restoreOtpRow(email, reservation.previousRow);
      const mapped = mapAuthServerError(getAuthErrorMessage(signUpResult.error), true);
      return {
        status: "auth-error",
        fieldErrors: mapped.fieldErrors as Record<string, string>,
        formError: mapped.formError,
      };
    }

    // Safety net: the Neon Auth branch must require email verification.
    // If it doesn't, refuse the sign-up and clean up instead of leaving an unverified session/account.
    const signUpData = signUpResult.data as { token?: string | null; user?: { id?: string } } | null;
    if (signUpData?.token) {
      if (signUpData.user?.id) await removeUnverifiedAuthUser(signUpData.user.id);
      await auth.signOut().catch(() => {});
      await restoreOtpRow(email, reservation.previousRow).catch(() => {});
      console.error(
        "Neon Auth branch must require email verification before sign-up. Enable it with the Neon CLI.",
      );
      return { status: "mail-unavailable" };
    }

    try {
      await sendOtpEmail(smtpConfig, email, reservation.code);
    } catch (error) {
      console.error("Could not send verification code email.", error);
      await restoreOtpRow(email, reservation.previousRow);
      return { status: "mail-failed" };
    }

    return { status: "sent", email };
  } catch (error) {
    await restoreOtpRow(email, reservation.previousRow).catch(() => {});
    throw error;
  }
}

export async function resendSignupVerification(emailInput: string): Promise<ResendOtpResult> {
  const email = normalizeEmail(emailInput);
  const smtpConfig = readSmtpConfig();
  if (!smtpConfig) return { status: "mail-unavailable" };

  const existingUser = await findAuthUser(email);
  if (!existingUser) return { status: "no-pending" };
  if (existingUser.isVerified) return { status: "already-verified" };

  const reservation = await reserveOtpSend(email);
  if (reservation.status !== "reserved") return reservation;

  try {
    await sendOtpEmail(smtpConfig, email, reservation.code);
  } catch (error) {
    console.error("Could not resend verification code email.", error);
    await restoreOtpRow(email, reservation.previousRow).catch(() => {});
    return { status: "mail-failed" };
  }

  return { status: "sent", email };
}

export async function verifySignupCode(
  emailInput: string,
  codeInput: string,
): Promise<VerifyOtpResult> {
  const email = normalizeEmail(emailInput);
  const code = codeInput.trim();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query<OtpRow>(
      "SELECT * FROM email_verification_codes WHERE email = $1 FOR UPDATE",
      [email],
    );
    const row = result.rows[0];
    if (!row) {
      await client.query("ROLLBACK");
      return { status: "invalid" };
    }

    const now = new Date();
    if (row.expires_at.getTime() <= now.getTime()) {
      await client.query("ROLLBACK");
      return { status: "expired" };
    }
    if (row.attempts >= OTP_MAX_ATTEMPTS) {
      await client.query("ROLLBACK");
      return { status: "too-many-attempts" };
    }

    if (!doesOtpCodeMatch(code, row.code_salt, row.code_hash)) {
      const attempts = row.attempts + 1;
      await client.query(
        "UPDATE email_verification_codes SET attempts = $2 WHERE email = $1",
        [email, attempts],
      );
      await client.query("COMMIT");
      if (attempts >= OTP_MAX_ATTEMPTS) return { status: "too-many-attempts" };
      return { status: "wrong", attemptsLeft: OTP_MAX_ATTEMPTS - attempts };
    }

    const updatedUser = await client.query(
      `UPDATE neon_auth."user"
       SET "emailVerified" = true, "updatedAt" = now()
       WHERE lower(email) = $1 AND "emailVerified" = false
       RETURNING id`,
      [email],
    );
    if (!updatedUser.rowCount) {
      const userExists = await client.query(
        'SELECT id FROM neon_auth."user" WHERE lower(email) = $1 LIMIT 1',
        [email],
      );
      await client.query("DELETE FROM email_verification_codes WHERE email = $1", [email]);
      await client.query("COMMIT");
      return userExists.rowCount ? { status: "invalid" } : { status: "no-account" };
    }

    await client.query("DELETE FROM email_verification_codes WHERE email = $1", [email]);
    await client.query("COMMIT");
    return { status: "verified" };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}
