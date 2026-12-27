"use client";

import Link from "next/link";
import { GHOST_BUTTON_CLASSES } from "@/components/ghost-button";
import { LayoutThumbnail } from "@/components/layout-thumbnail";
import { PrimaryButton } from "@/components/primary-button";
import { getLayout, LAYOUT_ORDER, type LayoutId } from "@/lib/layouts";

type LayoutPickerProps = {
  selectedLayoutId: LayoutId;
  onSelect: (layoutId: LayoutId) => void;
  onContinue: () => void;
  savedLayoutNotice?: string | null;
};

export function LayoutPicker({
  selectedLayoutId,
  onSelect,
  onContinue,
  savedLayoutNotice = null,
}: LayoutPickerProps) {
  const selectedLayout = getLayout(selectedLayoutId);

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <p className="font-mono text-xs uppercase tracking-widest text-booth-green">
          1 · Choose a layout
        </p>
        <h2 className="text-2xl font-black tracking-tight">Pick your layout.</h2>
        <p className="text-sm text-muted">
          Your camera stays off until you tap Start camera.
        </p>
      </div>

      <div role="group" aria-label="Photo layouts" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {LAYOUT_ORDER.map((layoutId) => {
          const layout = getLayout(layoutId);
          const isSelected = layout.id === selectedLayoutId;
          return (
            <button
              key={layout.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(layout.id)}
              className={`flex h-full w-full flex-col items-start gap-2 rounded-[2px] border p-3 text-left transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                isSelected
                  ? "border-ink bg-mint"
                  : "border-muted bg-paper hover:border-ink hover:bg-paper-warm"
              }`}
            >
              <span className="flex h-28 w-full items-center justify-center rounded-[2px] border border-line bg-paper p-2 sm:h-36">
                <LayoutThumbnail layout={layout} className="block h-full w-full" />
              </span>
              <span className="text-sm font-semibold leading-tight">{layout.name}</span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
                {layout.shotLabel}
              </span>
              <span className="text-xs leading-snug text-muted">{layout.description}</span>
              <span className="mt-auto min-h-4 text-xs font-semibold text-ink">
                {isSelected ? (
                  <span className="inline-flex items-center gap-1">
                    <svg viewBox="0 0 12 12" aria-hidden="true" className="size-3">
                      <path
                        d="M2 6.5 L4.7 9 L10 3"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    Selected
                  </span>
                ) : (
                  "\u00A0"
                )}
              </span>
            </button>
          );
        })}
      </div>

      {savedLayoutNotice && (
        <p role="status" className="border-l-4 border-booth-green bg-mint px-3 py-2 text-sm text-ink">
          {savedLayoutNotice}
        </p>
      )}

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-3 border-t border-ink bg-paper px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:static sm:mx-0 sm:border-line sm:px-0 sm:pb-0 sm:pt-4">
        <PrimaryButton onClick={onContinue}>Start camera</PrimaryButton>
        <Link href="/" className={GHOST_BUTTON_CLASSES}>
          Back to home
        </Link>
        <p className="w-full text-xs text-muted sm:w-auto sm:text-sm">
          Selected: <span className="font-semibold text-ink">{selectedLayout.name}</span> ·{" "}
          {selectedLayout.shotLabel}
        </p>
      </div>
    </section>
  );
}
