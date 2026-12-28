"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { InstagramShareModal } from "@/components/instagram-share-modal";
import { SecondaryButton } from "@/components/secondary-button";
import { trackEvent } from "@/lib/analytics";
import type { FilterId } from "@/lib/filters";
import type { FrameId } from "@/lib/frames";
import {
  canUseNativeFileShare,
  isShareAbortError,
  shareFileNatively,
} from "@/lib/instagram-share";
import { DEFAULT_LAYOUT_ID, type LayoutId } from "@/lib/layouts";
import type { PlacedSticker } from "@/lib/stickers";
import { buildStripFilename, renderStripBlob } from "@/lib/strip-image";
import type { PlacedTextOverlay } from "@/lib/text-overlays";

type InstagramShareButtonProps = {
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

type StripSnapshot = {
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

type SharePayload = {
  blob: Blob;
  filename: string;
  file: File;
};

type ModalData = {
  blob: Blob;
  filename: string;
  layoutId: LayoutId;
  notice?: string;
};

const PRERENDER_DELAY_MS = 350;

function isSameStrip(snapshot: StripSnapshot, current: StripSnapshot) {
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

async function buildSharePayload(snapshot: StripSnapshot): Promise<SharePayload> {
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
  const filename = buildStripFilename(new Date());
  const file = new File([blob], filename, { type: "image/png" });
  return { blob, filename, file };
}

export function InstagramShareButton({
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
    layoutId,
    stickers,
    textOverlays,
    backgroundColor,
    borderColor,
    filterId,
    borderText,
    showBorderDate,
  };

  useEffect(() => {
    if (!canShareNatively) return;
    const snapshot: StripSnapshot = {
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
    layoutId,
    stickers,
    textOverlays,
    backgroundColor,
    borderColor,
    filterId,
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
        layoutId: layoutId ?? DEFAULT_LAYOUT_ID,
        notice:
          "Your phone could not open the share sheet. You can download the strip and post it from Instagram instead.",
      });
    }
  }

  async function handleShare() {
    if (preparingRef.current) return;
    setErrorMessage(null);
    trackEvent("share_clicked", {
      channel: "instagram",
      delivery: canShareNatively ? "native" : "helper",
      layout_id: layoutId ?? DEFAULT_LAYOUT_ID,
    });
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
    setModalData({
      blob: payload.blob,
      filename: payload.filename,
      layoutId: layoutId ?? DEFAULT_LAYOUT_ID,
    });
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
          layoutId={modalData.layoutId}
          notice={modalData.notice}
          onClose={handleCloseModal}
        />
      )}
    </>
  );
}
