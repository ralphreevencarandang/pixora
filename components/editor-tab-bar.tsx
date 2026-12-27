"use client";

import type { KeyboardEvent } from "react";

export type EditorTab = "frame" | "filter" | "stickers" | "text" | "layout";

const EDITOR_TABS: { id: EditorTab; label: string }[] = [
  { id: "frame", label: "Frame" },
  { id: "filter", label: "Filter" },
  { id: "stickers", label: "Stickers" },
  { id: "text", label: "Text" },
  { id: "layout", label: "Layout" },
];

type EditorTabBarProps = {
  activeTab: EditorTab;
  onChange: (tab: EditorTab) => void;
};

export function EditorTabBar({ activeTab, onChange }: EditorTabBarProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % EDITOR_TABS.length;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + EDITOR_TABS.length) % EDITOR_TABS.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = EDITOR_TABS.length - 1;
    if (nextIndex === null) return;

    event.preventDefault();
    onChange(EDITOR_TABS[nextIndex].id);
    const buttons = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
      '[role="tab"]',
    );
    buttons?.[nextIndex]?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label="Edit tools"
      className="safe-inline grid grid-cols-5 border-b border-ink bg-paper-warm"
    >
      {EDITOR_TABS.map((tab, index) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            id={`editor-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={`editor-panel-${tab.id}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`relative inline-flex h-11 items-center justify-center border-t-2 px-1 text-xs font-semibold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink ${
              isActive
                ? "border-ink bg-mint text-ink"
                : "border-transparent text-muted hover:bg-paper hover:text-ink"
            }`}
          >
            {tab.label}
            {isActive && (
              <span aria-hidden="true" className="absolute inset-x-3 bottom-0 h-[3px] bg-accent" />
            )}
          </button>
        );
      })}
    </div>
  );
}
