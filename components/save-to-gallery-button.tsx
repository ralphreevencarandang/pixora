"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { SecondaryButton } from "@/components/secondary-button";
import { getAnalyticsHeaders } from "@/lib/analytics";
import type { FilterId } from "@/lib/filters";
import type { FrameId } from "@/lib/frames";
import type { LayoutId } from "@/lib/layouts";
import type { PlacedSticker } from "@/lib/stickers";
import type { PlacedTextOverlay } from "@/lib/text-overlays";
import { buildStripFilename, renderStripBlob } from "@/lib/strip-image";

type SaveToGalleryButtonProps = {
  shots: string[];
  frameId: FrameId;
  layoutId?: LayoutId;
  stickers: PlacedSticker[];
  textOverlays?: PlacedTextOverlay[];
  backgroundColor?: string | null;
  borderColor?: string | null;
  filterId?: FilterId;
  borderText?: string | null;
  showBorderDate?: boolean;
  compact?: boolean;
};

type SaveSnapshot = {
  shots: string[];
  frameId: FrameId;
  layoutId?: LayoutId;
  stickers: PlacedSticker[];
  textOverlays: PlacedTextOverlay[];
  backgroundColor: string | null;
  borderColor: string | null;
  filterId: FilterId;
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
    snapshot.layoutId === current.layoutId &&
    snapshot.stickers === current.stickers &&
    snapshot.textOverlays === current.textOverlays &&
    snapshot.backgroundColor === current.backgroundColor &&
    snapshot.borderColor === current.borderColor &&
    snapshot.filterId === current.filterId &&
    snapshot.borderText === current.borderText &&
    snapshot.showBorderDate === current.showBorderDate
  );
}

export function SaveToGalleryButton({
  shots,
  frameId,
  layoutId,
  stickers,
  textOverlays = [],
  backgroundColor = null,
  borderColor = null,
  filterId = "original",
  borderText = null,
  showBorderDate = true,
  compact = false,
}: SaveToGalleryButtonProps) {
  const router = useRouter();
  const savingRef = useRef(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSnapshot, setSavedSnapshot] = useState<SaveSnapshot | null>(null);
  const [feedback, setFeedback] = useState<SaveFeedback | null>(null);

  const currentSnapshot: SaveSnapshot = {
    shots,
    frameId,
    layoutId,
    stickers,
    textOverlays,
    backgroundColor,
    borderColor,
    filterId,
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
        layoutId: snapshot.layoutId,
        stickers: snapshot.stickers,
        textOverlays: snapshot.textOverlays,
        backgroundColor: snapshot.backgroundColor,
        borderColor: snapshot.borderColor,
        filterId: snapshot.filterId,
        borderText: snapshot.borderText,
        showBorderDate: snapshot.showBorderDate,
      });
      const formData = new FormData();
      formData.append(
        "file",
        new File([blob], buildStripFilename(new Date()), { type: "image/png" }),
      );

      const response = await fetch("/api/photos", {
        method: "POST",
        body: formData,
        headers: getAnalyticsHeaders(),
      });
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
      ? compact
        ? "Save new"
        : "Save new version"
      : compact
        ? "Save"
        : "Save to gallery";
  const messageClass = compact ? "text-[11px] leading-tight text-muted" : "text-sm text-muted";

  return (
    <div className="flex flex-col gap-1 md:gap-2">
      <SecondaryButton
        onClick={() => void handleSave()}
        isLoading={isSaving}
        loadingLabel="Saving…"
        disabled={isCurrentSaved}
        compact={compact}
        className="w-full"
      >
        {buttonLabel}
      </SecondaryButton>
      {currentFeedback?.kind === "error" && (
        <p role="alert" className={messageClass}>
          {compact ? "Could not save. Try again." : currentFeedback.message}
        </p>
      )}
      {isCurrentSaved && (
        <p role="status" className={messageClass}>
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
