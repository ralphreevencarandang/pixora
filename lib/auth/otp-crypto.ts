import { createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { OTP_LENGTH } from "@/lib/auth/otp-config";

export function generateOtpCode() {
  return randomInt(0, 10 ** OTP_LENGTH)
    .toString()
    .padStart(OTP_LENGTH, "0");
}

export function generateOtpSalt() {
  return randomBytes(16).toString("hex");
}

function getOtpHashKey() {
  const secret = process.env.NEON_AUTH_COOKIE_SECRET;
  if (!secret) throw new Error("Missing auth secret for OTP hashing.");
  return createHmac("sha256", "pixora-otp-v1").update(secret).digest();
}

export function hashOtpCode(code: string, salt: string) {
  return createHmac("sha256", getOtpHashKey()).update(`${salt}:${code}`).digest("hex");
}

export function doesOtpCodeMatch(code: string, salt: string, expectedHash: string) {
  const actual = Buffer.from(hashOtpCode(code, salt), "hex");
  const expected = Buffer.from(expectedHash, "hex");
  return actual.length > 0 && actual.length === expected.length && timingSafeEqual(actual, expected);
}
