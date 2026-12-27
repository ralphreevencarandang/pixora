import type { CSSProperties, RefObject } from "react";
import { Countdown } from "@/components/countdown";

type CameraViewProps = {
  videoRef: RefObject<HTMLVideoElement | null>;
  countdownValue: number | null;
  isFlashing: boolean;
  isMirrored: boolean;
  shotNumber: number;
  totalShots: number;
  aspectRatio: number;
  onPreviewReady: () => void;
};

export function CameraView({
  videoRef,
  countdownValue,
  isFlashing,
  isMirrored,
  shotNumber,
  totalShots,
  aspectRatio,
  onPreviewReady,
}: CameraViewProps) {
  const safeAspect =
    Number.isFinite(aspectRatio) && aspectRatio > 0 ? aspectRatio : 4 / 3;

  return (
    <div
      className="camera-frame relative mx-auto w-full overflow-hidden border-2 border-ink bg-ink shadow-[4px_4px_0_var(--cream)]"
      style={
        {
          aspectRatio: `${safeAspect}`,
          "--camera-aspect": `${safeAspect}`,
        } as CSSProperties
      }
    >
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        aria-label="Live camera preview"
        onLoadedMetadata={onPreviewReady}
        className={`block h-full w-full object-cover ${
          isMirrored ? "scale-x-[-1]" : ""
        }`}
      />
      <p className="absolute left-3 top-3 border border-ink bg-booth-green px-2 py-1 font-mono text-xs uppercase tracking-widest text-booth-green-ink">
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
