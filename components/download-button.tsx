"use client";

import { useState } from "react";
import { PrimaryButton } from "@/components/primary-button";
import { downloadStrip } from "@/lib/download-strip";
import type { FilterId } from "@/lib/filters";
import type { CanvasFormat } from "@/lib/frame-templates/types";
import type { FrameId } from "@/lib/frames";
import type { PlacedSticker } from "@/lib/stickers";
import type { PlacedTextOverlay } from "@/lib/text-overlays";

type DownloadButtonProps = {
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

type StripSnapshot = {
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

type DownloadResult = "saved" | "failed";

function isSameStrip(snapshot: StripSnapshot, props: StripSnapshot) {
  return (
    snapshot.shots === props.shots &&
    snapshot.frameId === props.frameId &&
    snapshot.stickers === props.stickers &&
    snapshot.textOverlays === props.textOverlays &&
    snapshot.backgroundColor === props.backgroundColor &&
    snapshot.borderColor === props.borderColor &&
    snapshot.filterId === props.filterId &&
    snapshot.canvasFormat === props.canvasFormat &&
    snapshot.borderText === props.borderText &&
    snapshot.showBorderDate === props.showBorderDate
  );
}

export function DownloadButton(props: DownloadButtonProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [result, setResult] = useState<{ snapshot: StripSnapshot; status: DownloadResult } | null>(
    null,
  );

  const currentResult = result && isSameStrip(result.snapshot, props) ? result.status : null;

  async function handleDownload() {
    if (isDownloading) return;
    setIsDownloading(true);
    setResult(null);

    try {
      await downloadStrip(props);
      setResult({ snapshot: props, status: "saved" });
    } catch (error) {
      console.error("Could not download the photo strip.", error);
      setResult({ snapshot: props, status: "failed" });
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <PrimaryButton
        onClick={handleDownload}
        isLoading={isDownloading}
        loadingLabel="Saving…"
        className="w-full"
      >
        Download strip
      </PrimaryButton>
      {currentResult === "failed" && (
        <p role="alert" className="text-sm text-muted">
          We could not save your strip. Please try again.
        </p>
      )}
      {currentResult === "saved" && (
        <p role="status" className="text-sm text-muted">
          Saved to your laptop.
        </p>
      )}
    </div>
  );
}
