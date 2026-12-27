"use client";

import { useState } from "react";
import { GhostButton } from "@/components/ghost-button";
import { SecondaryButton } from "@/components/secondary-button";
import { getContrastTextColor } from "@/lib/frame-colors";
import {
  MAX_TEXT_LENGTH,
  MAX_TEXT_OVERLAYS,
  TEXT_COLOR_PRESETS,
  TEXT_FONTS,
  sanitizeText,
  type PlacedTextOverlay,
  type TextFontId,
} from "@/lib/text-overlays";

type TextPickerProps = {
  textOverlaysCount: number;
  selectedText: PlacedTextOverlay | null;
  onAddText: (text: string) => void;
  onChangeText: (text: string) => void;
  onChangeFont: (fontId: TextFontId) => void;
  onChangeColor: (color: string) => void;
  onRemoveSelected: () => void;
  onClearAll: () => void;
};

const FONT_PREVIEW_CLASS: Record<TextFontId, string> = {
  poster: "font-display font-black",
  clean: "font-sans font-semibold",
  mono: "font-mono font-semibold",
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

function isSelectedColor(color: string, preset: string) {
  return color.toUpperCase() === preset.toUpperCase();
}

export function TextPicker({
  textOverlaysCount,
  selectedText,
  onAddText,
  onChangeText,
  onChangeFont,
  onChangeColor,
  onRemoveSelected,
  onClearAll,
}: TextPickerProps) {
  const [draft, setDraft] = useState("");
  const isFull = textOverlaysCount >= MAX_TEXT_OVERLAYS;
  const trimmedDraft = draft.trim();
  const canAdd = trimmedDraft.length > 0 && !isFull;

  function handleAdd() {
    if (!canAdd) return;
    onAddText(trimmedDraft);
    setDraft("");
  }

  return (
    <div className="flex flex-col gap-4">
      <form
        className="flex flex-col gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          handleAdd();
        }}
      >
        <label className="flex flex-col gap-1 text-sm font-medium">
          <span className="flex items-baseline justify-between gap-2">
            <span>New text</span>
            <span className="font-mono text-xs font-normal text-muted">
              {draft.length} / {MAX_TEXT_LENGTH}
            </span>
          </span>
          <input
            type="text"
            value={draft}
            maxLength={MAX_TEXT_LENGTH}
            disabled={isFull}
            placeholder="e.g. Best friends forever"
            onChange={(event) => setDraft(sanitizeText(event.target.value))}
            className="h-11 w-full rounded-[2px] border border-ink bg-paper px-3 text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:bg-paper-warm disabled:opacity-50"
          />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <SecondaryButton type="submit" disabled={!canAdd}>
            Add text
          </SecondaryButton>
          <p className="text-sm text-muted" aria-live="polite">
            {isFull
              ? `You have ${MAX_TEXT_OVERLAYS} text layers — delete one to add another.`
              : `${textOverlaysCount} of ${MAX_TEXT_OVERLAYS} placed.`}
          </p>
        </div>
      </form>

      {selectedText && (
        <div className="flex flex-col gap-4 rounded-[2px] border border-line bg-mint p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-semibold">Selected text</p>
            <p className="font-mono text-xs text-muted">
              {selectedText.text.length} / {MAX_TEXT_LENGTH}
            </p>
          </div>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Edit text
            <input
              type="text"
              value={selectedText.text}
              maxLength={MAX_TEXT_LENGTH}
              onChange={(event) => onChangeText(sanitizeText(event.target.value))}
              className="h-11 w-full rounded-[2px] border border-ink bg-paper px-3 text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            />
          </label>

          <div className="flex flex-col gap-2">
            <p className="text-sm font-semibold">Font</p>
            <ul className="grid grid-cols-3 gap-2">
              {TEXT_FONTS.map((font) => {
                const isSelected = selectedText.fontId === font.id;
                return (
                  <li key={font.id}>
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => onChangeFont(font.id)}
                      className={`flex min-h-11 w-full flex-col items-center gap-0.5 rounded-[2px] border bg-paper px-2 py-2 text-xs font-semibold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                        isSelected ? "border-ink" : "border-muted hover:border-ink"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`text-xl leading-6 ${FONT_PREVIEW_CLASS[font.id]}`}
                      >
                        Aa
                      </span>
                      <span>{font.name}</span>
                      <span className="min-h-3 text-xs leading-none">
                        {isSelected ? "Selected" : "\u00A0"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-sm font-semibold">Color</p>
              <p className="font-mono text-xs uppercase text-muted">{selectedText.color}</p>
            </div>
            <ul className="calm-scroll -mx-1 flex snap-x snap-proximity gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:grid sm:snap-none sm:grid-cols-6 sm:overflow-visible sm:px-0 sm:pb-0">
              {TEXT_COLOR_PRESETS.map((preset) => {
                const isSelected = isSelectedColor(selectedText.color, preset.value);
                return (
                  <li key={preset.name} className="shrink-0 snap-start sm:shrink">
                    <button
                      type="button"
                      aria-label={`${preset.name} text color`}
                      aria-pressed={isSelected}
                      onClick={() => onChangeColor(preset.value)}
                      className={`flex min-h-11 w-20 flex-col items-center gap-1 rounded-[2px] border bg-paper p-2 text-xs font-semibold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:w-full ${
                        isSelected ? "border-ink" : "border-muted hover:border-ink"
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
                      <span className="min-h-3 text-xs leading-none">
                        {isSelected ? "Selected" : "\u00A0"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <label className="flex h-11 items-center justify-between gap-2 rounded-[2px] border border-ink bg-paper px-3 text-sm font-semibold">
              <span>Custom text color</span>
              <span className="flex items-center gap-2">
                <span className="font-mono text-xs font-normal uppercase text-muted">
                  {selectedText.color}
                </span>
                <input
                  type="color"
                  value={selectedText.color}
                  onChange={(event) => onChangeColor(event.target.value.toUpperCase())}
                  aria-label="Custom text color"
                  className="h-11 w-11 shrink-0 cursor-pointer rounded-[2px] border border-line bg-transparent p-0"
                />
              </span>
            </label>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="max-w-xs text-sm text-muted">
          {selectedText
            ? "Drag the text to move it. Drag a corner to resize, the top handle to rotate, or pinch with two fingers. Delete removes it."
            : "Add text, then drag it anywhere on the strip."}
        </p>
        <div className="flex flex-wrap items-center gap-1">
          <GhostButton onClick={onRemoveSelected} disabled={selectedText === null}>
            Delete text
          </GhostButton>
          <GhostButton onClick={onClearAll} disabled={textOverlaysCount === 0}>
            Clear all
          </GhostButton>
        </div>
      </div>
    </div>
  );
}
