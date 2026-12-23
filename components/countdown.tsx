type CountdownProps = {
  value: number | null;
};

export function Countdown({ value }: CountdownProps) {
  return (
    <div
      aria-live="assertive"
      aria-atomic="true"
      className="pointer-events-none absolute inset-0 grid place-items-center"
    >
      {value !== null && (
        <span
          key={value}
          className="countdown-pop countdown-number block font-mono text-8xl font-black leading-none tabular-nums"
        >
          {value}
        </span>
      )}
    </div>
  );
}
