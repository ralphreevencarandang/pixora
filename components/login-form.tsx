"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthField } from "@/components/auth-field";
import { AuthModeTabs } from "@/components/auth-mode-tabs";
import { PrimaryButton } from "@/components/primary-button";
import { SECONDARY_BUTTON_CLASSES } from "@/components/secondary-button";
import { SocialLoginButtons } from "@/components/social-login-buttons";
import { trackEvent } from "@/lib/analytics";
import { authClient } from "@/lib/auth/client";
import {
  PASSWORD_HELPER_TEXT,
  PASSWORD_MIN_LENGTH,
  getAuthErrorMessage,
  getFirstAuthErrorField,
  mapAuthServerError,
  validateLogin,
  validateSignUp,
  type AuthFieldErrors,
  type AuthFieldName,
  type AuthFormValues,
} from "@/lib/auth-validation";

type LoginFormProps = {
  redirectTo: string;
  initialEmail?: string;
  notice?: string | null;
  oauthErrorMessage?: string | null;
};

type OtpApiResponse = {
  ok?: boolean;
  email?: string;
  error?: string;
  fieldErrors?: AuthFieldErrors;
  formError?: string | null;
};

const INITIAL_VALUES: AuthFormValues = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  confirmPassword: "",
};

function focusField(form: HTMLFormElement, fieldName: AuthFieldName) {
  const field = form.elements.namedItem(fieldName);
  if (field instanceof HTMLElement) field.focus();
}

export function LoginForm({
  redirectTo,
  initialEmail,
  notice,
  oauthErrorMessage = null,
}: LoginFormProps) {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isOAuthPending, setIsOAuthPending] = useState(false);
  const [values, setValues] = useState<AuthFormValues>(() => ({
    ...INITIAL_VALUES,
    email: initialEmail ?? "",
  }));
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [verificationEmail, setVerificationEmail] = useState<string | null>(null);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
  const isBusy = isLoading || isOAuthPending;

  function handleChange(field: AuthFieldName, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setFormError(null);
    setVerificationEmail(null);
    setFieldErrors((current) => {
      const shouldClearConfirm = field === "password" && Boolean(current.confirmPassword);
      if (!current[field] && !shouldClearConfirm) return current;
      const next = { ...current };
      delete next[field];
      if (field === "password") delete next.confirmPassword;
      return next;
    });
  }

  function handleModeChange(nextIsSignUp: boolean) {
    if (isBusy || nextIsSignUp === isSignUp) return;
    setIsSignUp(nextIsSignUp);
    setFieldErrors({});
    setFormError(null);
    setVerificationEmail(null);
    setIsPasswordVisible(false);
    setIsConfirmPasswordVisible(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBusy) return;

    const form = event.currentTarget;
    const nextErrors = isSignUp ? validateSignUp(values) : validateLogin(values);
    setFieldErrors(nextErrors);
    setFormError(null);
    setVerificationEmail(null);

    const firstInvalidField = getFirstAuthErrorField(nextErrors);
    if (firstInvalidField) {
      focusField(form, firstInvalidField);
      return;
    }

    const email = values.email.trim();
    const password = values.password;

    setIsLoading(true);

    try {
      if (isSignUp) {
        const response = await fetch("/api/otp/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            firstName: values.firstName,
            lastName: values.lastName,
            email,
            password,
            confirmPassword: values.confirmPassword,
          }),
        });
        const data = (await response.json().catch(() => null)) as OtpApiResponse | null;

        if (!response.ok || !data?.ok) {
          if (data?.fieldErrors || data?.formError !== undefined) {
            const serverErrors = data.fieldErrors ?? {};
            setFieldErrors(serverErrors);
            setFormError(data.formError ?? null);
            const firstServerError = getFirstAuthErrorField(serverErrors);
            if (firstServerError) focusField(form, firstServerError);
          } else {
            setFormError(data?.error ?? "We could not start your sign-up. Please try again.");
          }
          return;
        }

        const params = new URLSearchParams({ email: data.email ?? email, next: redirectTo });
        router.push(`/verify-code?${params.toString()}`);
        return;
      }

      const result = await authClient.signIn.email({ email, password });

      if (result.error) {
        console.error("Could not log in.", result.error);
        const mapped = mapAuthServerError(getAuthErrorMessage(result.error), false);
        setFieldErrors(mapped.fieldErrors);
        setFormError(mapped.formError);
        setVerificationEmail(mapped.needsVerification ? email : null);
        return;
      }

      trackEvent("login", { method: "email" });
      router.replace(redirectTo);
      router.refresh();
    } catch (error) {
      console.error("Could not finish signing in.", error);
      const mapped = mapAuthServerError(getAuthErrorMessage(error), isSignUp);
      setFieldErrors(mapped.fieldErrors);
      setFormError(mapped.formError);
      setVerificationEmail(!isSignUp && mapped.needsVerification ? email : null);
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
        <p
          role="status"
          className="border border-line border-l-4 border-l-booth-green bg-mint p-3 text-sm text-ink"
        >
          {notice}
        </p>
      )}

      <SocialLoginButtons
        redirectTo={redirectTo}
        disabled={isBusy}
        initialError={oauthErrorMessage}
        onPendingChange={setIsOAuthPending}
      />

      <AuthModeTabs isSignUp={isSignUp} disabled={isBusy} onChange={handleModeChange} />

      {isSignUp && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
          <AuthField
            id="firstName"
            name="firstName"
            label="First Name"
            type="text"
            value={values.firstName}
            onChange={(value) => handleChange("firstName", value)}
            error={fieldErrors.firstName}
            autoComplete="given-name"
            disabled={isBusy}
          />
          <AuthField
            id="lastName"
            name="lastName"
            label="Last Name"
            type="text"
            value={values.lastName}
            onChange={(value) => handleChange("lastName", value)}
            error={fieldErrors.lastName}
            autoComplete="family-name"
            disabled={isBusy}
          />
        </div>
      )}

      <AuthField
        id="email"
        name="email"
        label="Email"
        type="email"
        value={values.email}
        onChange={(value) => handleChange("email", value)}
        error={fieldErrors.email}
        autoComplete="email"
        disabled={isBusy}
      />

      <AuthField
        id="password"
        name="password"
        label="Password"
        type="password"
        value={values.password}
        onChange={(value) => handleChange("password", value)}
        error={fieldErrors.password}
        helperText={isSignUp ? PASSWORD_HELPER_TEXT : undefined}
        autoComplete={isSignUp ? "new-password" : "current-password"}
        minLength={isSignUp ? PASSWORD_MIN_LENGTH : undefined}
        disabled={isBusy}
        isPasswordVisible={isPasswordVisible}
        onTogglePasswordVisibility={() => setIsPasswordVisible((visible) => !visible)}
      />

      {!isSignUp && (
        <Link
          href="/forgot-password"
          className="-mt-2 inline-flex min-h-11 items-center self-end text-sm font-semibold text-booth-green underline underline-offset-2 transition-colors hover:text-ink"
        >
          Forgot password?
        </Link>
      )}

      {isSignUp && (
        <AuthField
          id="confirmPassword"
          name="confirmPassword"
          label="Confirm Password"
          type="password"
          value={values.confirmPassword}
          onChange={(value) => handleChange("confirmPassword", value)}
          error={fieldErrors.confirmPassword}
          autoComplete="new-password"
          minLength={PASSWORD_MIN_LENGTH}
          disabled={isBusy}
          isPasswordVisible={isConfirmPasswordVisible}
          onTogglePasswordVisibility={() => setIsConfirmPasswordVisible((visible) => !visible)}
        />
      )}

      {formError && (
        <p
          role="alert"
          className="border border-line border-l-4 border-l-accent bg-paper-warm p-3 text-sm text-ink"
        >
          {formError}
        </p>
      )}

      {verificationEmail && (
        <Link
          href={`/verify-code?${new URLSearchParams({ email: verificationEmail, next: redirectTo }).toString()}`}
          className={`${SECONDARY_BUTTON_CLASSES} w-full`}
        >
          Enter verification code
        </Link>
      )}

      <PrimaryButton
        type="submit"
        isLoading={isLoading}
        disabled={isOAuthPending}
        loadingLabel={isSignUp ? "Sending code…" : "Logging in…"}
        className="w-full"
      >
        {isSignUp ? "Create account" : "Log in"}
      </PrimaryButton>
    </form>
  );
}
