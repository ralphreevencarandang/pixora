import type { Metadata } from "next";
import {
  Caveat,
  DM_Serif_Display,
  Geist_Mono,
  Inter,
  Inter_Tight,
  Oswald,
  Playfair_Display,
  Reenie_Beanie,
  UnifrakturMaguntia,
} from "next/font/google";
import { Suspense } from "react";
import { HeaderProfile } from "@/components/header-profile";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  getSiteUrl,
  SITE_DEFAULT_DESCRIPTION,
  SITE_DEFAULT_TITLE,
  SITE_NAME,
} from "@/lib/seo";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

const unifraktur = UnifrakturMaguntia({
  variable: "--font-unifraktur",
  weight: "400",
  subsets: ["latin"],
});

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
});

const dmSerif = DM_Serif_Display({
  variable: "--font-dm-serif",
  weight: "400",
  subsets: ["latin"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
});

const reenie = Reenie_Beanie({
  variable: "--font-reenie",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  applicationName: SITE_NAME,
  title: SITE_DEFAULT_TITLE,
  description: SITE_DEFAULT_DESCRIPTION,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${interTight.variable} ${geistMono.variable} ${playfair.variable} ${unifraktur.variable} ${oswald.variable} ${dmSerif.variable} ${caveat.variable} ${reenie.variable} min-h-dvh antialiased`}
    >
      <body className="flex min-h-dvh flex-col">
        <SiteHeader
          profileMenu={
            <Suspense fallback={null}>
              <HeaderProfile />
            </Suspense>
          }
        />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
