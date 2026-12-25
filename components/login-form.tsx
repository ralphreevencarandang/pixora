"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthField } from "@/components/auth-field";
import { AuthModeTabs } from "@/components/auth-mode-tabs";
import { PrimaryButton } from "@/components/primary-button";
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
};

const INITIAL_VALUES: AuthFormValues = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export function LoginForm({ redirectTo }: LoginFormProps) {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [values, setValues] = useState<AuthFormValues>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);

  function handleChange(field: AuthFieldName, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setFormError(null);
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
    if (isLoading || nextIsSignUp === isSignUp) return;
    setIsSignUp(nextIsSignUp);
    setFieldErrors({});
    setFormError(null);
    setIsPasswordVisible(false);
    setIsConfirmPasswordVisible(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) return;

    const form = event.currentTarget;
    const nextErrors = isSignUp ? validateSignUp(values) : validateLogin(values);
    setFieldErrors(nextErrors);
    setFormError(null);

    const firstInvalidField = getFirstAuthErrorField(nextErrors);
    if (firstInvalidField) {
      const field = form.elements.namedItem(firstInvalidField);
      if (field instanceof HTMLElement) field.focus();
      return;
    }

    const email = values.email.trim();
    const password = values.password;
    const name = `${values.firstName.trim()} ${values.lastName.trim()}`.trim();

    setIsLoading(true);

    try {
      const result = isSignUp
        ? await authClient.signUp.email({ email, password, name })
        : await authClient.signIn.email({ email, password });

      if (result.error) {
        const mapped = mapAuthServerError(getAuthErrorMessage(result.error), isSignUp);
        setFieldErrors(mapped.fieldErrors);
        setFormError(mapped.formError);
        return;
      }

      router.replace(redirectTo);
      router.refresh();
    } catch (error) {
      console.error("Could not finish signing in.", error);
      const mapped = mapAuthServerError(getAuthErrorMessage(error), isSignUp);
      setFieldErrors(mapped.fieldErrors);
      setFormError(mapped.formError);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-4 border border-ink bg-paper p-6 shadow-[4px_4px_0_var(--mint)]"
    >
      <AuthModeTabs isSignUp={isSignUp} disabled={isLoading} onChange={handleModeChange} />

      {isSignUp && (
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-3">
          <AuthField
            id="firstName"
            name="firstName"
            label="First Name"
            type="text"
            value={values.firstName}
            onChange={(value) => handleChange("firstName", value)}
            error={fieldErrors.firstName}
            autoComplete="given-name"
            disabled={isLoading}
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
            disabled={isLoading}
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
        disabled={isLoading}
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
        disabled={isLoading}
        isPasswordVisible={isPasswordVisible}
        onTogglePasswordVisibility={() => setIsPasswordVisible((visible) => !visible)}
      />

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
          disabled={isLoading}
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

      <PrimaryButton
        type="submit"
        isLoading={isLoading}
        loadingLabel={isSignUp ? "Creating account…" : "Logging in…"}
        className="w-full"
      >
        {isSignUp ? "Create account" : "Log in"}
      </PrimaryButton>
    </form>
  );
}
