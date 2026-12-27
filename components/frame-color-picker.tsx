"use client";

import { GhostButton } from "@/components/ghost-button";
import {
  BACKGROUND_COLOR_PRESETS,
  BORDER_COLOR_PRESETS,
  getContrastTextColor,
  type ColorPreset,
} from "@/lib/frame-colors";

type ColorRowProps = {
  label: string;
  value: string | null;
  frameDefault: string;
  presets: ColorPreset[];
  onChange: (value: string | null) => void;
};

function CheckIcon({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" className="size-3" style={{ color }}>
      <path
        d="M2 6.5 L4.7 9 L10 3"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ColorRow({ label, value, frameDefault, presets, onChange }: ColorRowProps) {
  const inputValue = value ?? frameDefault;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-semibold">{label}</p>
        <p className="font-mono text-xs uppercase text-muted">
          {value ?? "Frame default"}
        </p>
      </div>
      <ul className="calm-scroll -mx-1 flex snap-x snap-proximity gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:grid sm:snap-none sm:grid-cols-6 sm:overflow-visible sm:px-0 sm:pb-0">
        {presets.map((preset) => {
          const isSelected = value === preset.value;
          return (
            <li key={preset.name} className="shrink-0 snap-start sm:shrink">
              <button
                type="button"
                aria-label={`${preset.name} ${label.toLowerCase()}`}
                aria-pressed={isSelected}
                onClick={() => onChange(preset.value)}
                className={`flex min-h-11 w-20 flex-col items-center gap-1 rounded-[2px] border p-2 text-xs font-semibold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:w-full ${
                  isSelected
                    ? "border-ink bg-mint"
                    : "border-muted bg-paper hover:border-ink hover:bg-paper-warm"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="flex size-6 items-center justify-center rounded-[2px] border border-line"
                  style={{ backgroundColor: preset.value }}
                >
                  {isSelected && <CheckIcon color={getContrastTextColor(preset.value)} />}
                </span>
                <span>{preset.name}</span>
                <span className="min-h-3 text-xs leading-none text-ink">
                  {isSelected ? "Selected" : "\u00A0"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <label className="flex h-11 items-center justify-between gap-2 rounded-[2px] border border-ink bg-paper px-3 text-sm font-semibold focus-within:bg-paper-warm">
        <span>Custom {label.toLowerCase()}</span>
        <span className="flex items-center gap-2">
          <span className="font-mono text-xs font-normal uppercase text-muted">{inputValue}</span>
          <input
            type="color"
            value={inputValue}
            onChange={(event) => onChange(event.target.value.toUpperCase())}
            aria-label={`Custom ${label.toLowerCase()} color`}
            className="h-11 w-11 shrink-0 cursor-pointer rounded-[2px] border border-line bg-transparent p-0"
          />
        </span>
      </label>
    </div>
  );
}

type FrameColorPickerProps = {
  backgroundColor: string | null;
  borderColor: string | null;
  frameBackgroundColor: string;
  frameBorderColor: string;
  isRecolorable?: boolean;
  onChangeBackground: (color: string | null) => void;
  onChangeBorder: (color: string | null) => void;
  onReset: () => void;
};

export function FrameColorPicker({
  backgroundColor,
  borderColor,
  frameBackgroundColor,
  frameBorderColor,
  isRecolorable = true,
  onChangeBackground,
  onChangeBorder,
  onReset,
}: FrameColorPickerProps) {
  const hasCustomColor = backgroundColor !== null || borderColor !== null;

  if (!isRecolorable) {
    return (
      <div className="flex flex-col gap-3">
        <p className="border-l-4 border-booth-green bg-mint px-3 py-2 text-sm text-ink">
          This frame has fixed artwork, so its colors stay as designed. Pick a frame marked
          Recolorable to change the background and border colors.
        </p>
        {hasCustomColor && (
          <div>
            <GhostButton onClick={onReset}>Reset colors</GhostButton>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <ColorRow
        label="Background"
        value={backgroundColor}
        frameDefault={frameBackgroundColor}
        presets={BACKGROUND_COLOR_PRESETS}
        onChange={onChangeBackground}
      />
      <ColorRow
        label="Border"
        value={borderColor}
        frameDefault={frameBorderColor}
        presets={BORDER_COLOR_PRESETS}
        onChange={onChangeBorder}
      />
      <div>
        <GhostButton onClick={onReset} disabled={!hasCustomColor}>
          Reset colors
        </GhostButton>
      </div>
    </div>
  );
}
