"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { SecondaryButton } from "@/components/secondary-button";
import type { FilterId } from "@/lib/filters";
import type { CanvasFormat } from "@/lib/frame-templates/types";
import type { FrameId } from "@/lib/frames";
import type { PlacedSticker } from "@/lib/stickers";
import type { PlacedTextOverlay } from "@/lib/text-overlays";
import { buildStripFilename, renderStripBlob } from "@/lib/strip-image";

type SaveToGalleryButtonProps = {
  shots: string[];
  frameId: FrameId;
  stickers: PlacedSticker[];
  textOverlays?: PlacedTextOverlay[];
  backgroundColor?: string | null;
  borderColor?: string | null;
  filterId?: FilterId;
  canvasFormat?: CanvasFormat;
  borderText?: string | null;
  showBorderDate?: boolean;
};

type SaveSnapshot = {
  shots: string[];
  frameId: FrameId;
  stickers: PlacedSticker[];
  textOverlays: PlacedTextOverlay[];
  backgroundColor: string | null;
  borderColor: string | null;
  filterId: FilterId;
  canvasFormat: CanvasFormat;
  borderText: string | null;
  showBorderDate: boolean;
};

type SaveFeedback = {
  snapshot: SaveSnapshot;
  kind: "error" | "info";
  message: string;
};

function isSameSnapshot(snapshot: SaveSnapshot | null, current: SaveSnapshot) {
  if (!snapshot) return false;
  return (
    snapshot.shots === current.shots &&
    snapshot.frameId === current.frameId &&
    snapshot.stickers === current.stickers &&
    snapshot.textOverlays === current.textOverlays &&
    snapshot.backgroundColor === current.backgroundColor &&
    snapshot.borderColor === current.borderColor &&
    snapshot.filterId === current.filterId &&
    snapshot.canvasFormat === current.canvasFormat &&
    snapshot.borderText === current.borderText &&
    snapshot.showBorderDate === current.showBorderDate
  );
}

export function SaveToGalleryButton({
  shots,
  frameId,
  stickers,
  textOverlays = [],
  backgroundColor = null,
  borderColor = null,
  filterId = "original",
  canvasFormat = "strip",
  borderText = null,
  showBorderDate = true,
}: SaveToGalleryButtonProps) {
  const router = useRouter();
  const savingRef = useRef(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSnapshot, setSavedSnapshot] = useState<SaveSnapshot | null>(null);
  const [feedback, setFeedback] = useState<SaveFeedback | null>(null);

  const currentSnapshot: SaveSnapshot = {
    shots,
    frameId,
    stickers,
    textOverlays,
    backgroundColor,
    borderColor,
    filterId,
    canvasFormat,
    borderText,
    showBorderDate,
  };
  const isCurrentSaved = isSameSnapshot(savedSnapshot, currentSnapshot);
  const hasNewVersion = savedSnapshot !== null && !isCurrentSaved;
  const currentFeedback =
    feedback && isSameSnapshot(feedback.snapshot, currentSnapshot) ? feedback : null;

  async function handleSave() {
    if (savingRef.current || isCurrentSaved) return;
    savingRef.current = true;
    const snapshot = currentSnapshot;
    setIsSaving(true);
    setFeedback(null);

    try {
      const blob = await renderStripBlob({
        shots: snapshot.shots,
        frameId: snapshot.frameId,
        stickers: snapshot.stickers,
        textOverlays: snapshot.textOverlays,
        backgroundColor: snapshot.backgroundColor,
        borderColor: snapshot.borderColor,
        filterId: snapshot.filterId,
        canvasFormat: snapshot.canvasFormat,
        borderText: snapshot.borderText,
        showBorderDate: snapshot.showBorderDate,
      });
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
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(body?.error ?? "The server could not save the strip.");
      }

      setSavedSnapshot(snapshot);
      if (body?.alreadySaved) {
        setFeedback({
          snapshot,
          kind: "info",
          message: "This exact strip was already in your gallery.",
        });
      }
    } catch (error) {
      console.error("Could not save the strip to the gallery.", error);
      setFeedback({
        snapshot,
        kind: "error",
        message: "We could not save your strip. Please try again.",
      });
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  }

  const buttonLabel = isCurrentSaved
    ? "Saved"
    : hasNewVersion
      ? "Save new version"
      : "Save to gallery";

  return (
    <div className="flex flex-col gap-2">
      <SecondaryButton
        onClick={() => void handleSave()}
        isLoading={isSaving}
        loadingLabel="Saving…"
        disabled={isCurrentSaved}
        className="w-full"
      >
        {buttonLabel}
      </SecondaryButton>
      {currentFeedback?.kind === "error" && (
        <p role="alert" className="text-sm text-muted">
          {currentFeedback.message}
        </p>
      )}
      {isCurrentSaved && (
        <p role="status" className="text-sm text-muted">
          {currentFeedback?.kind === "info"
            ? currentFeedback.message
            : "Saved to your gallery."}{" "}
          <Link href="/gallery" className="underline underline-offset-4">
            Open gallery
          </Link>
        </p>
      )}
    </div>
  );
}
