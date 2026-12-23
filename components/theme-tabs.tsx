import { THEME_LABELS, THEMES, type Theme } from "@/lib/themes";

type ThemeTabsProps = {
  selectedTheme: Theme;
  onSelect: (theme: Theme) => void;
  label: string;
};

export function ThemeTabs({ selectedTheme, onSelect, label }: ThemeTabsProps) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-x-5 border-b border-line">
      {THEMES.map((theme) => {
        const isSelected = theme === selectedTheme;
        return (
          <button
            key={theme}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(theme)}
            className={`-mb-px h-11 border-b-2 px-0.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
              isSelected
                ? "border-ink text-ink"
                : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {THEME_LABELS[theme]}
          </button>
        );
      })}
    </div>
  );
}
