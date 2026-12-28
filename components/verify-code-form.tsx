"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { AuthField } from "@/components/auth-field";
import { PrimaryButton } from "@/components/primary-button";
import { SECONDARY_BUTTON_CLASSES, SecondaryButton } from "@/components/secondary-button";
import { trackEvent } from "@/lib/analytics";
import {
  OTP_HELPER_TEXT,
  OTP_LENGTH,
  OTP_RESEND_COOLDOWN_SECONDS,
  validateVerificationCode,
} from "@/lib/auth/otp-config";

type VerifyCodeFormProps = {
  email: string;
  nextPath: string;
};

type OtpApiResponse = {
  ok?: boolean;
  error?: string;
  retryAfterSeconds?: number;
  resendAfterSeconds?: number;
};

export function VerifyCodeForm({ email, nextPath }: VerifyCodeFormProps) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [cooldown, setCooldown] = useState(OTP_RESEND_COOLDOWN_SECONDS);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((current) => Math.max(0, current - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  if (!email) {
    return (
      <div className="flex flex-col gap-4 border border-ink bg-paper p-6 shadow-[4px_4px_0_var(--mint)]">
        <p
          role="alert"
          className="border border-line border-l-4 border-l-accent bg-paper-warm p-3 text-sm text-ink"
        >
          We need your email address to find your code. Go back and sign up again.
        </p>
        <Link href="/login" className={`${SECONDARY_BUTTON_CLASSES} w-full`}>
          Back to log in
        </Link>
      </div>
    );
  }

  function handleCodeChange(value: string) {
    setCode(value.replace(/\D/g, "").slice(0, OTP_LENGTH));
    setFieldError(null);
    setFormError(null);
    setNotice(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isVerifying || isResending) return;

    const codeError = validateVerificationCode(code);
    setFieldError(codeError);
    setFormError(null);
    if (codeError) return;

    setNotice(null);
    setIsVerifying(true);

    try {
      const response = await fetch("/api/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = (await response.json().catch(() => null)) as OtpApiResponse | null;

      if (!response.ok || !data?.ok) {
        setFormError(data?.error ?? "We could not verify that code. Please try again.");
        if (typeof data?.retryAfterSeconds === "number") setCooldown(data.retryAfterSeconds);
        return;
      }

      trackEvent("sign_up", { method: "email" });
      const params = new URLSearchParams({ verified: "1", email, next: nextPath });
      router.replace(`/login?${params.toString()}`);
      router.refresh();
    } catch (error) {
      console.error("Could not verify the email code.", error);
      setFormError("We could not verify that code. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  }

  async function handleResend() {
    if (isResending || isVerifying || cooldown > 0) return;

    setIsResending(true);
    setFormError(null);
    setNotice(null);

    try {
      const response = await fetch("/api/otp/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json().catch(() => null)) as OtpApiResponse | null;

      if (!response.ok || !data?.ok) {
        setFormError(data?.error ?? "We could not send a new code. Please try again.");
        if (typeof data?.retryAfterSeconds === "number") setCooldown(data.retryAfterSeconds);
        return;
      }

      setCode("");
      setFieldError(null);
      setNotice("We sent a new code to your inbox. The old code no longer works.");
      setCooldown(data.resendAfterSeconds ?? OTP_RESEND_COOLDOWN_SECONDS);
    } catch (error) {
      console.error("Could not resend the verification code.", error);
      setFormError("We could not send a new code. Please try again.");
    } finally {
      setIsResending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-4 border border-ink bg-paper p-4 shadow-[4px_4px_0_var(--mint)] sm:p-6"
    >
      <p className="text-sm text-muted">
        Code sent to <span className="font-semibold break-all text-ink">{email}</span>
      </p>

      {notice && (
        <p
          role="status"
          className="border border-line border-l-4 border-l-booth-green bg-mint p-3 text-sm text-ink"
        >
          {notice}
        </p>
      )}

      <AuthField
        id="code"
        name="code"
        label="6-digit code"
        type="text"
        value={code}
        onChange={handleCodeChange}
        error={fieldError ?? undefined}
        helperText={OTP_HELPER_TEXT}
        autoComplete="one-time-code"
        inputMode="numeric"
        maxLength={OTP_LENGTH}
        placeholder="000000"
        inputClassName="font-mono text-lg tracking-[0.3em]"
        disabled={isVerifying || isResending}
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
        isLoading={isVerifying}
        loadingLabel="Checking code…"
        disabled={isResending}
        className="w-full"
      >
        Verify email
      </PrimaryButton>

      <SecondaryButton
        type="button"
        isLoading={isResending}
        loadingLabel="Sending…"
        disabled={isVerifying || cooldown > 0}
        onClick={handleResend}
        className="w-full"
      >
        {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
      </SecondaryButton>
    </form>
  );
}
