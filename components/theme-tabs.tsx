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
    <div role="group" aria-label={label} className="flex flex-wrap gap-x-5 border-b border-line">
      {themes.map((theme) => {
        const isSelected = theme === selectedTheme;
        return (
          <button
            key={theme}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(theme)}
            className={`-mb-px inline-flex h-11 min-w-11 items-center justify-center border-b-2 px-1 text-sm font-semibold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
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
