import Link from "next/link";
import { GHOST_BUTTON_CLASSES } from "@/components/ghost-button";
import { PrimaryButton } from "@/components/primary-button";

type CameraBlockedNoticeProps = {
  onRetry: () => void;
  isRetrying?: boolean;
};

export function CameraBlockedNotice({ onRetry, isRetrying = false }: CameraBlockedNoticeProps) {
  return (
    <div className="flex flex-col items-start gap-4 border border-line border-l-4 border-l-accent bg-paper-warm p-4 sm:p-6">
      <p className="font-display text-2xl font-black tracking-tight">Camera access is off.</p>
      <p role="alert" className="text-muted">
        We need your camera to run the booth. Allow camera access in your browser, then tap Try
        again.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <PrimaryButton onClick={onRetry} isLoading={isRetrying} loadingLabel="Trying again…">
          Try again
        </PrimaryButton>
        <Link href="/" className={GHOST_BUTTON_CLASSES}>
          Back to home
        </Link>
      </div>
    </div>
  );
}
