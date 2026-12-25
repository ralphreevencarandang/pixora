import { getFirstAuthErrorField, validateSignUp, type AuthFormValues } from "@/lib/auth-validation";
import { normalizeEmail, OTP_RESEND_COOLDOWN_SECONDS, OTP_TTL_SECONDS } from "@/lib/auth/otp-config";
import { startSignupVerification } from "@/lib/auth/otp-service";

type StartBody = Partial<Record<keyof AuthFormValues, unknown>>;

function readString(value: unknown) {
  return typeof value === "string" ? value : "";
}

export async function POST(request: Request) {
  let body: StartBody;
  try {
    body = (await request.json()) as StartBody;
  } catch {
    return Response.json({ error: "Enter your details and try again." }, { status: 400 });
  }

  const values: AuthFormValues = {
    firstName: readString(body.firstName),
    lastName: readString(body.lastName),
    email: readString(body.email),
    password: readString(body.password),
    confirmPassword: readString(body.confirmPassword),
  };

  const fieldErrors = validateSignUp(values);
  if (getFirstAuthErrorField(fieldErrors)) {
    return Response.json({ fieldErrors, formError: null }, { status: 400 });
  }

  const email = normalizeEmail(values.email);
  const name = `${values.firstName.trim()} ${values.lastName.trim()}`.trim();

  try {
    const result = await startSignupVerification({ name, email, password: values.password });

    switch (result.status) {
      case "sent":
        return Response.json({
          ok: true,
          email: result.email,
          resendAfterSeconds: OTP_RESEND_COOLDOWN_SECONDS,
          expiresInSeconds: OTP_TTL_SECONDS,
        });
      case "already-verified":
        return Response.json(
          {
            fieldErrors: { email: "That email already has an account. Try logging in instead." },
            formError: null,
          },
          { status: 409 },
        );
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
      case "mail-unavailable":
        return Response.json(
          { error: "Email verification is not available right now. Please try again later." },
          { status: 503 },
        );
      case "mail-failed":
        return Response.json(
          { error: "We could not send your verification code. Please try again." },
          { status: 502 },
        );
      case "auth-error":
        return Response.json(
          { fieldErrors: result.fieldErrors, formError: result.formError },
          { status: 400 },
        );
    }
  } catch (error) {
    console.error("Could not start email verification.", error);
    return Response.json(
      { error: "We could not start your sign-up. Please try again." },
      { status: 500 },
    );
  }
}
