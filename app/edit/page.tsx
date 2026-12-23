import { connection } from "next/server";
import { Suspense } from "react";
import { StripEditor } from "@/components/strip-editor";
import { auth } from "@/lib/auth/server";

export const metadata = {
  title: "Pixora — Edit",
};

async function EditContent() {
  await connection();
  const { data: session } = await auth.getSession();
  return <StripEditor isSignedIn={Boolean(session?.user)} />;
}

export default function EditPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-12">
      <div className="flex flex-col gap-2">
        <h1 className="text-5xl font-black leading-none tracking-tight">Dress up your strip.</h1>
        <p className="max-w-xl text-base text-muted">
          Pick a frame and stickers, then make it yours. Everything stays on this laptop until you
          choose to save or email it.
        </p>
      </div>
      <Suspense fallback={<p className="text-muted">Loading your strip…</p>}>
        <EditContent />
      </Suspense>
    </main>
  );
}
