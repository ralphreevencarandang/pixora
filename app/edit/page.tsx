import { StripEditor } from "@/components/strip-editor";

export const metadata = {
  title: "Pixora — Edit",
};

export default function EditPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-12">
      <div className="flex flex-col gap-2">
        <h1 className="text-5xl font-black leading-none tracking-tight">Dress up your strip.</h1>
        <p className="max-w-xl text-base text-muted">
          Pick a frame and stickers, then make it yours. Everything stays on this laptop.
        </p>
      </div>
      <StripEditor />
    </main>
  );
}
