import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AccountPanel } from "@/components/account-panel";
import { EmptyState } from "@/components/empty-state";
import { PageIntro } from "@/components/page-intro";
import { PRIMARY_BUTTON_CLASSES } from "@/components/primary-button";
import { auth } from "@/lib/auth/server";
import { getProfileForUser } from "@/lib/profile";
import { createNoIndexMetadata } from "@/lib/seo";

export const metadata = createNoIndexMetadata({
  title: "My Account | Pixora",
  description: "View your Pixora account details, profile picture, and password settings.",
});

async function AccountContent() {
  await connection();
  const { data: session } = await auth.getSession();

  if (!session?.user) {
    return (
      <EmptyState
        title="You're not logged in."
        message="Log in to view your account details, profile picture, and password settings."
        action={
          <Link href="/login?next=/my-account" className={PRIMARY_BUTTON_CLASSES}>
            Log in
          </Link>
        }
      />
    );
  }

  const profile = await getProfileForUser(session.user);
  return <AccountPanel profile={profile} />;
}

export default function MyAccountPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
      <PageIntro
        kicker="Your account"
        title="My account."
        description="Your details, profile picture, and password settings in one place."
      />
      <Suspense
        fallback={
          <p className="font-mono text-xs uppercase tracking-widest text-muted">
            Checking your session…
          </p>
        }
      >
        <AccountContent />
      </Suspense>
    </main>
  );
}
