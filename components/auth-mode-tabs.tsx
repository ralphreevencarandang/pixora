type AuthModeTabsProps = {
  isSignUp: boolean;
  disabled: boolean;
  onChange: (isSignUp: boolean) => void;
};

function getButtonClasses(isActive: boolean) {
  return `h-11 flex-1 rounded-[2px] border border-ink px-4 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-50 ${
    isActive ? "bg-booth-green text-booth-green-ink" : "bg-paper text-ink hover:bg-mint"
  }`;
}

export function AuthModeTabs({ isSignUp, disabled, onChange }: AuthModeTabsProps) {
  return (
    <div className="flex gap-2" role="group" aria-label="Account mode">
      <button
        type="button"
        aria-pressed={!isSignUp}
        disabled={disabled}
        onClick={() => onChange(false)}
        className={getButtonClasses(!isSignUp)}
      >
        Log in
      </button>
      <button
        type="button"
        aria-pressed={isSignUp}
        disabled={disabled}
        onClick={() => onChange(true)}
        className={getButtonClasses(isSignUp)}
      >
        Sign up
      </button>
    </div>
  );
}
