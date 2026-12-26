import { isValidEmailAddress } from "@/lib/auth-validation";
import { normalizeEmail } from "@/lib/auth/otp-config";
import {
  RESET_NO_ACCOUNT_MESSAGE,
  RESET_SENT_MESSAGE,
} from "@/lib/auth/password-reset-config";
import { requestPasswordReset } from "@/lib/auth/password-reset-service";

function getProviderList(providers: string[]) {
  const names = providers.map((provider) => {
    if (provider === "google") return "Google";
    if (provider === "github") return "GitHub";
    return provider;
  });
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} or ${names[names.length - 1]}`;
}

function getAppOrigin(request: Request) {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      console.error("NEXT_PUBLIC_APP_URL is not a valid URL. Using the request origin.");
    }
  }
  return new URL(request.url).origin;
}

export async function POST(request: Request) {
  let payload: { email?: unknown };
  try {
    payload = (await request.json()) as { email?: unknown };
  } catch {
    return Response.json({ error: "Enter your email address and try again." }, { status: 400 });
  }

  const rawEmail = typeof payload.email === "string" ? payload.email : "";
  const email = normalizeEmail(rawEmail);
  if (!email) {
    return Response.json({ error: "Enter your email address." }, { status: 400 });
  }
  if (!isValidEmailAddress(email)) {
    return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  try {
    const result = await requestPasswordReset({ email, origin: getAppOrigin(request) });

    switch (result.status) {
      case "sent":
        return Response.json({ ok: true, message: RESET_SENT_MESSAGE });
      case "oauth-notice":
        return Response.json({
          ok: true,
          message: `This account uses ${getProviderList(result.providers)} sign-in. We sent a sign-in reminder to your email.`,
        });
      case "not-found":
        return Response.json({ error: RESET_NO_ACCOUNT_MESSAGE }, { status: 404 });
      case "mail-failed":
        return Response.json(
          { error: "We could not send the email right now. Please try again." },
          { status: 502 },
        );
      case "cooldown":
        return Response.json(
          {
            error: `Please wait ${result.retryAfterSeconds} seconds before requesting another email.`,
            retryAfterSeconds: result.retryAfterSeconds,
          },
          { status: 429 },
        );
      case "rate-limited":
        return Response.json(
          {
            error: "Too many reset emails requested for this address. Please try again later.",
            retryAfterSeconds: result.retryAfterSeconds,
          },
          { status: 429 },
        );
      case "mail-unavailable":
        return Response.json(
          { error: "Password reset is not available right now. Please try again later." },
          { status: 503 },
        );
    }
  } catch (error) {
    console.error("Could not request password reset.", error);
    return Response.json(
      { error: "We could not send a reset email right now. Please try again." },
      { status: 500 },
    );
  }
}
