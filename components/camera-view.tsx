import type { RefObject } from "react";
import { Countdown } from "@/components/countdown";

type CameraViewProps = {
  videoRef: RefObject<HTMLVideoElement | null>;
  countdownValue: number | null;
  isFlashing: boolean;
  isMirrored: boolean;
  shotNumber: number;
  totalShots: number;
  onPreviewReady: () => void;
};

export function CameraView({
  videoRef,
  countdownValue,
  isFlashing,
  isMirrored,
  shotNumber,
  totalShots,
  onPreviewReady,
}: CameraViewProps) {
  return (
    <div className="relative overflow-hidden border border-line bg-ink">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        aria-label="Live camera preview"
        onLoadedMetadata={onPreviewReady}
        className={`block max-h-[68vh] w-full object-contain ${
          isMirrored ? "scale-x-[-1]" : ""
        }`}
      />
      <p className="absolute left-3 top-3 bg-ink px-2 py-1 font-mono text-xs uppercase tracking-widest text-paper">
        Shot {shotNumber} / {totalShots}
      </p>
      <Countdown value={countdownValue} />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-paper transition-opacity duration-100 motion-reduce:transition-none ${
          isFlashing ? "opacity-90" : "opacity-0"
        }`}
      />
    </div>
  );
}
