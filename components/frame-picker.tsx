"use client";

import { useState } from "react";
import { FramePreview } from "@/components/frame-preview";
import { ThemeTabs } from "@/components/theme-tabs";
import { FRAME_OPTIONS, getFrame, type FrameId } from "@/lib/frames";
import { THEME_LABELS, THEMES, type Theme } from "@/lib/themes";

type FramePickerProps = {
  selectedFrameId: FrameId;
  onSelect: (frameId: FrameId) => void;
};

export function FramePicker({ selectedFrameId, onSelect }: FramePickerProps) {
  const [activeTheme, setActiveTheme] = useState<Theme>(
    () => getFrame(selectedFrameId).theme,
  );
  const frames = FRAME_OPTIONS.filter((frame) => frame.theme === activeTheme);

  return (
    <div className="flex flex-col gap-4">
      <ThemeTabs
        themes={THEMES}
        labels={THEME_LABELS}
        selectedTheme={activeTheme}
        onSelect={setActiveTheme}
        label="Frame collections"
      />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {frames.map((frame) => {
          const isSelected = frame.id === selectedFrameId;
          return (
            <li key={frame.id}>
              <button
                type="button"
                aria-label={`${frame.name} frame`}
                aria-pressed={isSelected}
                onClick={() => onSelect(frame.id)}
                className={`flex h-full w-full flex-col items-center gap-2 rounded-[2px] border p-3 text-center transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                  isSelected
                    ? "border-ink bg-mint"
                    : "border-muted bg-paper hover:border-ink hover:bg-paper-warm"
                }`}
              >
                <FramePreview frameId={frame.id} className="size-24" />
                <span className="text-sm font-semibold leading-tight">{frame.name}</span>
                <span className="min-h-4 text-xs font-semibold text-ink">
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
            </li>
          );
        })}
      </ul>
    </div>
  );
}
