import type { ButtonHTMLAttributes } from "react";
import { Spinner } from "@/components/spinner";

export const SECONDARY_BUTTON_CLASSES =
  "inline-flex h-11 items-center justify-center gap-2 rounded-[2px] border border-line bg-paper px-4 text-sm font-semibold text-ink transition-colors duration-150 hover:border-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-50";

type SecondaryButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  isLoading?: boolean;
  loadingLabel?: string;
};

export function SecondaryButton({
  isLoading = false,
  loadingLabel = "Working…",
  disabled,
  children,
  className = "",
  type = "button",
  ...props
}: SecondaryButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`${SECONDARY_BUTTON_CLASSES} ${className}`}
      {...props}
    >
      {isLoading && <Spinner />}
      <span>{isLoading ? loadingLabel : children}</span>
    </button>
  );
}
