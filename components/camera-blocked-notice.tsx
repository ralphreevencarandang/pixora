import Link from "next/link";
import { PrimaryButton } from "@/components/primary-button";

type CameraBlockedNoticeProps = {
  onRetry: () => void;
  isRetrying?: boolean;
};

export function CameraBlockedNotice({ onRetry, isRetrying = false }: CameraBlockedNoticeProps) {
  return (
    <div className="flex flex-col items-start gap-4 border border-line bg-paper-warm p-6">
      <p className="text-lg font-semibold">Camera access is off.</p>
      <p role="alert" className="text-muted">
        We need your camera to run the booth. Allow camera access in your browser, then tap Try
        again.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <PrimaryButton onClick={onRetry} isLoading={isRetrying} loadingLabel="Trying again…">
          Try again
        </PrimaryButton>
        <Link
          href="/"
          className="inline-flex h-11 items-center px-2 text-sm font-semibold underline underline-offset-4 hover:text-muted"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
