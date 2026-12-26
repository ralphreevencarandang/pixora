"use client";

import { useRef, useState, type FormEvent } from "react";
import { AuthField } from "@/components/auth-field";
import { SecondaryButton } from "@/components/secondary-button";
import {
  PASSWORD_HELPER_TEXT,
  PASSWORD_MIN_LENGTH,
  validatePasswordChange,
  type PasswordChangeFieldErrors,
} from "@/lib/auth-validation";
import { formatOAuthProviderList } from "@/lib/profile-display";

type AccountChangePasswordProps = {
  hasPassword: boolean;
  oauthProviders: string[];
};

type ChangePasswordResponse = {
  ok?: boolean;
  fieldErrors?: PasswordChangeFieldErrors;
  formError?: string | null;
  error?: string;
};

const INITIAL_VALUES = {
  currentPassword: "",
  password: "",
  confirmPassword: "",
};

const FIELD_IDS: Record<keyof PasswordChangeFieldErrors, string> = {
  currentPassword: "account-current-password",
  password: "account-new-password",
  confirmPassword: "account-confirm-password",
};

const FIELD_ORDER: Array<keyof PasswordChangeFieldErrors> = [
  "currentPassword",
  "password",
  "confirmPassword",
];

export function AccountChangePassword({
  hasPassword,
  oauthProviders,
}: AccountChangePasswordProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<PasswordChangeFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCurrentVisible, setIsCurrentVisible] = useState(false);
  const [isNewVisible, setIsNewVisible] = useState(false);
  const [isConfirmVisible, setIsConfirmVisible] = useState(false);

  function updateField(field: keyof typeof INITIAL_VALUES, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setNotice(null);
    setFormError(null);
    if (field === "currentPassword" || field === "password" || field === "confirmPassword") {
      setFieldErrors((current) => {
        if (!current[field]) return current;
        const next = { ...current };
        delete next[field];
        return next;
      });
    }
  }

  function focusFirstError(errors: PasswordChangeFieldErrors) {
    const firstField = FIELD_ORDER.find((field) => Boolean(errors[field]));
    if (!firstField) return;
    const element = formRef.current?.querySelector<HTMLElement>(`#${FIELD_IDS[firstField]}`);
    element?.focus();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) return;

    const nextErrors = validatePasswordChange(values);
    setFieldErrors(nextErrors);
    setFormError(null);
    setNotice(null);

    if (nextErrors.currentPassword || nextErrors.password || nextErrors.confirmPassword) {
      focusFirstError(nextErrors);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/profile/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: values.currentPassword,
          newPassword: values.password,
          confirmPassword: values.confirmPassword,
        }),
      });
      const data = (await response.json().catch(() => null)) as ChangePasswordResponse | null;

      if (!response.ok || !data?.ok) {
        const serverErrors = data?.fieldErrors ?? {};
        setFieldErrors(serverErrors);
        setFormError(
          data?.formError ??
            data?.error ??
            "We could not change your password. Please try again.",
        );
        focusFirstError(serverErrors);
        return;
      }

      setValues(INITIAL_VALUES);
      setFieldErrors({});
      setIsCurrentVisible(false);
      setIsNewVisible(false);
      setIsConfirmVisible(false);
      setNotice("Your password was changed.");
    } catch (error) {
      console.error("Could not change password.", error);
      setFormError("We could not change your password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section
      aria-labelledby="change-password-heading"
      className="flex flex-col gap-4 border-t-2 border-ink pt-5"
    >
      <div className="flex flex-col gap-1">
        <p className="font-mono text-[11px] uppercase tracking-widest text-booth-green">
          03 / Security
        </p>
        <h2 id="change-password-heading" className="text-2xl font-black leading-none">
          Change Password
        </h2>
      </div>

      {!hasPassword ? (
        <div className="border border-line border-l-4 border-l-booth-green bg-mint p-4 text-sm leading-relaxed text-ink">
          <p className="font-semibold">
            Your password is managed by {formatOAuthProviderList(oauthProviders) || "Google or GitHub"}.
          </p>
          <p className="mt-1 text-muted">
            You sign in with{" "}
            {formatOAuthProviderList(oauthProviders) || "Google or GitHub"}
            , so there is no Pixora password to change here. Use that sign-in button on
            the login page instead.
          </p>
        </div>
      ) : (
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          noValidate
          className="flex max-w-md flex-col gap-4"
        >
          <p className="text-sm text-muted">
            Enter your current password, then choose a new one.
          </p>

          <AuthField
            id={FIELD_IDS.currentPassword}
            name="currentPassword"
            label="Current Password"
            type="password"
            value={values.currentPassword}
            onChange={(value) => updateField("currentPassword", value)}
            error={fieldErrors.currentPassword}
            autoComplete="current-password"
            disabled={isLoading}
            isPasswordVisible={isCurrentVisible}
            onTogglePasswordVisibility={() => setIsCurrentVisible((visible) => !visible)}
          />

          <AuthField
            id={FIELD_IDS.password}
            name="newPassword"
            label="New Password"
            type="password"
            value={values.password}
            onChange={(value) => updateField("password", value)}
            error={fieldErrors.password}
            helperText={PASSWORD_HELPER_TEXT}
            autoComplete="new-password"
            minLength={PASSWORD_MIN_LENGTH}
            disabled={isLoading}
            isPasswordVisible={isNewVisible}
            onTogglePasswordVisibility={() => setIsNewVisible((visible) => !visible)}
          />

          <AuthField
            id={FIELD_IDS.confirmPassword}
            name="confirmNewPassword"
            label="Confirm New Password"
            type="password"
            value={values.confirmPassword}
            onChange={(value) => updateField("confirmPassword", value)}
            error={fieldErrors.confirmPassword}
            autoComplete="new-password"
            minLength={PASSWORD_MIN_LENGTH}
            disabled={isLoading}
            isPasswordVisible={isConfirmVisible}
            onTogglePasswordVisibility={() => setIsConfirmVisible((visible) => !visible)}
          />

          {formError && (
            <p
              role="alert"
              className="border border-line border-l-4 border-l-accent bg-paper-warm p-3 text-sm text-ink"
            >
              {formError}
            </p>
          )}
          {notice && (
            <p
              role="status"
              className="border border-line border-l-4 border-l-booth-green bg-mint p-3 text-sm text-ink"
            >
              {notice}
            </p>
          )}

          <SecondaryButton
            type="submit"
            isLoading={isLoading}
            loadingLabel="Changing password…"
            className="self-start"
          >
            Change password
          </SecondaryButton>
        </form>
      )}
    </section>
  );
}
