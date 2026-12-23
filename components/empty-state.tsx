import type { ReactNode } from "react";

type EmptyStateProps = {
  title: string;
  message: string;
  action?: ReactNode;
};

export function EmptyState({ title, message, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-start gap-4 border border-line bg-paper-warm p-6">
      <p className="text-lg font-semibold">{title}</p>
      <p className="text-muted">{message}</p>
      {action}
    </div>
  );
}
