import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { EmptyState } from "@/components/empty-state";
import { GalleryPhotoList } from "@/components/gallery-photo-list";
import { GHOST_BUTTON_CLASSES } from "@/components/ghost-button";
import { PageIntro } from "@/components/page-intro";
import { PRIMARY_BUTTON_CLASSES } from "@/components/primary-button";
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

  return <GalleryPhotoList photos={photos} />;
}

export default function GalleryPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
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
