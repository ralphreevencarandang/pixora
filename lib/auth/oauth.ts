export type OAuthProvider = "google" | "github";

export type OAuthProviderInfo = {
  id: OAuthProvider;
  label: string;
  pendingLabel: string;
};

export const OAUTH_PROVIDERS: OAuthProviderInfo[] = [
  { id: "google", label: "Google", pendingLabel: "Opening Google…" },
  { id: "github", label: "GitHub", pendingLabel: "Opening GitHub…" },
];

const PROVIDER_LABELS: Record<OAuthProvider, string> = {
  google: "Google",
  github: "GitHub",
};

export function isOAuthProvider(value: string | undefined): value is OAuthProvider {
  return value === "google" || value === "github";
}

export function getOAuthProviderLabel(provider: OAuthProvider | undefined) {
  return provider ? PROVIDER_LABELS[provider] : "that provider";
}

export function buildOAuthCallbackUrl(
  origin: string,
  nextPath: string,
  provider: OAuthProvider,
) {
  const url = new URL("/login", origin);
  url.searchParams.set("oauth", "1");
  url.searchParams.set("provider", provider);
  url.searchParams.set("next", nextPath);
  return url.toString();
}

export function buildOAuthErrorUrl(origin: string, nextPath: string, provider: OAuthProvider) {
  const url = new URL("/login", origin);
  url.searchParams.set("oauthError", "1");
  url.searchParams.set("provider", provider);
  url.searchParams.set("next", nextPath);
  return url.toString();
}

export function mapOAuthCallbackError(code: string, provider?: OAuthProvider) {
  const normalized = code.trim().toLowerCase();
  const label = provider ? PROVIDER_LABELS[provider] : "Sign-in";
  const isGenericLabel = !provider;

  if (/access_denied|cancelled|canceled/.test(normalized)) {
    return isGenericLabel
      ? "Sign-in was cancelled. You can try again or use email."
      : `${label} sign-in was cancelled. You can try again or use email.`;
  }
  if (normalized === "account_not_linked") {
    return "An account with this email already exists. Log in with the same method you used before, or finish verifying your email first.";
  }
  if (normalized === "unable_to_link_account") {
    return "We couldn't link that account to your existing Pixora account. Log in with the method you used before, then try again.";
  }
  if (normalized === "account_already_linked_to_different_user") {
    return "That sign-in account is already linked to a different Pixora account.";
  }
  if (normalized === "email_does_not_match") {
    return "Use the same email address as your Pixora account, then try again.";
  }
  if (normalized === "email_not_verified") {
    return isGenericLabel
      ? "That email address isn't verified yet. Verify it with your sign-in provider, then try again."
      : `${label} hasn't verified this email address yet. Verify it there, then try again.`;
  }
  if (normalized === "email_not_found") {
    return isGenericLabel
      ? "We couldn't get an email address from that account. Use email and password instead."
      : `We couldn't get an email address from ${label}. Use email and password instead.`;
  }
  if (/provider_not_found/.test(normalized)) {
    return isGenericLabel
      ? "That sign-in option isn't switched on yet. Use email and password for now."
      : `${label} sign-in isn't switched on yet. Use email and password for now.`;
  }
  return isGenericLabel
    ? "We couldn't finish that sign-in. Please try again or use email."
    : `We couldn't finish signing in with ${label}. Please try again or use email.`;
}

function collectErrorText(error: unknown) {
  if (typeof error === "string") return error;
  if (!error || typeof error !== "object") return "";

  const record = error as Record<string, unknown>;
  const parts: string[] = [];
  for (const key of ["message", "code", "statusText"]) {
    if (typeof record[key] === "string") parts.push(record[key] as string);
  }
  const nested = record.error;
  if (typeof nested === "string") {
    parts.push(nested);
  } else if (nested && typeof nested === "object") {
    const nestedRecord = nested as Record<string, unknown>;
    for (const key of ["message", "code", "error", "statusText"]) {
      if (typeof nestedRecord[key] === "string") parts.push(nestedRecord[key] as string);
    }
  }
  if (parts.length === 0) {
    try {
      parts.push(JSON.stringify(error));
    } catch {
      // Ignore values that cannot be serialized.
    }
  }
  return parts.join(" ");
}

export function mapOAuthStartError(error: unknown, provider: OAuthProvider) {
  const label = PROVIDER_LABELS[provider];
  const normalized = collectErrorText(error).toLowerCase();

  if (
    /provider not found|provider_not_found|provider_not_supported|not supported or enabled|not configured|not enabled|oauth_provider_not_supported/.test(
      normalized,
    )
  ) {
    return `${label} sign-in isn't switched on yet. Use email and password for now.`;
  }
  if (/network|failed to fetch|timeout/.test(normalized)) {
    return "We couldn't reach the sign-in service. Check your connection and try again.";
  }
  return `${label} sign-in couldn't start. Please try again.`;
}
