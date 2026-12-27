"use client";

import { FILTERS, type FilterId } from "@/lib/filters";

type FilterPickerProps = {
  selectedFilterId: FilterId;
  onSelect: (filterId: FilterId) => void;
};

function CheckIcon() {
  return (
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
  );
}

export function FilterPicker({ selectedFilterId, onSelect }: FilterPickerProps) {
  return (
    <ul
      aria-label="Photo filters"
      className="calm-scroll -mx-1 flex snap-x snap-proximity gap-2 overflow-x-auto px-1 pb-1"
    >
      {FILTERS.map((filter) => {
        const isSelected = filter.id === selectedFilterId;
        return (
          <li key={filter.id} className="shrink-0 snap-start">
            <button
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(filter.id)}
              className={`inline-flex h-11 items-center gap-1.5 rounded-[2px] border px-3 text-sm font-semibold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                isSelected
                  ? "border-ink bg-mint text-ink"
                  : "border-muted bg-paper text-muted hover:border-ink hover:bg-paper-warm hover:text-ink"
              }`}
            >
              {isSelected && <CheckIcon />}
              <span>{filter.name}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
