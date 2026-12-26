export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_HELPER_TEXT = "Use at least 8 characters with a letter and a number.";

export type AuthFieldName =
  | "firstName"
  | "lastName"
  | "email"
  | "password"
  | "confirmPassword";

export type AuthFieldErrors = Partial<Record<AuthFieldName, string>>;

export type AuthFormValues = Record<AuthFieldName, string>;

export type PasswordChangeFieldErrors = Partial<
  Record<"currentPassword" | "password" | "confirmPassword", string>
>;

export type AuthServerError = {
  fieldErrors: AuthFieldErrors;
  formError: string | null;
  needsVerification?: boolean;
};

const AUTH_FIELD_ORDER: AuthFieldName[] = [
  "firstName",
  "lastName",
  "email",
  "password",
  "confirmPassword",
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME_LENGTH = 60;
const MAX_EMAIL_LENGTH = 254;

function isStrongEnoughPassword(password: string) {
  return (
    password.length >= PASSWORD_MIN_LENGTH &&
    /[A-Za-z]/.test(password) &&
    /[0-9]/.test(password)
  );
}

export function isValidEmailAddress(email: string) {
  const trimmed = email.trim();
  return trimmed.length > 0 && trimmed.length <= MAX_EMAIL_LENGTH && EMAIL_PATTERN.test(trimmed);
}

export function getSafeRedirectPath(
  value: string | string[] | undefined,
  fallback = "/gallery",
) {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (!candidate || !candidate.startsWith("/") || candidate.startsWith("//")) {
    return fallback;
  }
  return candidate;
}

export function validateEmail(email: string) {
  if (!email) return "Enter your email address.";
  if (!isValidEmailAddress(email)) return "Enter a valid email address.";
  return null;
}

function validateName(name: string, label: "first" | "last") {
  if (!name) return `Enter your ${label} name.`;
  if (name.length > MAX_NAME_LENGTH) {
    return `${label === "first" ? "First" : "Last"} name must be ${MAX_NAME_LENGTH} characters or fewer.`;
  }
  return null;
}

export function validateSignUp(values: AuthFormValues): AuthFieldErrors {
  const errors: AuthFieldErrors = {};
  const firstName = values.firstName.trim();
  const lastName = values.lastName.trim();
  const email = values.email.trim();

  const firstNameError = validateName(firstName, "first");
  if (firstNameError) errors.firstName = firstNameError;

  const lastNameError = validateName(lastName, "last");
  if (lastNameError) errors.lastName = lastNameError;

  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  const passwordErrors = validateNewPassword(values);
  if (passwordErrors.password) errors.password = passwordErrors.password;
  if (passwordErrors.confirmPassword) errors.confirmPassword = passwordErrors.confirmPassword;

  return errors;
}

export function validateNewPassword(
  values: Pick<AuthFormValues, "password" | "confirmPassword">,
): AuthFieldErrors {
  const errors: AuthFieldErrors = {};

  if (!values.password) {
    errors.password = "Enter a password.";
  } else if (!isStrongEnoughPassword(values.password)) {
    errors.password = PASSWORD_HELPER_TEXT;
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Re-enter your password.";
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
}

export function validatePasswordChange(values: {
  currentPassword: string;
  password: string;
  confirmPassword: string;
}): PasswordChangeFieldErrors {
  const errors: PasswordChangeFieldErrors = {};
  if (!values.currentPassword) {
    errors.currentPassword = "Enter your current password.";
  }
  const newPasswordErrors = validateNewPassword(values);
  if (newPasswordErrors.password) errors.password = newPasswordErrors.password;
  if (newPasswordErrors.confirmPassword) errors.confirmPassword = newPasswordErrors.confirmPassword;
  return errors;
}

export function validateLogin(values: AuthFormValues): AuthFieldErrors {
  const errors: AuthFieldErrors = {};
  const emailError = validateEmail(values.email.trim());
  if (emailError) errors.email = emailError;
  if (!values.password) errors.password = "Enter your password.";
  return errors;
}

export function getFirstAuthErrorField(errors: AuthFieldErrors) {
  return AUTH_FIELD_ORDER.find((field) => Boolean(errors[field])) ?? null;
}

function readErrorText(value: unknown) {
  if (!value || typeof value !== "object") return "";
  const record = value as Record<string, unknown>;
  for (const key of ["message", "code", "statusText"]) {
    const candidate = record[key];
    if (typeof candidate === "string" && candidate) return candidate;
  }
  return "";
}

export function getAuthErrorMessage(error: unknown) {
  if (typeof error === "string") return error;
  if (error instanceof Error) return error.message;
  const direct = readErrorText(error);
  if (direct) return direct;
  if (error && typeof error === "object") {
    return readErrorText((error as Record<string, unknown>).error);
  }
  return "";
}

export function mapAuthServerError(message: string, isSignUp: boolean): AuthServerError {
  const normalized = message.toLowerCase();

  if (isSignUp) {
    if (/exist|already|taken|registered/.test(normalized)) {
      return {
        fieldErrors: { email: "That email already has an account. Try logging in instead." },
        formError: null,
      };
    }
    if (/email/.test(normalized)) {
      return {
        fieldErrors: { email: "Check your email address and try again." },
        formError: null,
      };
    }
    if (/password/.test(normalized)) {
      return {
        fieldErrors: { password: PASSWORD_HELPER_TEXT },
        formError: null,
      };
    }
    return {
      fieldErrors: {},
      formError: "We could not create your account. Please try again.",
    };
  }

  if (/not verified|email_not_verified|verification required|verify your email|verify email/.test(normalized)) {
    return {
      fieldErrors: {},
      formError: "Verify your email before logging in. Enter the 6-digit code we sent you.",
      needsVerification: true,
    };
  }
  if (/invalid|credential|password|match/.test(normalized)) {
    return {
      fieldErrors: {},
      formError: "That email and password did not match. Please try again.",
    };
  }
  if (/email/.test(normalized)) {
    return {
      fieldErrors: { email: "Check your email address and try again." },
      formError: null,
    };
  }
  return {
    fieldErrors: {},
    formError: "We could not log you in. Please try again.",
  };
}
