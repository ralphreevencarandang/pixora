import { CameraBooth } from "@/components/camera-booth";

export const metadata = {
  title: "Pixora — Booth",
};

export default function BoothPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-6 py-12">
      <div className="flex flex-col gap-2">
        <p className="font-mono text-xs uppercase tracking-widest text-muted">Pixora / Booth</p>
        <h1 className="text-4xl font-black tracking-tight">Four silly shots, one after another.</h1>
      </div>
      <CameraBooth />
    </main>
  );
}
