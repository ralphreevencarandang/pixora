"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SECONDARY_BUTTON_CLASSES } from "@/components/secondary-button";
import { Spinner } from "@/components/spinner";
import { trackEvent } from "@/lib/analytics";
import { authClient } from "@/lib/auth/client";
import type { OAuthProvider } from "@/lib/auth/oauth";

type OAuthCallbackHandlerProps = {
  nextPath: string;
  provider?: OAuthProvider;
};

export function OAuthCallbackHandler({ nextPath, provider }: OAuthCallbackHandlerProps) {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    authClient
      .getSession()
      .then(({ data, error }) => {
        if (!isActive) return;
        if (error || !data?.session) {
          console.error("Could not finish OAuth sign-in.", error);
          setErrorMessage("We couldn't finish signing in. Please try again or use email.");
          return;
        }
        trackEvent("login", { method: provider ?? "oauth" });
        router.replace(nextPath);
        router.refresh();
      })
      .catch((error) => {
        if (!isActive) return;
        console.error("Could not finish OAuth sign-in.", error);
        setErrorMessage("We couldn't finish signing in. Please try again or use email.");
      });

    return () => {
      isActive = false;
    };
  }, [nextPath, provider, router]);

  if (errorMessage) {
    return (
      <div className="flex flex-col gap-4 border border-ink bg-paper p-6 shadow-[4px_4px_0_var(--mint)]">
        <p
          role="alert"
          className="border border-line border-l-4 border-l-accent bg-paper-warm p-3 text-sm text-ink"
        >
          {errorMessage}
        </p>
        <Link
          href={`/login?next=${encodeURIComponent(nextPath)}`}
          className={`${SECONDARY_BUTTON_CLASSES} w-full`}
        >
          Back to log in
        </Link>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center gap-3 border border-ink bg-paper p-6 text-center shadow-[4px_4px_0_var(--mint)]"
    >
      <Spinner className="size-5" />
      <p className="text-sm font-semibold">Finishing sign-in…</p>
      <p className="text-sm text-muted">Hang tight while we bring you back to Pixora.</p>
    </div>
  );
}
