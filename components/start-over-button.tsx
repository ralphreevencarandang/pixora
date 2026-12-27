"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ConfirmModal } from "@/components/confirm-modal";
import { SecondaryButton } from "@/components/secondary-button";
import { clearSessionShots } from "@/lib/photo-session";

type StartOverButtonProps = {
  hasEdits?: boolean;
  compact?: boolean;
  className?: string;
};

export function StartOverButton({
  hasEdits = false,
  compact = false,
  className = "",
}: StartOverButtonProps) {
  const router = useRouter();
  const isResettingRef = useRef(false);
  const [isResetting, setIsResetting] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  function resetBooth() {
    if (isResettingRef.current) return;
    isResettingRef.current = true;
    setIsResetting(true);
    setIsConfirmOpen(false);
    clearSessionShots();
    router.push("/booth");
  }

  function handleStartOver() {
    if (hasEdits) {
      setIsConfirmOpen(true);
      return;
    }
    resetBooth();
  }

  return (
    <>
      <SecondaryButton
        onClick={handleStartOver}
        isLoading={isResetting}
        loadingLabel={compact ? "Starting…" : "Starting over…"}
        compact={compact}
        className={className}
      >
        Start Over
      </SecondaryButton>
      {isConfirmOpen && (
        <ConfirmModal
          title="Start over?"
          description="This clears your strip and all the edits you made, then takes you back to the layout picker."
          cancelLabel="Keep editing"
          confirmLabel="Start over"
          onCancel={() => setIsConfirmOpen(false)}
          onConfirm={resetBooth}
        />
      )}
    </>
  );
}
