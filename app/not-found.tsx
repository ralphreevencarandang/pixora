import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { PRIMARY_BUTTON_CLASSES } from "@/components/primary-button";

export const metadata: Metadata = {
  title: "Page Not Found | Pixora",
  description: "The page you were looking for isn't here. Head back to the Pixora photo booth.",
};

export default function NotFoundPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-8 px-4 py-10 sm:px-6 sm:py-16">
      <PageIntro
        kicker="404 · Not found"
        title="We couldn't find that page."
        description="The link may be mistyped, or the page may have moved. The booth is still open."
      />
      <div>
        <Link href="/booth" className={PRIMARY_BUTTON_CLASSES}>
          Back to the booth
        </Link>
      </div>
    </main>
  );
}
