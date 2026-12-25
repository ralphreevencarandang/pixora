import { auth } from "@/lib/auth/server";
import { validatePasswordChange } from "@/lib/auth-validation";
import { getAccountIdentity } from "@/lib/profile";
import { formatOAuthProviderList } from "@/lib/profile-display";

type ChangePasswordBody = {
  currentPassword?: unknown;
  newPassword?: unknown;
  confirmPassword?: unknown;
};

export async function POST(request: Request) {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    return Response.json({ error: "Log in to change your password." }, { status: 401 });
  }

  let payload: ChangePasswordBody;
  try {
    payload = (await request.json()) as ChangePasswordBody;
  } catch {
    return Response.json({ error: "Enter your current and new password." }, { status: 400 });
  }

  const currentPassword =
    typeof payload.currentPassword === "string" ? payload.currentPassword : "";
  const newPassword = typeof payload.newPassword === "string" ? payload.newPassword : "";
  const confirmPassword =
    typeof payload.confirmPassword === "string" ? payload.confirmPassword : "";

  const fieldErrors = validatePasswordChange({
    currentPassword,
    password: newPassword,
    confirmPassword,
  });
  if (fieldErrors.currentPassword || fieldErrors.password || fieldErrors.confirmPassword) {
    return Response.json({ fieldErrors, formError: null }, { status: 400 });
  }

  let identity;
  try {
    identity = await getAccountIdentity(session.user.id);
  } catch (error) {
    console.error("Could not load account before password change.", error);
    return Response.json(
      { formError: "We could not change your password. Please try again." },
      { status: 500 },
    );
  }

  if (!identity?.hasPassword) {
    const providerText = formatOAuthProviderList(identity?.oauthProviders ?? []);
    return Response.json(
      {
        formError: providerText
          ? `This account signs in with ${providerText}, so its password is managed there.`
          : "This account uses Google or GitHub sign-in, so there is no Pixora password to change.",
      },
      { status: 403 },
    );
  }

  try {
    const result = await auth.changePassword({
      currentPassword,
      newPassword,
      revokeOtherSessions: false,
    });

    if (result.error) {
      console.error("Could not change password.", result.error);
      const code = String(result.error.code ?? "").toUpperCase();
      const message = String(result.error.message ?? "");
      const isWrongCurrent =
        code.includes("INVALID_PASSWORD") ||
        code.includes("INVALID_CREDENTIALS") ||
        /invalid .*password|incorrect .*password|wrong password|current password|invalid credential/i.test(
          message,
        );

      if (isWrongCurrent) {
        return Response.json(
          {
            fieldErrors: { currentPassword: "That current password is incorrect." },
            formError: null,
          },
          { status: 400 },
        );
      }
      if (/password/i.test(message)) {
        return Response.json(
          {
            fieldErrors: {
              password: "Use at least 8 characters with a letter and a number.",
            },
            formError: null,
          },
          { status: 400 },
        );
      }
      return Response.json(
        { formError: "We could not change your password. Please try again." },
        { status: 502 },
      );
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error("Could not change password.", error);
    return Response.json(
      { formError: "We could not change your password. Please try again." },
      { status: 500 },
    );
  }
}
