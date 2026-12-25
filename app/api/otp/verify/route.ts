import { isValidEmailAddress } from "@/lib/auth-validation";
import { normalizeEmail, validateVerificationCode } from "@/lib/auth/otp-config";
import { verifySignupCode } from "@/lib/auth/otp-service";

export async function POST(request: Request) {
  let payload: { email?: unknown; code?: unknown };
  try {
    payload = (await request.json()) as { email?: unknown; code?: unknown };
  } catch {
    return Response.json({ error: "Enter the 6-digit code from your email." }, { status: 400 });
  }

  const email = normalizeEmail(typeof payload.email === "string" ? payload.email : "");
  const code = typeof payload.code === "string" ? payload.code.trim() : "";

  if (!isValidEmailAddress(email)) {
    return Response.json({ error: "Check your email address and try again." }, { status: 400 });
  }
  const codeError = validateVerificationCode(code);
  if (codeError) {
    return Response.json({ error: codeError }, { status: 400 });
  }

  try {
    const result = await verifySignupCode(email, code);

    switch (result.status) {
      case "verified":
        return Response.json({ ok: true });
      case "invalid":
        return Response.json(
          { error: "That code is not valid anymore. Request a new code." },
          { status: 400 },
        );
      case "expired":
        return Response.json(
          { error: "That code has expired. Request a new code." },
          { status: 400 },
        );
      case "wrong":
        return Response.json(
          {
            error: `That code is incorrect. ${result.attemptsLeft} ${
              result.attemptsLeft === 1 ? "try" : "tries"
            } left before you need a new code.`,
          },
          { status: 400 },
        );
      case "too-many-attempts":
        return Response.json(
          { error: "Too many wrong guesses. Request a new code." },
          { status: 429 },
        );
      case "no-account":
        return Response.json(
          { error: "We couldn't find a sign-up for this email. Sign up again to get a new code." },
          { status: 400 },
        );
    }
  } catch (error) {
    console.error("Could not verify email code.", error);
    return Response.json(
      { error: "We could not verify that code. Please try again." },
      { status: 500 },
    );
  }
}
