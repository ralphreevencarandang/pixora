import Link from "next/link";
import { GHOST_BUTTON_CLASSES } from "@/components/ghost-button";
import { PageIntro } from "@/components/page-intro";
import { PRIMARY_BUTTON_CLASSES } from "@/components/primary-button";

export const metadata = {
  title: "Pixora — About & FAQ",
};

const FAQ_ITEMS = [
  {
    question: "What is Pixora?",
    answer:
      "Pixora is a free, fun photo booth for four quick shots. Take the strip, add a frame and stickers, pick a filter, and download it.",
  },
  {
    question: "Do I need an account?",
    answer:
      "No. Taking photos, dressing up the strip, and downloading it are free with no login. Logging in only unlocks saving strips to your gallery and emailing them.",
  },
  {
    question: "Where do my photos go?",
    answer:
      "They stay on your laptop while you shoot, edit, and download. Nothing is uploaded unless you log in and choose Save to gallery or Email strip.",
  },
  {
    question: "How much does Pixora cost?",
    answer:
      "Nothing right now. It is free to open, shoot, and download, and there are no paid plans.",
  },
  {
    question: "Does it use AI?",
    answer:
      "No AI. Pixora uses your normal camera, plus canvas-drawn frames, stickers, and simple photo filters.",
  },
  {
    question: "Does it work on a phone?",
    answer:
      "Pixora is built for a laptop or desktop browser first. Smaller screens are usable, but the booth is designed around a wider camera view.",
  },
];

export default function AboutPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-10 px-6 py-10 sm:py-12">
      <PageIntro
        kicker="Pixora / About"
        title="About and FAQ."
        description="The short, honest version of what Pixora is and how it works."
      />
      <dl className="flex flex-col divide-y divide-line border-y border-ink">
        {FAQ_ITEMS.map((item, index) => (
          <div
            key={item.question}
            className="grid gap-2 py-6 md:grid-cols-[64px_minmax(0,1fr)] md:gap-6"
          >
            <span className="font-mono text-xs uppercase tracking-widest text-booth-green">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="flex flex-col gap-2">
              <dt className="text-xl font-black tracking-tight">{item.question}</dt>
              <dd className="max-w-2xl text-base leading-relaxed text-muted">{item.answer}</dd>
            </div>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/booth" className={PRIMARY_BUTTON_CLASSES}>
          Open the booth
        </Link>
        <Link href="/" className={GHOST_BUTTON_CLASSES}>
          Back to home
        </Link>
      </div>
    </main>
  );
}
