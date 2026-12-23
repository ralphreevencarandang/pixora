"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SecondaryButton } from "@/components/secondary-button";
import type { FrameId } from "@/lib/frames";
import type { PlacedSticker } from "@/lib/stickers";
import { buildStripFilename, renderStripBlob } from "@/lib/strip-image";

type SaveToGalleryButtonProps = {
  shots: string[];
  frameId: FrameId;
  stickers: PlacedSticker[];
};

export function SaveToGalleryButton({ shots, frameId, stickers }: SaveToGalleryButtonProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [result, setResult] = useState<"saved" | "failed" | null>(null);

  async function handleSave() {
    if (isSaving) return;
    setIsSaving(true);
    setResult(null);

    try {
      const blob = await renderStripBlob({ shots, frameId, stickers });
      const formData = new FormData();
      formData.append(
        "file",
        new File([blob], buildStripFilename(new Date()), { type: "image/png" }),
      );

      const response = await fetch("/api/photos", { method: "POST", body: formData });
      if (response.status === 401) {
        router.push("/login?next=/edit");
        return;
      }
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error ?? "The server could not save the strip.");
      }

      setResult("saved");
    } catch (error) {
      console.error("Could not save the strip to the gallery.", error);
      setResult("failed");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <SecondaryButton
        onClick={() => void handleSave()}
        isLoading={isSaving}
        loadingLabel="Saving…"
        className="w-full"
      >
        Save to gallery
      </SecondaryButton>
      {result === "failed" && (
        <p role="alert" className="text-sm text-muted">
          We could not save your strip. Please try again.
        </p>
      )}
      {result === "saved" && (
        <p role="status" className="text-sm text-muted">
          Saved to your gallery.{" "}
          <Link href="/gallery" className="underline underline-offset-4">
            Open gallery
          </Link>
        </p>
      )}
    </div>
  );
}
