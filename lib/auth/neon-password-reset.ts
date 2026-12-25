import { randomBytes } from "node:crypto";
import { auth } from "@/lib/auth/server";
import { pool } from "@/lib/db";

export type NeonPasswordResetResult =
  | { ok: true }
  | { ok: false; code: string | null; message: string };

async function removeBridgeToken(identifier: string) {
  await pool
    .query("DELETE FROM neon_auth.verification WHERE identifier = $1", [identifier])
    .catch((error) => console.error("Could not clean up reset token row.", error));
}

export async function resetNeonAuthPassword(
  userId: string,
  newPassword: string,
): Promise<NeonPasswordResetResult> {
  const bridgeToken = randomBytes(24).toString("base64url");
  const identifier = `reset-password:${bridgeToken}`;
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  await pool.query(
    `INSERT INTO neon_auth.verification (identifier, value, "expiresAt", "createdAt", "updatedAt")
     VALUES ($1, $2, $3, now(), now())`,
    [identifier, userId, expiresAt],
  );

  try {
    const result = await auth.resetPassword({ token: bridgeToken, newPassword });
    if (result.error) {
      console.error("Neon Auth password reset failed.", result.error);
      await removeBridgeToken(identifier);
      return {
        ok: false,
        code: result.error.code ?? null,
        message: result.error.message ?? "",
      };
    }
    return { ok: true };
  } catch (error) {
    await removeBridgeToken(identifier);
    throw error;
  }
}
