import { createHmac, randomBytes } from "node:crypto";
import { RESET_TOKEN_BYTES } from "@/lib/auth/password-reset-config";

export function generatePasswordResetToken() {
  return randomBytes(RESET_TOKEN_BYTES).toString("base64url");
}

function getResetHashKey() {
  const secret = process.env.NEON_AUTH_COOKIE_SECRET;
  if (!secret) throw new Error("Missing auth secret for password reset hashing.");
  return createHmac("sha256", "pixora-password-reset-v1").update(secret).digest();
}

export function hashPasswordResetToken(token: string) {
  return createHmac("sha256", getResetHashKey())
    .update(`reset:${token}`)
    .digest("hex");
}

export function isPlausibleResetToken(token: string) {
  return /^[A-Za-z0-9_-]{20,128}$/.test(token);
}
