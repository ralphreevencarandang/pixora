import type { HTMLAttributes } from "react";

type AuthFieldProps = {
  id: string;
  name: string;
  label: string;
  type: "text" | "email" | "password";
  value: string;
  onChange: (value: string) => void;
  error?: string;
  helperText?: string;
  autoComplete?: string;
  minLength?: number;
  maxLength?: number;
  placeholder?: string;
  inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"];
  inputClassName?: string;
  disabled?: boolean;
  isPasswordVisible?: boolean;
  onTogglePasswordVisibility?: () => void;
};

export function AuthField({
  id,
  name,
  label,
  type,
  value,
  onChange,
  error,
  helperText,
  autoComplete,
  minLength,
  maxLength,
  placeholder,
  inputMode,
  inputClassName = "",
  disabled = false,
  isPasswordVisible = false,
  onTogglePasswordVisibility,
}: AuthFieldProps) {
  const isPassword = type === "password";
  const errorId = `${id}-error`;
  const helperId = `${id}-helper`;
  const describedBy = error ? errorId : helperText ? helperId : undefined;
  const inputType = isPassword && isPasswordVisible ? "text" : type;

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={inputType}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required
          autoComplete={autoComplete}
          minLength={minLength}
          maxLength={maxLength}
          placeholder={placeholder}
          inputMode={inputMode}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`h-11 w-full rounded-[2px] border bg-paper px-3 text-base transition-colors focus:border-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:bg-paper-warm disabled:opacity-70 ${
            isPassword ? "pr-20" : ""
          } ${error ? "border-accent" : "border-line"} ${inputClassName}`}
        />
        {isPassword && onTogglePasswordVisibility && (
          <button
            type="button"
            onClick={onTogglePasswordVisibility}
            disabled={disabled}
            aria-label={isPasswordVisible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
            aria-pressed={isPasswordVisible}
            className="absolute inset-y-0 right-0 inline-flex w-16 items-center justify-center rounded-r-[2px] border-l border-line bg-paper-warm text-xs font-semibold text-ink transition-colors duration-150 hover:bg-mint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPasswordVisible ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {error ? (
        <p id={errorId} role="alert" className="text-sm font-medium text-accent">
          {error}
        </p>
      ) : helperText ? (
        <p id={helperId} className="text-xs text-muted">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
