import {
  getFirstAuthErrorField,
  validateNewPassword,
  type AuthFieldErrors,
} from "@/lib/auth-validation";
import { confirmPasswordReset } from "@/lib/auth/password-reset-service";

type ConfirmBody = { token?: unknown; password?: unknown; confirmPassword?: unknown };

export async function POST(request: Request) {
  let payload: ConfirmBody;
  try {
    payload = (await request.json()) as ConfirmBody;
  } catch {
    return Response.json({ error: "Enter and confirm your new password." }, { status: 400 });
  }

  const token = typeof payload.token === "string" ? payload.token.trim() : "";
  const password = typeof payload.password === "string" ? payload.password : "";
  const confirmPassword =
    typeof payload.confirmPassword === "string" ? payload.confirmPassword : "";

  const fieldErrors: AuthFieldErrors = validateNewPassword({ password, confirmPassword });
  if (getFirstAuthErrorField(fieldErrors)) {
    return Response.json({ fieldErrors, formError: null }, { status: 400 });
  }
  if (!token) {
    return Response.json(
      { error: "This reset link is missing or incomplete. Request a new one." },
      { status: 400 },
    );
  }

  try {
    const result = await confirmPasswordReset(token, password);

    switch (result.status) {
      case "reset":
        return Response.json({ ok: true, email: result.email });
      case "invalid-token":
        return Response.json(
          {
            error:
              "This reset link has already been used or is no longer valid. Request a new one.",
          },
          { status: 400 },
        );
      case "expired-token":
        return Response.json(
          { error: "This reset link has expired. Request a new one." },
          { status: 400 },
        );
      case "failed":
        return Response.json(
          { error: "We could not update your password. Please try again." },
          { status: 502 },
        );
    }
  } catch (error) {
    console.error("Could not confirm password reset.", error);
    return Response.json(
      { error: "We could not update your password. Please try again." },
      { status: 500 },
    );
  }
}
