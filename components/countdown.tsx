type CountdownProps = {
  value: number | null;
};

export function Countdown({ value }: CountdownProps) {
  return (
    <div
      aria-live="assertive"
      aria-atomic="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
    >
      {value !== null && (
        <span
          key={value}
          className="countdown-pop bg-ink px-6 py-2 font-mono text-8xl font-black leading-none text-paper"
        >
          {value}
        </span>
      )}
    </div>
  );
}
