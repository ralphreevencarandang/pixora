import { RESET_TOKEN_TTL_SECONDS } from "@/lib/auth/password-reset-config";
import { sendSmtpMail, type SmtpConfig } from "@/lib/mailer";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildResetUrl(origin: string, token: string) {
  const url = new URL("/reset-password", origin);
  url.searchParams.set("token", token);
  return url.toString();
}

function getProviderName(provider: string) {
  if (provider === "google") return "Google";
  if (provider === "github") return "GitHub";
  return provider;
}

export async function sendPasswordResetEmail(
  config: SmtpConfig,
  input: { to: string; origin: string; token: string },
) {
  const minutes = Math.round(RESET_TOKEN_TTL_SECONDS / 60);
  const url = buildResetUrl(input.origin, input.token);
  const safeUrl = escapeHtml(url);
  const text = [
    "We got a request to reset your Pixora password.",
    "",
    `Reset your password here: ${url}`,
    "",
    `This link works once and expires in ${minutes} minutes. If you didn't ask for this, you can ignore this email.`,
  ].join("\n");
  const html = [
    "<p>We got a request to reset your Pixora password.</p>",
    `<p><a href="${safeUrl}">Reset your password</a></p>`,
    `<p>This link works once and expires in ${minutes} minutes. If you didn't ask for this, you can ignore this email.</p>`,
  ].join("");

  await sendSmtpMail(config, {
    to: input.to,
    subject: "Reset your Pixora password",
    text,
    html,
  });
}

export async function sendOAuthSignInNoticeEmail(
  config: SmtpConfig,
  input: { to: string; providers: string[] },
) {
  const names = input.providers.map(getProviderName);
  const providerList =
    names.length > 1 ? `${names.slice(0, -1).join(", ")} or ${names[names.length - 1]}` : names[0];
  const buttonNames = names.map((name) => `Continue with ${name}`).join(" or ");
  const text = [
    `You asked to reset your Pixora password, but this account uses ${providerList} sign-in.`,
    "",
    `There is no Pixora password to reset. Go back to Pixora and choose ${buttonNames}.`,
    "",
    "If you didn't ask for this, you can ignore this email.",
  ].join("\n");

  await sendSmtpMail(config, {
    to: input.to,
    subject: "How to sign in to Pixora",
    text,
  });
}
