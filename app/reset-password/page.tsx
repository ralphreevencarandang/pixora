import Link from "next/link";
import { Suspense } from "react";
import { GHOST_BUTTON_CLASSES } from "@/components/ghost-button";
import { PageIntro } from "@/components/page-intro";
import { ResetPasswordForm } from "@/components/reset-password-form";
import { SECONDARY_BUTTON_CLASSES } from "@/components/secondary-button";
import { getPasswordResetTokenStatus } from "@/lib/auth/password-reset-service";
import { createNoIndexMetadata } from "@/lib/seo";

export const metadata = createNoIndexMetadata({
  title: "Reset Password | Pixora",
  description: "Choose a new password for your Pixora account.",
});

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function ResetLinkProblem({ isExpired }: { isExpired: boolean }) {
  return (
    <div className="flex flex-col gap-4 border border-ink bg-paper p-6 shadow-[4px_4px_0_var(--mint)]">
      <p
        role="alert"
        className="border border-line border-l-4 border-l-accent bg-paper-warm p-3 text-sm text-ink"
      >
        {isExpired
          ? "This reset link has expired. Request a new one."
          : "This reset link has already been used or is no longer valid. Request a new one."}
      </p>
      <Link href="/forgot-password" className={`${SECONDARY_BUTTON_CLASSES} w-full`}>
        Request a new link
      </Link>
      <Link href="/login" className={`${GHOST_BUTTON_CLASSES} w-full`}>
        Back to log in
      </Link>
    </div>
  );
}

async function ResetPasswordContent({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const token = readParam(params.token)?.trim() ?? "";
  const status = token ? await getPasswordResetTokenStatus(token) : "invalid";
  if (status !== "valid") return <ResetLinkProblem isExpired={status === "expired"} />;
  return <ResetPasswordForm token={token} />;
}

export default function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  return (
    <main className="mx-auto grid w-full max-w-5xl flex-1 grid-cols-1 gap-8 px-4 py-8 sm:px-6 sm:py-12 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-start md:gap-10">
      <div className="flex flex-col gap-6">
        <PageIntro
          kicker="Reset password"
          title="Choose a new password."
          description="Use at least 8 characters with a letter and a number. This link works once and expires after 30 minutes."
        />
        <Link href="/login" className={`${GHOST_BUTTON_CLASSES} -ml-2 self-start`}>
          Back to log in
        </Link>
      </div>
      <Suspense
        fallback={
          <div className="border border-ink bg-paper p-6 text-sm text-muted shadow-[4px_4px_0_var(--mint)]">
            Checking your reset link…
          </div>
        }
      >
        <ResetPasswordContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
