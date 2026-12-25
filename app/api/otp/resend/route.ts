import { isValidEmailAddress } from "@/lib/auth-validation";
import { normalizeEmail, OTP_RESEND_COOLDOWN_SECONDS } from "@/lib/auth/otp-config";
import { resendSignupVerification } from "@/lib/auth/otp-service";

export async function POST(request: Request) {
  let payload: { email?: unknown };
  try {
    payload = (await request.json()) as { email?: unknown };
  } catch {
    return Response.json({ error: "Enter your email address and try again." }, { status: 400 });
  }

  const email = normalizeEmail(typeof payload.email === "string" ? payload.email : "");
  if (!isValidEmailAddress(email)) {
    return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  try {
    const result = await resendSignupVerification(email);

    switch (result.status) {
      case "sent":
        return Response.json({
          ok: true,
          resendAfterSeconds: OTP_RESEND_COOLDOWN_SECONDS,
        });
      case "cooldown":
        return Response.json(
          {
            error: `Please wait ${result.retryAfterSeconds} seconds before requesting another code.`,
            retryAfterSeconds: result.retryAfterSeconds,
          },
          { status: 429 },
        );
      case "rate-limited":
        return Response.json(
          {
            error: "Too many codes requested for this email. Please try again later.",
            retryAfterSeconds: result.retryAfterSeconds,
          },
          { status: 429 },
        );
      case "no-pending":
        return Response.json(
          { error: "We couldn't find a sign-up waiting for this email. Sign up again to get a new code." },
          { status: 400 },
        );
      case "already-verified":
        return Response.json(
          { error: "That email is already verified. Log in instead." },
          { status: 409 },
        );
      case "mail-unavailable":
        return Response.json(
          { error: "Email verification is not available right now. Please try again later." },
          { status: 503 },
        );
      case "mail-failed":
        return Response.json(
          { error: "We could not send a new code. Please try again." },
          { status: 502 },
        );
    }
  } catch (error) {
    console.error("Could not resend email verification code.", error);
    return Response.json(
      { error: "We could not send a new code. Please try again." },
      { status: 500 },
    );
  }
}
