type ThemeTabsProps<T extends string> = {
  themes: readonly T[];
  labels: Record<T, string>;
  selectedTheme: T;
  onSelect: (theme: T) => void;
  label: string;
};

export function ThemeTabs<T extends string>({
  themes,
  labels,
  selectedTheme,
  onSelect,
  label,
}: ThemeTabsProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="calm-scroll -mx-1 flex snap-x snap-proximity gap-x-4 overflow-x-auto whitespace-nowrap border-b border-line px-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
    >
      {themes.map((theme) => {
        const isSelected = theme === selectedTheme;
        return (
          <button
            key={theme}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(theme)}
            className={`-mb-px inline-flex h-11 min-w-11 shrink-0 snap-start items-center justify-center border-b-2 px-1 text-sm font-semibold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink md:shrink ${
              isSelected
                ? "border-booth-green text-ink"
                : "border-transparent text-muted hover:text-booth-green"
            }`}
          >
            {labels[theme]}
          </button>
        );
      })}
    </div>
  );
}
