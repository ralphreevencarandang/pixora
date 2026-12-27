"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthField } from "@/components/auth-field";
import { PrimaryButton } from "@/components/primary-button";
import { SECONDARY_BUTTON_CLASSES } from "@/components/secondary-button";
import {
  PASSWORD_HELPER_TEXT,
  PASSWORD_MIN_LENGTH,
  getFirstAuthErrorField,
  validateNewPassword,
  type AuthFieldErrors,
} from "@/lib/auth-validation";

type ResetPasswordFormProps = {
  token: string;
};

type ConfirmApiResponse = {
  ok?: boolean;
  email?: string;
  error?: string;
  fieldErrors?: AuthFieldErrors;
  formError?: string | null;
};

function focusField(form: HTMLFormElement, fieldName: string) {
  const field = form.elements.namedItem(fieldName);
  if (field instanceof HTMLElement) field.focus();
}

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [needsNewLink, setNeedsNewLink] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  function handleChange(field: "password" | "confirmPassword", value: string) {
    if (field === "password") setPassword(value);
    else setConfirmPassword(value);
    setFormError(null);
    setNeedsNewLink(false);
    setFieldErrors((current) => {
      const shouldClearConfirm = field === "password" && Boolean(current.confirmPassword);
      if (!current[field] && !shouldClearConfirm) return current;
      const next = { ...current };
      delete next[field];
      if (field === "password") delete next.confirmPassword;
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) return;

    const form = event.currentTarget;
    const nextErrors = validateNewPassword({ password, confirmPassword });
    setFieldErrors(nextErrors);
    setFormError(null);
    setNeedsNewLink(false);

    const firstInvalidField = getFirstAuthErrorField(nextErrors);
    if (firstInvalidField) {
      focusField(form, firstInvalidField);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/password-reset/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      const data = (await response.json().catch(() => null)) as ConfirmApiResponse | null;

      if (!response.ok || !data?.ok) {
        if (data?.fieldErrors) {
          setFieldErrors(data.fieldErrors);
          setFormError(data.formError ?? null);
          const firstServerError = getFirstAuthErrorField(data.fieldErrors);
          if (firstServerError) focusField(form, firstServerError);
          return;
        }
        setFormError(data?.error ?? "We could not update your password. Please try again.");
        setNeedsNewLink(true);
        return;
      }

      const params = new URLSearchParams({ reset: "1", email: data.email ?? "" });
      router.replace(`/login?${params.toString()}`);
      router.refresh();
    } catch (error) {
      console.error("Could not reset password.", error);
      setFormError("We could not update your password. Please try again.");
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
      <AuthField
        id="newPassword"
        name="password"
        label="New password"
        type="password"
        value={password}
        onChange={(value) => handleChange("password", value)}
        error={fieldErrors.password}
        helperText={PASSWORD_HELPER_TEXT}
        autoComplete="new-password"
        minLength={PASSWORD_MIN_LENGTH}
        disabled={isLoading}
        isPasswordVisible={isPasswordVisible}
        onTogglePasswordVisibility={() => setIsPasswordVisible((visible) => !visible)}
      />

      <AuthField
        id="confirmNewPassword"
        name="confirmPassword"
        label="Confirm new password"
        type="password"
        value={confirmPassword}
        onChange={(value) => handleChange("confirmPassword", value)}
        error={fieldErrors.confirmPassword}
        autoComplete="new-password"
        minLength={PASSWORD_MIN_LENGTH}
        disabled={isLoading}
        isPasswordVisible={isConfirmPasswordVisible}
        onTogglePasswordVisibility={() => setIsConfirmPasswordVisible((visible) => !visible)}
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
        loadingLabel="Updating…"
        className="w-full"
      >
        Reset password
      </PrimaryButton>

      {needsNewLink && (
        <Link href="/forgot-password" className={`${SECONDARY_BUTTON_CLASSES} w-full`}>
          Request a new link
        </Link>
      )}
    </form>
  );
}
