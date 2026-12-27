import { connection } from "next/server";
import { Suspense } from "react";
import { EditScreen } from "@/components/edit-screen";
import { PageIntro } from "@/components/page-intro";
import { auth } from "@/lib/auth/server";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Edit Your Photo Strip | Pixora",
  description:
    "Pick a frame, swap colors, add a photo filter, stickers and text to your Pixora strip, then download or share it.",
  path: "/edit",
});

function EditPageIntro() {
  return (
    <PageIntro
      kicker="The edit desk"
      title="Dress up your strip."
      description="Pick a frame, colors, a filter, stickers, and text, then make it yours. Everything stays on this laptop until you choose to save or email it."
    />
  );
}

async function EditContent() {
  await connection();
  const { data: session } = await auth.getSession();
  return <EditScreen isSignedIn={Boolean(session?.user)} intro={<EditPageIntro />} />;
}

export default function EditPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
      <Suspense
        fallback={
          <p className="font-mono text-xs uppercase tracking-widest text-muted">Loading your strip…</p>
        }
      >
        <EditContent />
      </Suspense>
    </main>
  );
}
