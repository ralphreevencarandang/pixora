"use client";

import { useState } from "react";
import { SecondaryButton } from "@/components/secondary-button";
import { authClient } from "@/lib/auth/client";
import {
  OAUTH_PROVIDERS,
  buildOAuthCallbackUrl,
  buildOAuthErrorUrl,
  mapOAuthStartError,
  type OAuthProvider,
} from "@/lib/auth/oauth";

type SocialLoginButtonsProps = {
  redirectTo: string;
  disabled: boolean;
  initialError?: string | null;
  onPendingChange: (pending: boolean) => void;
};

function GoogleMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      className="size-4 shrink-0"
    >
      <path d="M20 12.2h-8" />
      <path d="M20 12.2a8 8 0 1 1-2.35-5.66" />
    </svg>
  );
}

function GitHubMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 shrink-0">
      <path
        fill="currentColor"
        d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.04c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.75.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.01 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58A12 12 0 0 0 12 .5Z"
      />
    </svg>
  );
}

function ProviderMark({ provider }: { provider: OAuthProvider }) {
  return provider === "google" ? <GoogleMark /> : <GitHubMark />;
}

export function SocialLoginButtons({
  redirectTo,
  disabled,
  initialError = null,
  onPendingChange,
}: SocialLoginButtonsProps) {
  const [pendingProvider, setPendingProvider] = useState<OAuthProvider | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(initialError);

  async function handleOAuthClick(provider: OAuthProvider) {
    if (disabled || pendingProvider) return;

    setPendingProvider(provider);
    setErrorMessage(null);
    onPendingChange(true);

    try {
      const origin = window.location.origin;
      const result = await authClient.signIn.social({
        provider,
        callbackURL: buildOAuthCallbackUrl(origin, redirectTo, provider),
        errorCallbackURL: buildOAuthErrorUrl(origin, redirectTo, provider),
      });

      if (result?.error) {
        console.error(`Could not start ${provider} sign-in.`, result.error);
        setErrorMessage(mapOAuthStartError(result.error, provider));
        setPendingProvider(null);
        onPendingChange(false);
      }
    } catch (error) {
      console.error(`Could not start ${provider} sign-in.`, error);
      setErrorMessage(mapOAuthStartError(error, provider));
      setPendingProvider(null);
      onPendingChange(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        {OAUTH_PROVIDERS.map((provider) => (
          <SecondaryButton
            key={provider.id}
            type="button"
            className="w-full"
            disabled={disabled || (pendingProvider !== null && pendingProvider !== provider.id)}
            isLoading={pendingProvider === provider.id}
            loadingLabel={provider.pendingLabel}
            onClick={() => handleOAuthClick(provider.id)}
          >
            <span className="inline-flex items-center gap-2">
              <ProviderMark provider={provider.id} />
              <span>Continue with {provider.label}</span>
            </span>
          </SecondaryButton>
        ))}
      </div>

      {errorMessage && (
        <p
          role="alert"
          className="border border-line border-l-4 border-l-accent bg-paper-warm p-3 text-sm text-ink"
        >
          {errorMessage}
        </p>
      )}

      <div className="flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-line" />
        <span className="font-mono text-[11px] uppercase tracking-widest text-muted">
          or use email
        </span>
        <span className="h-px flex-1 bg-line" />
      </div>
    </div>
  );
}
