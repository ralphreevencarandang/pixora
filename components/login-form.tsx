"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth/client";

export function LoginForm() {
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

    const result = isSignUp
      ? await authClient.signUp.email({ email, password, name })
      : await authClient.signIn.email({ email, password });

    if (result.error) {
      setErrorMessage(result.error.message ?? "That did not work. Please try again.");
      setIsLoading(false);
      return;
    }

    router.push("/gallery");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 border border-line bg-paper p-6">
      <div className="flex gap-2" role="tablist" aria-label="Account mode">
        <button
          type="button"
          role="tab"
          aria-selected={!isSignUp}
          onClick={() => setIsSignUp(false)}
          className={`h-11 flex-1 border px-4 text-sm font-semibold transition-colors ${
            !isSignUp ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink hover:bg-paper-warm"
          }`}
        >
          Log in
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={isSignUp}
          onClick={() => setIsSignUp(true)}
          className={`h-11 flex-1 border px-4 text-sm font-semibold transition-colors ${
            isSignUp ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink hover:bg-paper-warm"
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
            className="h-11 border border-line bg-paper px-3 text-base outline-none focus:border-ink"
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
          className="h-11 border border-line bg-paper px-3 text-base outline-none focus:border-ink"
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
          className="h-11 border border-line bg-paper px-3 text-base outline-none focus:border-ink"
        />
      </label>

      {errorMessage && (
        <p role="alert" className="border border-accent p-3 text-sm text-ink">
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="h-11 border border-accent bg-accent px-4 text-sm font-semibold text-accent-ink transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {isLoading ? "Working…" : isSignUp ? "Create account" : "Log in"}
      </button>
    </form>
  );
}
