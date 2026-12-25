"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { PrimaryButton } from "@/components/primary-button";
import { authClient } from "@/lib/auth/client";

type LoginFormProps = {
  redirectTo: string;
};

function getFriendlyAuthError(error: unknown, isSignUp: boolean) {
  const message = error instanceof Error ? error.message : "";
  if (!isSignUp && /invalid|password/i.test(message)) {
    return "That email and password did not match. Please try again.";
  }
  if (isSignUp && /exist|already/i.test(message)) {
    return "That email already has an account. Try logging in instead.";
  }
  return isSignUp
    ? "We could not create your account. Please try again."
    : "We could not log you in. Please try again.";
}

export function LoginForm({ redirectTo }: LoginFormProps) {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const name = String(formData.get("name") ?? "").trim();

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const result = isSignUp
        ? await authClient.signUp.email({ email, password, name })
        : await authClient.signIn.email({ email, password });

      if (result.error) {
        setErrorMessage(result.error.message ?? "That did not work. Please try again.");
        return;
      }

      router.replace(redirectTo);
      router.refresh();
    } catch (error) {
      console.error("Could not finish signing in.", error);
      setErrorMessage(getFriendlyAuthError(error, isSignUp));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 border border-ink bg-paper p-6 shadow-[4px_4px_0_var(--mint)]"
    >
      <div className="flex gap-2" role="group" aria-label="Account mode">
        <button
          type="button"
          aria-pressed={!isSignUp}
          onClick={() => {
            setIsSignUp(false);
            setErrorMessage(null);
          }}
          className={`h-11 flex-1 rounded-[2px] border border-ink px-4 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
            !isSignUp
              ? "bg-booth-green text-booth-green-ink"
              : "bg-paper text-ink hover:bg-mint"
          }`}
        >
          Log in
        </button>
        <button
          type="button"
          aria-pressed={isSignUp}
          onClick={() => {
            setIsSignUp(true);
            setErrorMessage(null);
          }}
          className={`h-11 flex-1 rounded-[2px] border border-ink px-4 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
            isSignUp
              ? "bg-booth-green text-booth-green-ink"
              : "bg-paper text-ink hover:bg-mint"
          }`}
        >
          Sign up
        </button>
      </div>

      {isSignUp && (
        <label className="flex flex-col gap-1 text-sm font-medium">
          Name
          <input
            name="name"
            type="text"
            required
            autoComplete="name"
            className="h-11 rounded-[2px] border border-line bg-paper px-3 text-base focus:border-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          />
        </label>
      )}

      <label className="flex flex-col gap-1 text-sm font-medium">
        Email
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className="h-11 rounded-[2px] border border-line bg-paper px-3 text-base focus:border-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium">
        Password
        <input
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete={isSignUp ? "new-password" : "current-password"}
          className="h-11 rounded-[2px] border border-line bg-paper px-3 text-base focus:border-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        />
      </label>

      {errorMessage && (
        <p role="alert" className="border border-line border-l-4 border-l-accent bg-paper-warm p-3 text-sm text-ink">
          {errorMessage}
        </p>
      )}

      <PrimaryButton type="submit" isLoading={isLoading} loadingLabel="Working…" className="w-full">
        {isSignUp ? "Create account" : "Log in"}
      </PrimaryButton>
    </form>
  );
}
