import type { ReactNode } from "react";

type EmptyStateProps = {
  title: string;
  message: string;
  action?: ReactNode;
};

export function EmptyState({ title, message, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-start gap-4 border border-line border-l-4 border-l-booth-green bg-paper-warm p-4 sm:p-6">
      <p className="font-display text-2xl font-black tracking-tight">{title}</p>
      <p className="text-muted">{message}</p>
      {action}
    </div>
  );
}
