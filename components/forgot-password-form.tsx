"use client";

import { useState, type FormEvent } from "react";
import { AuthField } from "@/components/auth-field";
import { PrimaryButton } from "@/components/primary-button";
import { RESET_EMAIL_HELPER, RESET_SENT_MESSAGE } from "@/lib/auth/password-reset-config";
import { isValidEmailAddress } from "@/lib/auth-validation";

type RequestApiResponse = {
  ok?: boolean;
  message?: string;
  error?: string;
};

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  function handleEmailChange(value: string) {
    setEmail(value);
    setFieldError(null);
    setFormError(null);
    setNotice(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) return;

    const form = event.currentTarget;
    const trimmed = email.trim();
    let nextFieldError: string | null = null;
    if (!trimmed) nextFieldError = "Enter your email address.";
    else if (!isValidEmailAddress(trimmed)) nextFieldError = "Enter a valid email address.";

    setFieldError(nextFieldError);
    setFormError(null);
    setNotice(null);
    if (nextFieldError) {
      const field = form.elements.namedItem("email");
      if (field instanceof HTMLElement) field.focus();
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/password-reset/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = (await response.json().catch(() => null)) as RequestApiResponse | null;

      if (!response.ok || !data?.ok) {
        setFormError(data?.error ?? "We could not send a reset email right now. Please try again.");
        return;
      }
      setNotice(data.message ?? RESET_SENT_MESSAGE);
    } catch (error) {
      console.error("Could not request password reset.", error);
      setFormError("We could not send a reset email right now. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-4 border border-ink bg-paper p-4 shadow-[4px_4px_0_var(--mint)] sm:p-6"
    >
      {notice && (
        <div
          role="status"
          className="border border-line border-l-4 border-l-booth-green bg-mint p-3 text-sm text-ink"
        >
          <p className="font-semibold">{notice}</p>
          <p className="mt-1 text-muted">{RESET_EMAIL_HELPER}</p>
        </div>
      )}

      <AuthField
        id="forgotEmail"
        name="email"
        label="Email"
        type="email"
        value={email}
        onChange={handleEmailChange}
        error={fieldError ?? undefined}
        autoComplete="email"
        disabled={isLoading}
      />

      {formError && (
        <p
          role="alert"
          className="border border-line border-l-4 border-l-accent bg-paper-warm p-3 text-sm text-ink"
        >
          {formError}
        </p>
      )}

      <PrimaryButton
        type="submit"
        isLoading={isLoading}
        loadingLabel="Sending…"
        className="w-full"
      >
        Send reset link
      </PrimaryButton>
    </form>
  );
}
