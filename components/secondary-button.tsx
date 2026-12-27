import type { ButtonHTMLAttributes } from "react";
import { Spinner } from "@/components/spinner";

const SECONDARY_BUTTON_BASE =
  "inline-flex h-11 items-center justify-center gap-2 rounded-[2px] border border-ink bg-paper font-semibold text-ink transition-colors duration-150 hover:bg-mint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-50";

export const SECONDARY_BUTTON_CLASSES = `${SECONDARY_BUTTON_BASE} px-4 text-sm`;
export const SECONDARY_BUTTON_COMPACT_CLASSES = `${SECONDARY_BUTTON_BASE} px-1 text-xs`;

type SecondaryButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  isLoading?: boolean;
  loadingLabel?: string;
  compact?: boolean;
};

export function SecondaryButton({
  isLoading = false,
  loadingLabel = "Working…",
  disabled,
  children,
  className = "",
  compact = false,
  type = "button",
  ...props
}: SecondaryButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`${compact ? SECONDARY_BUTTON_COMPACT_CLASSES : SECONDARY_BUTTON_CLASSES} ${className}`}
      {...props}
    >
      {isLoading && <Spinner />}
      <span>{isLoading ? loadingLabel : children}</span>
    </button>
  );
}
