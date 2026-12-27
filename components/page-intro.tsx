type PageIntroProps = {
  kicker: string;
  title: string;
  description?: string;
};

export function PageIntro({ kicker, title, description }: PageIntroProps) {
  return (
    <header className="flex flex-col gap-3 border-t-2 border-ink pt-4">
      <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-booth-green">
        <span aria-hidden="true" className="inline-block size-2 bg-accent" />
        {kicker}
      </p>
      <h1 className="max-w-3xl break-words text-[clamp(2rem,7vw,3rem)] font-black leading-[0.95] tracking-tight">
        {title}
      </h1>
      {description && <p className="max-w-xl text-base leading-relaxed text-muted">{description}</p>}
    </header>
  );
}
