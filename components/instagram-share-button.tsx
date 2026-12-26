"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { InstagramShareModal } from "@/components/instagram-share-modal";
import { SecondaryButton } from "@/components/secondary-button";
import type { FilterId } from "@/lib/filters";
import type { CanvasFormat } from "@/lib/frame-templates/types";
import type { FrameId } from "@/lib/frames";
import {
  canUseNativeFileShare,
  isShareAbortError,
  shareFileNatively,
} from "@/lib/instagram-share";
import type { PlacedSticker } from "@/lib/stickers";
import { buildStripFilename, renderStripBlob } from "@/lib/strip-image";
import type { PlacedTextOverlay } from "@/lib/text-overlays";

type InstagramShareButtonProps = {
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
  textOverlays: PlacedTextOverlay[];
  backgroundColor: string | null;
  borderColor: string | null;
  filterId: FilterId;
  canvasFormat: CanvasFormat;
  borderText: string | null;
  showBorderDate: boolean;
};

type SharePayload = {
  blob: Blob;
  filename: string;
  file: File;
};

type ModalData = {
  blob: Blob;
  filename: string;
  notice?: string;
};

const PRERENDER_DELAY_MS = 350;

function isSameStrip(snapshot: StripSnapshot, current: StripSnapshot) {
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

async function buildSharePayload(snapshot: StripSnapshot): Promise<SharePayload> {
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
  const filename = buildStripFilename(new Date());
  const file = new File([blob], filename, { type: "image/png" });
  return { blob, filename, file };
}

export function InstagramShareButton({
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
}: InstagramShareButtonProps) {
  const [canShareNatively] = useState(() => {
    if (typeof navigator === "undefined" || typeof File === "undefined") return false;
    const probe = new File([new Uint8Array([0])], "probe.png", { type: "image/png" });
    return canUseNativeFileShare(probe);
  });
  const [isPreparing, setIsPreparing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [modalData, setModalData] = useState<ModalData | null>(null);
  const triggerWrapperRef = useRef<HTMLDivElement>(null);
  const preparingRef = useRef(false);
  const preparedRef = useRef<{ snapshot: StripSnapshot; payload: SharePayload } | null>(null);

  const currentSnapshot: StripSnapshot = {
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

  useEffect(() => {
    if (!canShareNatively) return;
    const snapshot: StripSnapshot = {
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
    let isCancelled = false;
    const timer = window.setTimeout(() => {
      buildSharePayload(snapshot)
        .then((payload) => {
          if (!isCancelled) preparedRef.current = { snapshot, payload };
        })
        .catch((error) => {
          console.error("Could not prepare the strip for sharing.", error);
        });
    }, PRERENDER_DELAY_MS);

    return () => {
      isCancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    canShareNatively,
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
  ]);

  async function openNativeShare(payload: SharePayload) {
    try {
      await shareFileNatively(payload.file);
    } catch (error) {
      if (isShareAbortError(error)) return;
      console.error("Could not open the native share sheet; offering the helper instead.", error);
      setModalData({
        blob: payload.blob,
        filename: payload.filename,
        notice:
          "Your phone could not open the share sheet. You can download the strip and post it from Instagram instead.",
      });
    }
  }

  async function handleShare() {
    if (preparingRef.current) return;
    setErrorMessage(null);
    const snapshot = currentSnapshot;

    if (canShareNatively) {
      const prepared = preparedRef.current;
      if (prepared && isSameStrip(prepared.snapshot, snapshot)) {
        await openNativeShare(prepared.payload);
        return;
      }
    }

    preparingRef.current = true;
    setIsPreparing(true);
    let payload: SharePayload | null = null;
    try {
      payload = await buildSharePayload(snapshot);
      preparedRef.current = { snapshot, payload };
    } catch (error) {
      console.error("Could not prepare the photo strip to share.", error);
      setErrorMessage("We could not prepare your strip to share. Please try again.");
    } finally {
      preparingRef.current = false;
      setIsPreparing(false);
    }

    if (!payload) return;
    if (canShareNatively) {
      await openNativeShare(payload);
      return;
    }
    setModalData({ blob: payload.blob, filename: payload.filename });
  }

  const handleCloseModal = useCallback(() => {
    setModalData(null);
    window.requestAnimationFrame(() => {
      triggerWrapperRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    });
  }, []);

  return (
    <>
      <div ref={triggerWrapperRef} className="flex flex-col gap-2">
        <SecondaryButton
          onClick={() => void handleShare()}
          isLoading={isPreparing}
          loadingLabel="Preparing…"
          className="w-full"
        >
          Share to Instagram
        </SecondaryButton>
        {errorMessage && (
          <p role="alert" className="text-sm text-muted">
            {errorMessage}
          </p>
        )}
      </div>
      {modalData && (
        <InstagramShareModal
          blob={modalData.blob}
          filename={modalData.filename}
          notice={modalData.notice}
          onClose={handleCloseModal}
        />
      )}
    </>
  );
}
