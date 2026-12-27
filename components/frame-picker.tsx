"use client";

import { useEffect, useState } from "react";
import { FramePreview } from "@/components/frame-preview";
import { loadDropInTemplates } from "@/lib/frame-templates/drop-in";
import { FRAME_CATEGORY_LABELS, type FrameCategory } from "@/lib/frame-templates/types";
import {
  FRAME_COLLECTION_ORDER,
  getAllFrames,
  getFrame,
  registerFrameTemplates,
  type FrameCollection,
  type FrameId,
  type FrameOption,
} from "@/lib/frames";
import type { LayoutId } from "@/lib/layouts";
import { THEME_LABELS, type Theme } from "@/lib/themes";

type FramePickerProps = {
  selectedFrameId: FrameId;
  layoutId: LayoutId;
  onSelect: (frameId: FrameId) => void;
};

function getCollectionLabel(collection: FrameCollection) {
  if (collection in THEME_LABELS) return THEME_LABELS[collection as Theme];
  return FRAME_CATEGORY_LABELS[collection as FrameCategory] ?? collection;
}

function CollectionIcon({ collection }: { collection: FrameCollection }) {
  if (collection === "love" || collection === "coquette") {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 shrink-0">
        <path
          d="M8 13.2 C3.6 10 2.2 8 2.2 5.8 C2.2 4 3.5 2.8 5.1 2.8 C6.2 2.8 7.2 3.4 8 4.5 C8.8 3.4 9.8 2.8 10.9 2.8 C12.5 2.8 13.8 4 13.8 5.8 C13.8 8 12.4 10 8 13.2 Z"
          fill="currentColor"
        />
      </svg>
    );
  }
  if (collection === "spooky") {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 shrink-0">
        <path
          d="M4 13 V7 C4 4 6 2.5 8 2.5 C10 2.5 12 4 12 7 V13 L10.4 11.8 L8.8 13 L7.2 11.8 L5.6 13 Z"
          fill="currentColor"
        />
        <circle cx="6.6" cy="7" r="0.9" fill="var(--paper)" />
        <circle cx="9.4" cy="7" r="0.9" fill="var(--paper)" />
      </svg>
    );
  }
  if (collection === "merry" || collection === "christmas") {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 shrink-0">
        <path
          d="M8 1.5 L11.8 7 H9.8 L13 12 H9.4 V14.5 H6.6 V12 H3 L6.2 7 H4.2 Z"
          fill="currentColor"
        />
      </svg>
    );
  }
  if (collection === "arcade") {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 shrink-0">
        <path
          d="M2.5 4 H7 V8.5 H2.5 Z M9 4 H13.5 V8.5 H9 Z M2.5 10 H7 V14 H2.5 Z M9 10 H13.5 V14 H9 Z"
          fill="currentColor"
        />
      </svg>
    );
  }
  if (collection === "newspaper") {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 shrink-0">
        <path
          d="M2 3 H14 V13 H2 Z M4 5 H12 M4 7.5 H8 M4 10 H6.5 M8.5 7.5 H12 V11 H8.5 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (collection === "patterns") {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 shrink-0">
        <path
          d="M2.5 2.5 H7.5 V7.5 H2.5 Z M8.5 2.5 H13.5 V7.5 H8.5 Z M2.5 8.5 H7.5 V13.5 H2.5 Z M8.5 8.5 H13.5 V13.5 H8.5 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <path d="M2.5 2.5 H7.5 V7.5 H2.5 Z M8.5 8.5 H13.5 V13.5 H8.5 Z" fill="currentColor" />
      </svg>
    );
  }
  if (collection === "scrapbook") {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 shrink-0">
        <path
          d="M3 2.5 H13 V13.5 H3 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path d="M5 4.5 H11 V6 H5 Z" fill="currentColor" />
        <path d="M5 8 H11 M5 10.5 H9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (collection === "retro") {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 shrink-0">
        <path
          d="M2 4.5 H11 V11.5 H2 Z M11 6.5 L14 5 V11 L11 9.5 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (collection === "collage") {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 shrink-0">
        <path
          d="M2.5 2.5 H9.5 V9.5 H2.5 Z M6.5 6.5 H13.5 V13.5 H6.5 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        />
      </svg>
    );
  }
  if (collection === "travel") {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 shrink-0">
        <circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path d="M8 2.5 L9.8 8 L8 13.5 L6.2 8 Z" fill="currentColor" />
      </svg>
    );
  }
  if (collection === "food") {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 shrink-0">
        <path
          d="M4 2.5 V6.5 C4 8 6.5 8 6.5 6.5 V2.5 M5.2 8 V13.5 M11.5 2.5 V13.5 M10 2.5 C10 5 13 5 13 2.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 shrink-0">
      <path
        d="M11.5 2.5 C8 3 5.5 5.5 5.5 9 L3 11.5 L4.5 13 L7 10.5 C10.5 10.5 13 8 13.5 4.5 Z M5.5 9 C7 9 9 8 11 5.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FramePicker({ selectedFrameId, layoutId, onSelect }: FramePickerProps) {
  const [frames, setFrames] = useState<FrameOption[]>(() => [...getAllFrames()]);
  const [activeCollection, setActiveCollection] = useState<FrameCollection>(
    () => getFrame(selectedFrameId).collection,
  );

  useEffect(() => {
    let isCancelled = false;
    loadDropInTemplates().then((templates) => {
      if (isCancelled || templates.length === 0) return;
      registerFrameTemplates(templates);
      setFrames([...getAllFrames()]);
    });
    return () => {
      isCancelled = true;
    };
  }, []);

  const collections = Array.from(
    new Set<FrameCollection>([
      ...FRAME_COLLECTION_ORDER,
      ...frames.map((frame) => frame.collection),
    ]),
  );
  const visibleFrames = frames.filter((frame) => frame.collection === activeCollection);

  return (
    <div className="flex flex-col gap-4">
      <div
        role="group"
        aria-label="Frame collections"
        className="calm-scroll -mx-1 flex snap-x snap-proximity gap-2 overflow-x-auto px-1 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0"
      >
        {collections.map((collection) => {
          const count = frames.filter((frame) => frame.collection === collection).length;
          if (count === 0) return null;
          const isActive = collection === activeCollection;
          return (
            <button
              key={collection}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveCollection(collection)}
              className={`inline-flex h-11 shrink-0 snap-start items-center gap-1.5 rounded-[2px] border px-3 text-sm font-semibold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink md:shrink ${
                isActive
                  ? "border-ink bg-mint text-ink"
                  : "border-line bg-paper text-muted hover:border-ink hover:bg-paper-warm hover:text-ink"
              }`}
            >
              <CollectionIcon collection={collection} />
              <span>{getCollectionLabel(collection)}</span>
              <span className="font-mono text-[11px] font-normal text-muted">{count}</span>
            </button>
          );
        })}
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {visibleFrames.map((frame) => {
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
                <span className="flex h-36 w-full items-center justify-center">
                  <FramePreview
                    frameId={frame.id}
                    layoutId={layoutId}
                    className={
                      frame.template || layoutId !== "strip-4"
                        ? "h-auto max-h-36 w-auto max-w-full rounded-[2px] shadow-[2px_2px_0_var(--line)]"
                        : "size-32"
                    }
                  />
                </span>
                <span className="text-sm font-semibold leading-tight">{frame.name}</span>
                {frame.template ? (
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
                    {frame.recolorable ? "Recolorable" : "Fixed art"}
                  </span>
                ) : null}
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
