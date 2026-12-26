import type { ButtonHTMLAttributes } from "react";
import { Spinner } from "@/components/spinner";

export const PRIMARY_BUTTON_CLASSES =
  "inline-flex h-11 items-center justify-center gap-2 rounded-[2px] border border-ink bg-accent px-4 text-sm font-semibold text-accent-ink shadow-[3px_3px_0_var(--ink)] transition-[opacity,transform,box-shadow] duration-150 hover:opacity-90 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:active:translate-x-0 disabled:active:translate-y-0";

type PrimaryButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  isLoading?: boolean;
  loadingLabel?: string;
};

export function PrimaryButton({
  isLoading = false,
  loadingLabel = "Working…",
  disabled,
  children,
  className = "",
  type = "button",
  ...props
}: PrimaryButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`${PRIMARY_BUTTON_CLASSES} ${className}`}
      {...props}
    >
      {isLoading && <Spinner />}
      <span>{isLoading ? loadingLabel : children}</span>
    </button>
  );
}
