const OAUTH_PROVIDER_LABELS: Record<string, string> = {
  google: "Google",
  github: "GitHub",
};

export function getProviderLabel(provider: string) {
  const normalized = provider.trim().toLowerCase();
  return OAUTH_PROVIDER_LABELS[normalized] ?? `${provider.charAt(0).toUpperCase()}${provider.slice(1)}`;
}

export function formatOAuthProviderList(providers: string[]) {
  const labels = providers
    .map(getProviderLabel)
    .filter((label, index, all) => label.length > 0 && all.indexOf(label) === index);

  if (labels.length === 0) return "";
  if (labels.length === 1) return labels[0];
  if (labels.length === 2) return `${labels[0]} or ${labels[1]}`;
  return `${labels.slice(0, -1).join(", ")}, or ${labels[labels.length - 1]}`;
}

export function getDisplayName(name?: string | null, email?: string | null) {
  const trimmedName = name?.trim();
  if (trimmedName) return trimmedName;
  const trimmedEmail = email?.trim();
  return trimmedEmail || "Account";
}

export function getInitials(name?: string | null, email?: string | null) {
  const source = name?.trim() || email?.trim() || "";
  const words = source.split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].charAt(0).toUpperCase();
  return `${words[0].charAt(0)}${words[words.length - 1].charAt(0)}`.toUpperCase();
}

export function splitFullName(name?: string | null) {
  const trimmed = name?.trim() ?? "";
  if (!trimmed) return { firstName: "", lastName: "" };
  const parts = trimmed.split(/\s+/);
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(" "),
  };
}

export function getSignInMethodLabels(input: {
  hasPassword: boolean;
  oauthProviders: string[];
}) {
  const labels: string[] = [];
  if (input.hasPassword) labels.push("Email");
  for (const provider of input.oauthProviders) {
    const label = getProviderLabel(provider);
    if (label && !labels.includes(label)) labels.push(label);
  }
  if (labels.length === 0) labels.push("Email");
  return labels;
}
