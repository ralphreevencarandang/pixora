"use client";

import { useEffect, type AnimationEvent, type CSSProperties, type ReactNode, type Ref } from "react";

const PRINT_FALLBACK_MS = 3000;

type StripPrintSlotProps = {
  isPrinting: boolean;
  isExpanded?: boolean;
  onPrintingEnd: () => void;
  rootRef?: Ref<HTMLDivElement>;
  style?: CSSProperties;
  children: ReactNode;
};

export function StripPrintSlot({
  isPrinting,
  isExpanded = false,
  onPrintingEnd,
  rootRef,
  style,
  children,
}: StripPrintSlotProps) {
  useEffect(() => {
    if (!isPrinting) return;
    const fallbackTimer = window.setTimeout(onPrintingEnd, PRINT_FALLBACK_MS);
    return () => window.clearTimeout(fallbackTimer);
  }, [isPrinting, onPrintingEnd]);

  function handleAnimationEnd(event: AnimationEvent<HTMLDivElement>) {
    if (event.animationName === "strip-print") {
      onPrintingEnd();
    }
  }

  return (
    <div
      ref={rootRef}
      style={style}
      className={`mx-auto w-full md:mx-0 ${
        isPrinting
          ? "max-w-[300px]"
          : isExpanded
            ? "editor-preview-slot-expanded"
            : "editor-preview-slot"
      }`}
    >
      <div
        className={`items-center justify-between bg-ink px-3 text-paper ${
          isPrinting ? "flex h-11" : "hidden h-11 md:flex"
        }`}
      >
        <span className="font-mono text-xs uppercase tracking-widest">Print</span>
        {isPrinting && (
          <button
            type="button"
            onClick={onPrintingEnd}
            className="strip-print-skip inline-flex h-11 items-center rounded-[2px] px-2 text-sm font-semibold text-paper underline-offset-4 transition-colors duration-150 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-paper"
          >
            Skip animation
          </button>
        )}
      </div>
      <div className="relative">
        {isPrinting && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-2 bg-ink"
          />
        )}
        <div
          className={`strip-print-window -mx-2 -mb-2 px-2 pb-2 ${
            isPrinting ? "overflow-hidden" : "overflow-visible"
          }`}
        >
          <div
            onAnimationEnd={handleAnimationEnd}
            className={`border border-ink bg-paper-warm p-1.5 shadow-[3px_3px_0_var(--cream)] md:p-3 md:shadow-[4px_4px_0_var(--cream)] ${
              isPrinting ? "strip-print-paper--printing" : ""
            }`}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
