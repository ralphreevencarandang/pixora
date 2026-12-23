import type { ButtonHTMLAttributes } from "react";

export const GHOST_BUTTON_CLASSES =
  "inline-flex h-11 items-center justify-center gap-2 rounded-[2px] px-2 text-sm font-semibold text-ink underline-offset-4 transition-colors duration-150 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-50";

type GhostButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

export function GhostButton({
  children,
  className = "",
  type = "button",
  ...props
}: GhostButtonProps) {
  return (
    <button type={type} className={`${GHOST_BUTTON_CLASSES} ${className}`} {...props}>
      {children}
    </button>
  );
}
