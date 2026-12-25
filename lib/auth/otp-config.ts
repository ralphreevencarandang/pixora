export const OTP_LENGTH = 6;
export const OTP_TTL_SECONDS = 10 * 60;
export const OTP_RESEND_COOLDOWN_SECONDS = 60;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_MAX_SENDS = 5;
export const OTP_RATE_WINDOW_SECONDS = 60 * 60;

export const OTP_HELPER_TEXT =
  "Enter the 6-digit code from your email. Check your spam folder if you don't see it.";

const OTP_CODE_PATTERN = new RegExp(`^\\d{${OTP_LENGTH}}$`);

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function validateVerificationCode(code: string): string | null {
  const trimmed = code.trim();
  if (!trimmed) return "Enter the 6-digit code from your email.";
  if (!OTP_CODE_PATTERN.test(trimmed)) return "The code is 6 digits. Check your email and try again.";
  return null;
}
