import Link from "next/link";
import { BoothPoster } from "@/components/booth-poster";
import { GHOST_BUTTON_CLASSES } from "@/components/ghost-button";
import { PRIMARY_BUTTON_CLASSES } from "@/components/primary-button";
import { SECONDARY_BUTTON_CLASSES } from "@/components/secondary-button";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Pixora — Free Online Photo Booth",
  description:
    "Take four fun shots in a retro mall photo booth, dress the strip with frames, filters and stickers, then download it free. No login needed.",
  path: "/",
});

const BOOTH_FACTS = [
  "4 shots per strip",
  "3…2…1 countdown",
  "Frames, filters + stickers",
  "Free PNG download",
] as const;

const STEPS = [
  {
    title: "Open the booth.",
    body: "Allow your camera and take four shots. Use the 3…2…1 countdown, or take single shots at your own pace.",
  },
  {
    title: "Dress up the strip.",
    body: "Pick a frame, swap the colors, add a photo filter, and drop stickers anywhere on the strip.",
  },
  {
    title: "Keep it or save it.",
    body: "Download the PNG free. Log in only when you want strips in your gallery or sent to an inbox.",
  },
] as const;

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="editorial-gradient border-b border-line">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 px-4 py-8 sm:gap-10 sm:px-6 sm:py-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-12">
          <div className="flex flex-col items-start gap-5">
            <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-booth-green">
              <span aria-hidden="true" className="inline-block size-2 bg-accent" />
              Retro mall photo booth · Open in your browser
            </p>
            <h1 className="max-w-2xl break-words text-[clamp(2.25rem,8vw,4.5rem)] font-black leading-[0.92] tracking-tighter">
              Step in. Strike a pose. Take the strip.
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-muted sm:text-lg">
              Take four quick shots, pick a frame and stickers, then download your strip. Free to
              use, no account needed.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/booth" className={PRIMARY_BUTTON_CLASSES}>
                Open the booth
              </Link>
              <Link href="/gallery" className={SECONDARY_BUTTON_CLASSES}>
                Saved photos
              </Link>
            </div>
            <p className="text-sm text-muted">
              No login to shoot or download. Your photos stay on this laptop unless you choose to
              save or email them.
            </p>
          </div>
          <BoothPoster />
        </div>
      </section>

      <section aria-label="Booth facts" className="border-b border-ink bg-booth-green text-booth-green-ink">
        <ul className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-4 py-3 font-mono text-xs uppercase tracking-widest sm:px-6">
          {BOOTH_FACTS.map((fact) => (
            <li key={fact} className="flex items-center gap-2">
              <span aria-hidden="true" className="inline-block size-1.5 bg-cream" />
              {fact}
            </li>
          ))}
        </ul>
      </section>

      <section
        id="how-it-works"
        aria-labelledby="how-it-works-heading"
        className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-16"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 border-t-2 border-ink pt-4">
          <div className="flex flex-col gap-2">
            <p className="font-mono text-xs uppercase tracking-widest text-booth-green">
              How it works
            </p>
            <h2
              id="how-it-works-heading"
              className="max-w-xl text-3xl font-black leading-none tracking-tight sm:text-4xl"
            >
              In the booth, then out the door.
            </h2>
          </div>
          <Link href="/about" className={GHOST_BUTTON_CLASSES}>
            Read the FAQ
          </Link>
        </div>
        <ol className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex flex-col gap-3 border-t border-line pt-4">
              <span className="font-mono text-xs uppercase tracking-widest text-booth-green">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="text-xl font-black tracking-tight">{step.title}</h3>
              <p className="text-sm leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
