import Link from "next/link";
import { Suspense } from "react";
import { GHOST_BUTTON_CLASSES } from "@/components/ghost-button";
import { LoginForm } from "@/components/login-form";
import { OAuthCallbackHandler } from "@/components/oauth-callback-handler";
import { PageIntro } from "@/components/page-intro";
import { getSafeRedirectPath } from "@/lib/auth-validation";
import { isOAuthProvider, mapOAuthCallbackError } from "@/lib/auth/oauth";

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const redirectTo = getSafeRedirectPath(params.next);
  const isOAuthReturn = readParam(params.oauth) === "1";
  const oauthErrorCode = readParam(params.error)?.trim();
  const providerParam = readParam(params.provider)?.trim();
  const oauthProvider = isOAuthProvider(providerParam) ? providerParam : undefined;
  const isOAuthError = readParam(params.oauthError) === "1" || Boolean(oauthErrorCode);
  const oauthErrorMessage = isOAuthError
    ? mapOAuthCallbackError(oauthErrorCode ?? "", oauthProvider)
    : null;

  if (isOAuthReturn) {
    return <OAuthCallbackHandler nextPath={redirectTo} />;
  }

  const isVerified = readParam(params.verified) === "1";
  const verifiedEmail = readParam(params.email)?.trim();
  const initialEmail = isVerified && verifiedEmail ? verifiedEmail : undefined;

  return (
    <LoginForm
      key={`${redirectTo}|${isVerified ? `verified:${initialEmail ?? ""}` : "standard"}|${oauthErrorMessage ?? ""}`}
      redirectTo={redirectTo}
      initialEmail={initialEmail}
      notice={isVerified ? "Your email is verified. Log in to continue." : null}
      oauthErrorMessage={oauthErrorMessage}
    />
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  return (
    <main className="mx-auto grid w-full max-w-5xl flex-1 gap-8 px-6 py-10 sm:py-12 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-start md:gap-10">
      <div className="flex flex-col gap-6">
        <PageIntro
          kicker="Account"
          title="Log in to save your strip."
          description="Login only unlocks the gallery and email. Taking photos and downloading stays free."
        />
        <Link href="/" className={`${GHOST_BUTTON_CLASSES} -ml-2 self-start`}>
          Back to home
        </Link>
      </div>
      <Suspense fallback={<LoginForm redirectTo="/gallery" />}>
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
