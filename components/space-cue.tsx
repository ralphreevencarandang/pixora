type SpaceCueProps = {
  label: string;
  isActive: boolean;
};

const KEYCAP_ACTIVE_CLASSES =
  "inline-flex h-7 min-w-7 items-center justify-center rounded-[2px] border border-ink bg-paper px-2 font-mono text-xs font-semibold uppercase tracking-widest text-ink shadow-[0_2px_0_var(--ink)]";

const KEYCAP_INACTIVE_CLASSES =
  "inline-flex h-7 min-w-7 items-center justify-center rounded-[2px] border border-line bg-paper-warm px-2 font-mono text-xs font-semibold uppercase tracking-widest text-muted";

export function SpaceCue({ label, isActive }: SpaceCueProps) {
  return (
    <p className="keyboard-hint items-center gap-2 text-sm">
      <kbd aria-hidden="true" className={isActive ? KEYCAP_ACTIVE_CLASSES : KEYCAP_INACTIVE_CLASSES}>
        Space
      </kbd>
      <span className={isActive ? "font-medium text-ink" : "text-muted"}>{label}</span>
    </p>
  );
}
