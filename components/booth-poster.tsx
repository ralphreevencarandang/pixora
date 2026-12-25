const POSTER_SHOTS = [
  { label: "01", frameClass: "bg-mint", poseClass: "-rotate-3" },
  { label: "02", frameClass: "bg-cream", poseClass: "rotate-2" },
  { label: "03", frameClass: "bg-paper-warm", poseClass: "rotate-1" },
  { label: "04", frameClass: "bg-mint", poseClass: "-rotate-2" },
] as const;

export function BoothPoster() {
  return (
    <div className="relative mx-auto w-full max-w-[360px]" aria-hidden="true">
      <div className="ml-auto w-[62%] min-w-[190px] overflow-hidden rounded-[2px] border-2 border-ink bg-booth-green shadow-[6px_6px_0_var(--ink)]">
        <div className="awning-stripes h-3 border-b-2 border-ink" />
        <div className="flex flex-col gap-3 p-4">
          <div className="flex items-center justify-between font-mono text-xs uppercase tracking-widest text-booth-green-ink">
            <span>Pixora booth</span>
            <span>Open</span>
          </div>
          <div className="mx-auto flex w-full max-w-[112px] flex-col gap-1.5 border border-ink bg-paper p-2 text-ink">
            {POSTER_SHOTS.map((shot) => (
              <div
                key={shot.label}
                className={`relative flex aspect-[4/3] items-end justify-center overflow-hidden border border-ink ${shot.frameClass}`}
              >
                <span className="absolute left-2 top-1.5 font-mono text-[10px] uppercase tracking-widest text-booth-green">
                  {shot.label}
                </span>
                <span
                  className={`relative mb-1 flex h-[76%] w-[58%] flex-col items-center justify-end ${shot.poseClass}`}
                >
                  <span className="size-[38%] rounded-full border border-ink bg-paper-warm" />
                  <span className="-mt-0.5 h-[48%] w-[78%] rounded-t-full border border-ink bg-paper" />
                </span>
              </div>
            ))}
            <p className="pt-0.5 text-center font-mono text-[10px] uppercase tracking-widest">
              4 silly shots
            </p>
          </div>
        </div>
      </div>
      <div className="absolute bottom-8 left-0 rotate-[-4deg] rounded-[2px] border border-ink bg-paper px-3 py-2 font-mono text-xs uppercase tracking-widest text-ink shadow-[3px_3px_0_var(--ink)]">
        3…2…1 · Snap
      </div>
    </div>
  );
}
