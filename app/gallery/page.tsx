import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { EmptyState } from "@/components/empty-state";
import { GalleryDownloadButton } from "@/components/gallery-download-button";
import { GHOST_BUTTON_CLASSES } from "@/components/ghost-button";
import { PageIntro } from "@/components/page-intro";
import { PRIMARY_BUTTON_CLASSES } from "@/components/primary-button";
import { SignOutButton } from "@/components/sign-out-button";
import { auth } from "@/lib/auth/server";
import { pool, type PhotoRow } from "@/lib/db";
import { createNoIndexMetadata } from "@/lib/seo";
import { getStorageSignedUrl } from "@/lib/storage";

export const metadata = createNoIndexMetadata({
  title: "Saved Photos | Pixora",
  description: "View and download the photo strips saved to your Pixora gallery.",
});

async function GalleryContent() {
  await connection();
  const { data: session } = await auth.getSession();

  if (!session?.user) {
    return (
      <EmptyState
        title="No photos yet."
        message="Log in to save photos to your gallery."
        action={
          <Link href="/login?next=/gallery" className={PRIMARY_BUTTON_CLASSES}>
            Log in
          </Link>
        }
      />
    );
  }

  const result = await pool.query<PhotoRow>(
    "SELECT id, user_id, storage_key, caption, created_at FROM photos WHERE user_id = $1 ORDER BY created_at DESC",
    [session.user.id],
  );
  const photos = await Promise.all(
    result.rows.map(async (row) => ({
      id: row.id,
      caption: row.caption,
      createdAt: row.created_at,
      url: await getStorageSignedUrl(row.storage_key),
    })),
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-line bg-mint px-4 py-3">
        <p className="text-sm text-muted">
          Signed in as <span className="font-semibold text-ink">{session.user.email}</span>
        </p>
        <SignOutButton />
      </div>
      {photos.length === 0 ? (
        <EmptyState
          title="No photos yet."
          message="Take four quick shots in the booth, then choose Save to gallery."
          action={
            <Link href="/booth" className={PRIMARY_BUTTON_CLASSES}>
              Open the booth
            </Link>
          }
        />
      ) : (
        <ul className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo) => (
            <li key={photo.id} className="flex flex-col gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.url}
                alt={photo.caption ? `Saved photo strip: ${photo.caption}` : "Saved photo strip"}
                className="w-full border border-ink bg-paper-warm shadow-[4px_4px_0_var(--cream)]"
              />
              {photo.caption && (
                <p className="font-display text-base font-black tracking-tight">{photo.caption}</p>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-xs text-muted">
                  {new Date(photo.createdAt).toLocaleString()}
                </p>
                <GalleryDownloadButton photoId={photo.id} createdAt={photo.createdAt} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function GalleryPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-10 sm:py-12">
      <PageIntro
        kicker="Saved photos"
        title="Your saved strips."
        description="Every strip you have saved to your gallery, ready to download again."
      />
      <Suspense
        fallback={
          <p className="font-mono text-xs uppercase tracking-widest text-muted">
            Checking your session…
          </p>
        }
      >
        <GalleryContent />
      </Suspense>
      <Link href="/" className={`${GHOST_BUTTON_CLASSES} -ml-2 self-start`}>
        Back to home
      </Link>
    </main>
  );
}
