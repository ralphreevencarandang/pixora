"use client";

import type { CanvasFormat } from "@/lib/frame-templates/types";

type CanvasFormatToggleProps = {
  value: CanvasFormat;
  onChange: (format: CanvasFormat) => void;
};

const FORMAT_OPTIONS: { value: CanvasFormat; label: string; hint: string }[] = [
  { value: "strip", label: "4-cut strip", hint: "Classic tall booth strip" },
  { value: "story", label: "Story 9:16", hint: "Ready for Instagram Stories" },
];

export function CanvasFormatToggle({ value, onChange }: CanvasFormatToggleProps) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-semibold">Canvas size</p>
      <div role="group" aria-label="Canvas format" className="grid grid-cols-2 gap-2">
        {FORMAT_OPTIONS.map((option) => {
          const isSelected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onChange(option.value)}
              className={`flex min-h-11 flex-col items-start justify-center rounded-[2px] border px-3 py-2 text-left transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                isSelected
                  ? "border-ink bg-mint text-ink"
                  : "border-line bg-paper text-muted hover:border-ink hover:bg-paper-warm hover:text-ink"
              }`}
            >
              <span className="flex items-center gap-1.5 text-sm font-semibold">
                {isSelected && (
                  <svg viewBox="0 0 12 12" aria-hidden="true" className="size-3 shrink-0">
                    <path
                      d="M2 6.5 L4.7 9 L10 3"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
                {option.label}
              </span>
              <span className="text-xs font-normal text-muted">{option.hint}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
