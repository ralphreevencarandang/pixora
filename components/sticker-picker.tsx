"use client";

import { useState } from "react";
import { GhostButton } from "@/components/ghost-button";
import { ThemeTabs } from "@/components/theme-tabs";
import { PALETTE } from "@/lib/palette";
import { STICKER_OPTIONS } from "@/lib/sticker-sets";
import { MAX_STICKERS, type StickerId, type StickerOption } from "@/lib/stickers";
import type { Theme } from "@/lib/themes";

type StickerPickerProps = {
  stickersCount: number;
  selectedStickerName: string | null;
  onAdd: (stickerId: StickerId) => void;
  onUndo: () => void;
  onRemoveSelected: () => void;
};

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
  onAdd,
  onUndo,
  onRemoveSelected,
}: StickerPickerProps) {
  const [activeTheme, setActiveTheme] = useState<Theme>("retro");
  const isFull = stickersCount >= MAX_STICKERS;
  const stickers = STICKER_OPTIONS.filter((sticker) => sticker.theme === activeTheme);

  const helperText = isFull
    ? "Your strip is full. Undo or remove a sticker to add another."
    : selectedStickerName
      ? `${selectedStickerName} selected — drag it on the strip or remove it below. ${stickersCount} of ${MAX_STICKERS} placed.`
      : `Pick a sticker to add it, then drag it on the strip. ${stickersCount} of ${MAX_STICKERS} placed.`;

  return (
    <div className="flex flex-col gap-4">
      <ThemeTabs selectedTheme={activeTheme} onSelect={setActiveTheme} label="Sticker collections" />
      <div className="rounded-[2px] border border-line bg-paper-warm p-4">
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
        </div>
      </div>
    </div>
  );
}
