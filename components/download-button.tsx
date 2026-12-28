"use client";

import { useState } from "react";
import { PrimaryButton } from "@/components/primary-button";
import { trackEvent } from "@/lib/analytics";
import { downloadStrip } from "@/lib/download-strip";
import type { FilterId } from "@/lib/filters";
import type { FrameId } from "@/lib/frames";
import { DEFAULT_LAYOUT_ID, type LayoutId } from "@/lib/layouts";
import type { PlacedSticker } from "@/lib/stickers";
import type { PlacedTextOverlay } from "@/lib/text-overlays";

type DownloadButtonProps = {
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

type StripSnapshot = {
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
};

type DownloadResult = "saved" | "failed";

function isSameStrip(snapshot: StripSnapshot, props: StripSnapshot) {
  return (
    snapshot.shots === props.shots &&
    snapshot.frameId === props.frameId &&
    snapshot.layoutId === props.layoutId &&
    snapshot.stickers === props.stickers &&
    snapshot.textOverlays === props.textOverlays &&
    snapshot.backgroundColor === props.backgroundColor &&
    snapshot.borderColor === props.borderColor &&
    snapshot.filterId === props.filterId &&
    snapshot.borderText === props.borderText &&
    snapshot.showBorderDate === props.showBorderDate
  );
}

export function DownloadButton(props: DownloadButtonProps) {
  const { compact = false, ...stripProps } = props;
  const [isDownloading, setIsDownloading] = useState(false);
  const [result, setResult] = useState<{ snapshot: StripSnapshot; status: DownloadResult } | null>(
    null,
  );

  const currentResult = result && isSameStrip(result.snapshot, stripProps) ? result.status : null;

  async function handleDownload() {
    if (isDownloading) return;
    setIsDownloading(true);
    setResult(null);

    try {
      await downloadStrip(stripProps);
      setResult({ snapshot: stripProps, status: "saved" });
      trackEvent("strip_downloaded", {
        layout_id: stripProps.layoutId ?? DEFAULT_LAYOUT_ID,
        source: "editor",
      });
    } catch (error) {
      console.error("Could not download the photo strip.", error);
      setResult({ snapshot: stripProps, status: "failed" });
    } finally {
      setIsDownloading(false);
    }
  }

  const messageClass = compact ? "text-[11px] leading-tight text-muted" : "text-sm text-muted";

  return (
    <div className="flex flex-col gap-1 md:gap-2">
      <PrimaryButton
        onClick={handleDownload}
        isLoading={isDownloading}
        loadingLabel="Saving…"
        compact={compact}
        className="w-full"
      >
        {compact ? "Download" : "Download strip"}
      </PrimaryButton>
      {currentResult === "failed" && (
        <p role="alert" className={messageClass}>
          {compact ? "Could not save. Try again." : "We could not save your strip. Please try again."}
        </p>
      )}
      {currentResult === "saved" && (
        <p role="status" className={messageClass}>
          {compact ? "Saved." : "Saved to your laptop."}
        </p>
      )}
    </div>
  );
}
