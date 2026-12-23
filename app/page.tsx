import Link from "next/link";
import { PRIMARY_BUTTON_CLASSES } from "@/components/primary-button";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-20">
      <div className="flex flex-col gap-4">
        <p className="font-mono text-xs uppercase tracking-widest text-muted">Issue 01 / Photo booth</p>
        <h1 className="text-6xl font-black leading-none tracking-tighter">PIXORA</h1>
        <p className="max-w-lg text-lg text-muted">
          A free, fun photo booth for four silly shots. Take the strip, dress it up, and download it.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/booth" className={PRIMARY_BUTTON_CLASSES}>
          Open the booth
        </Link>
        <Link
          href="/gallery"
          className="inline-flex h-11 items-center px-2 text-sm font-semibold underline underline-offset-4 hover:text-muted"
        >
          Open gallery
        </Link>
        <Link
          href="/login"
          className="inline-flex h-11 items-center px-2 text-sm font-semibold underline underline-offset-4 hover:text-muted"
        >
          Log in for gallery
        </Link>
      </div>
    </main>
  );
}
