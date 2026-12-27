import Link from "next/link";
import { Suspense } from "react";
import { GHOST_BUTTON_CLASSES } from "@/components/ghost-button";
import { PageIntro } from "@/components/page-intro";
import { VerifyCodeForm } from "@/components/verify-code-form";
import { getSafeRedirectPath } from "@/lib/auth-validation";
import { OTP_TTL_SECONDS } from "@/lib/auth/otp-config";
import { createNoIndexMetadata } from "@/lib/seo";

export const metadata = createNoIndexMetadata({
  title: "Verify Your Email | Pixora",
  description: "Enter the 6-digit code we emailed you to finish creating your Pixora account.",
});

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

async function VerifyCodeContent({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const rawEmail = readParam(params.email)?.trim().toLowerCase().slice(0, 254) ?? "";
  const nextPath = getSafeRedirectPath(params.next);
  return <VerifyCodeForm email={rawEmail} nextPath={nextPath} />;
}

export default function VerifyCodePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const minutes = Math.round(OTP_TTL_SECONDS / 60);

  return (
    <main className="mx-auto grid w-full max-w-5xl flex-1 grid-cols-1 gap-8 px-4 py-8 sm:px-6 sm:py-12 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-start md:gap-10">
      <div className="flex flex-col gap-6">
        <PageIntro
          kicker="Verify email"
          title="Check your email for your code."
          description={`Enter the 6-digit code we sent you to finish creating your account. Codes expire after ${minutes} minutes.`}
        />
        <Link href="/login" className={`${GHOST_BUTTON_CLASSES} -ml-2 self-start`}>
          Back to log in
        </Link>
      </div>
      <Suspense
        fallback={
          <div className="border border-ink bg-paper p-6 text-sm text-muted shadow-[4px_4px_0_var(--mint)]">
            Loading the verification form…
          </div>
        }
      >
        <VerifyCodeContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
