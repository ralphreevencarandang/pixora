export type SocialName = "Facebook" | "Instagram" | "GitHub" | "TikTok";

export type SocialLink = {
  name: SocialName;
  /**
   * Add your real profile URL here to turn this icon into an external link.
   * Leave null to show the icon only (no fake placeholder link is created).
   */
  href: string | null;
};

export const NAV_LINKS = [
  { href: "/booth", label: "Booth" },
  { href: "/gallery", label: "Saved Photos" },
  { href: "/about", label: "About / FAQ" },
] as const;

export const SOCIAL_LINKS: SocialLink[] = [
  { name: "Facebook", href: null },
  { name: "Instagram", href: null },
  { name: "GitHub", href: null },
  { name: "TikTok", href: null },
];

/** Replace with your exact preferred credit wording when ready. */
export const CREDIT_LINE = "Created by ralphreevencarandang";
