import { PrimaryButton } from "@/components/primary-button";

type ErrorNoticeProps = {
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  isRetrying?: boolean;
};

export function ErrorNotice({
  message,
  onRetry,
  retryLabel = "Try again",
  isRetrying = false,
}: ErrorNoticeProps) {
  return (
    <div className="flex flex-col items-start gap-4 border border-line border-l-4 border-l-accent bg-paper-warm p-4 sm:p-6">
      <p role="alert" className="text-ink">
        {message}
      </p>
      {onRetry && (
        <PrimaryButton onClick={onRetry} isLoading={isRetrying} loadingLabel="Trying again…">
          {retryLabel}
        </PrimaryButton>
      )}
    </div>
  );
}
