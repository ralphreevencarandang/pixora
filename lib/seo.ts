import type { Metadata } from "next";
import { OG_IMAGE_ALT, OG_IMAGE_SIZE } from "@/lib/og-image";

export const SITE_NAME = "Pixora";
export const SITE_DEFAULT_TITLE = "Pixora — Free Online Photo Booth";
export const SITE_DEFAULT_DESCRIPTION =
  "Take four fun shots in a retro mall photo booth, dress the strip with frames, filters and stickers, then download it free. No login needed.";

const FALLBACK_SITE_URL = "https://pixora-blush-nine.vercel.app";

/**
 * Public origin used for canonical URLs, Open Graph tags, sitemap, and robots.txt.
 * Reads NEXT_PUBLIC_APP_URL when it is a valid URL, otherwise uses the live site.
 */
export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      // Invalid env value: fall back to the live site URL.
    }
  }
  return FALLBACK_SITE_URL;
}

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
};

const OG_IMAGE = {
  url: "/opengraph-image",
  width: OG_IMAGE_SIZE.width,
  height: OG_IMAGE_SIZE.height,
  alt: OG_IMAGE_ALT,
};

const TWITTER_IMAGE = {
  url: "/twitter-image",
  width: OG_IMAGE_SIZE.width,
  height: OG_IMAGE_SIZE.height,
  alt: OG_IMAGE_ALT,
};

export function createPageMetadata({ title, description, path }: PageMetadataInput): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_US",
      title,
      description,
      url: path,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [TWITTER_IMAGE],
    },
  };
}

export function createNoIndexMetadata({
  title,
  description,
}: {
  title: string;
  description: string;
}): Metadata {
  return {
    title,
    description,
    robots: { index: false, follow: true },
  };
}
