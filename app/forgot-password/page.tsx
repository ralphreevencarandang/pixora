import Link from "next/link";
import { ForgotPasswordForm } from "@/components/forgot-password-form";
import { GHOST_BUTTON_CLASSES } from "@/components/ghost-button";
import { PageIntro } from "@/components/page-intro";
import { createNoIndexMetadata } from "@/lib/seo";

export const metadata = createNoIndexMetadata({
  title: "Forgot Password | Pixora",
  description: "Request a password reset link for your Pixora account.",
});

export default function ForgotPasswordPage() {
  return (
    <main className="mx-auto grid w-full max-w-5xl flex-1 grid-cols-1 gap-8 px-4 py-8 sm:px-6 sm:py-12 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-start md:gap-10">
      <div className="flex flex-col gap-6">
        <PageIntro
          kicker="Account recovery"
          title="Forgot your password?"
          description="Enter your email and we'll send you a link to reset it. Google and GitHub accounts keep using their sign-in buttons."
        />
        <Link href="/login" className={`${GHOST_BUTTON_CLASSES} -ml-2 self-start`}>
          Back to log in
        </Link>
      </div>
      <ForgotPasswordForm />
    </main>
  );
}
