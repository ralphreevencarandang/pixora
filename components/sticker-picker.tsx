"use client";

import { useState } from "react";
import { GhostButton } from "@/components/ghost-button";
import { ThemeTabs } from "@/components/theme-tabs";
import { PALETTE } from "@/lib/palette";
import { STICKER_OPTIONS } from "@/lib/sticker-sets";
import {
  MAX_STICKERS,
  STICKER_THEMES,
  STICKER_THEME_LABELS,
  type StickerId,
  type StickerOption,
  type StickerTheme,
} from "@/lib/stickers";

type StickerPickerProps = {
  stickersCount: number;
  selectedStickerName: string | null;
  selectedStickerScale: number | null;
  selectedStickerRotation: number | null;
  onAdd: (stickerId: StickerId) => void;
  onUndo: () => void;
  onRemoveSelected: () => void;
  onClearAll: () => void;
  onChangeSelectedScale: (scale: number) => void;
  onChangeSelectedRotation: (rotation: number) => void;
};

function clampRotation(rotation: number) {
  return Math.max(-180, Math.min(180, rotation));
}

function StickerPreview({ sticker }: { sticker: StickerOption }) {
  const outerParts = sticker.parts.filter((part) => !part.detail);

  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="size-16 shrink-0 overflow-visible">
      {outerParts.map((part, index) => (
        <path
          key={`halo-${index}`}
          d={part.d}
          fill={part.fill && part.fill !== "none" ? PALETTE.paper : "none"}
          stroke={PALETTE.paper}
          strokeWidth={(part.strokeWidth ?? 4) + 14}
          strokeLinecap={part.lineCap ?? "round"}
          strokeLinejoin={part.lineJoin ?? "round"}
        />
      ))}
      {sticker.parts.map((part, index) => (
        <path
          key={index}
          d={part.d}
          fill={part.fill ?? "none"}
          stroke={part.stroke ?? "none"}
          strokeWidth={part.strokeWidth ?? 0}
          strokeDasharray={part.dash?.join(" ")}
          strokeLinecap={part.lineCap ?? "round"}
          strokeLinejoin={part.lineJoin ?? "round"}
        />
      ))}
    </svg>
  );
}

export function StickerPicker({
  stickersCount,
  selectedStickerName,
  selectedStickerScale,
  selectedStickerRotation,
  onAdd,
  onUndo,
  onRemoveSelected,
  onClearAll,
  onChangeSelectedScale,
  onChangeSelectedRotation,
}: StickerPickerProps) {
  const [activeTheme, setActiveTheme] = useState<StickerTheme>("retro");
  const isFull = stickersCount >= MAX_STICKERS;
  const stickers = STICKER_OPTIONS.filter((sticker) => sticker.theme === activeTheme);
  const hasSelection =
    selectedStickerName !== null &&
    selectedStickerScale !== null &&
    selectedStickerRotation !== null;

  const helperText = isFull
    ? "Your strip is full. Undo or remove a sticker to add another."
    : selectedStickerName
      ? `${selectedStickerName} selected — drag it, use the corner handles or pinch to resize, or use the top handle to rotate. ${stickersCount} of ${MAX_STICKERS} placed.`
      : `Pick a sticker to add it, then drag it on the strip. ${stickersCount} of ${MAX_STICKERS} placed.`;

  return (
    <div className="flex flex-col gap-4">
      <ThemeTabs
        themes={STICKER_THEMES}
        labels={STICKER_THEME_LABELS}
        selectedTheme={activeTheme}
        onSelect={setActiveTheme}
        label="Sticker collections"
      />
      <div className="rounded-[2px] border border-line bg-cream p-4">
        <ul className="grid grid-cols-3 gap-2">
          {stickers.map((sticker, index) => (
            <li key={sticker.id}>
              <button
                type="button"
                aria-label={`Add ${sticker.name} sticker`}
                disabled={isFull}
                onClick={() => onAdd(sticker.id)}
                className="flex min-h-11 w-full flex-col items-center gap-1.5 rounded-[2px] px-2 py-2 text-xs font-semibold transition-colors duration-150 hover:bg-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span style={{ transform: `rotate(${[-3, 2, -2][index % 3]}deg)` }}>
                  <StickerPreview sticker={sticker} />
                </span>
                <span>{sticker.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {hasSelection && (
        <div className="flex flex-col gap-3 rounded-[2px] border border-line bg-mint p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-semibold">{selectedStickerName} controls</p>
            <p className="font-mono text-xs text-muted">
              {Math.round(selectedStickerScale * 100)}% / {Math.round(selectedStickerRotation)}°
            </p>
          </div>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Size
            <input
              type="range"
              min={60}
              max={180}
              step={5}
              value={Math.round(selectedStickerScale * 100)}
              onChange={(event) => onChangeSelectedScale(Number(event.target.value) / 100)}
              aria-label="Sticker size"
              className="h-11 w-full accent-booth-green"
            />
          </label>
          <div className="flex flex-wrap items-end gap-2">
            <label className="flex min-w-40 flex-1 flex-col gap-1 text-sm font-medium">
              Rotate
              <input
                type="range"
                min={-180}
                max={180}
                step={5}
                value={Math.round(selectedStickerRotation)}
                onChange={(event) => onChangeSelectedRotation(Number(event.target.value))}
                aria-label="Sticker rotation in degrees"
                className="h-11 w-full accent-booth-green"
              />
            </label>
            <div className="flex items-center gap-1">
              <GhostButton
                onClick={() => onChangeSelectedRotation(clampRotation(selectedStickerRotation - 15))}
                aria-label="Rotate sticker 15 degrees left"
              >
                -15°
              </GhostButton>
              <GhostButton
                onClick={() => onChangeSelectedRotation(clampRotation(selectedStickerRotation + 15))}
                aria-label="Rotate sticker 15 degrees right"
              >
                +15°
              </GhostButton>
            </div>
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="max-w-xs text-sm text-muted" aria-live="polite">
          {helperText}
        </p>
        <div className="flex flex-wrap items-center gap-1">
          <GhostButton onClick={onUndo} disabled={stickersCount === 0}>
            Undo last
          </GhostButton>
          <GhostButton onClick={onRemoveSelected} disabled={selectedStickerName === null}>
            Remove selected
          </GhostButton>
          <GhostButton onClick={onClearAll} disabled={stickersCount === 0}>
            Clear all
          </GhostButton>
        </div>
      </div>
    </div>
  );
}
