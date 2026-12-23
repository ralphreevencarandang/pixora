"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { DownloadButton } from "@/components/download-button";
import { EmptyState } from "@/components/empty-state";
import { ErrorNotice } from "@/components/error-notice";
import { FramePicker } from "@/components/frame-picker";
import { GHOST_BUTTON_CLASSES } from "@/components/ghost-button";
import { PhotoStrip } from "@/components/photo-strip";
import { PRIMARY_BUTTON_CLASSES } from "@/components/primary-button";
import { RetakeButton } from "@/components/retake-button";
import { Spinner } from "@/components/spinner";
import { StickerPicker } from "@/components/sticker-picker";
import { StripAccountActions } from "@/components/strip-account-actions";
import type { FrameId } from "@/lib/frames";
import {
  SHOTS_PER_STRIP,
  loadSessionShots,
  subscribeSessionShots,
} from "@/lib/photo-session";
import { STICKER_BY_ID } from "@/lib/sticker-sets";
import {
  MAX_STICKERS,
  getStickerPlacement,
  type PlacedSticker,
  type StickerId,
} from "@/lib/stickers";

type StripEditorProps = {
  isSignedIn: boolean;
};

export function StripEditor({ isSignedIn }: StripEditorProps) {
  const shots = useSyncExternalStore<string[] | null>(
    subscribeSessionShots,
    loadSessionShots,
    () => null,
  );
  const [frameId, setFrameId] = useState<FrameId>("double-rule");
  const [stickers, setStickers] = useState<PlacedSticker[]>([]);
  const [selectedStickerId, setSelectedStickerId] = useState<number | null>(null);
  const [renderAttempt, setRenderAttempt] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const nextStickerInstanceRef = useRef(1);

  function handleSelectFrame(nextFrameId: FrameId) {
    setErrorMessage(null);
    setFrameId(nextFrameId);
  }

  function handleAddSticker(stickerId: StickerId) {
    if (stickers.length >= MAX_STICKERS) return;
    const placement = getStickerPlacement(stickers.length);
    const instanceId = nextStickerInstanceRef.current;
    nextStickerInstanceRef.current += 1;
    setErrorMessage(null);
    setStickers([...stickers, { instanceId, stickerId, ...placement }]);
    setSelectedStickerId(instanceId);
  }

  function handleUndoSticker() {
    const last = stickers[stickers.length - 1];
    if (!last) return;
    setErrorMessage(null);
    setStickers(stickers.slice(0, -1));
    if (selectedStickerId === last.instanceId) setSelectedStickerId(null);
  }

  function handleRemoveSelected() {
    if (selectedStickerId === null) return;
    setErrorMessage(null);
    setStickers(stickers.filter((sticker) => sticker.instanceId !== selectedStickerId));
    setSelectedStickerId(null);
  }

  function handleMoveSticker(instanceId: number, x: number, y: number) {
    setStickers((current) =>
      current.map((sticker) =>
        sticker.instanceId === instanceId ? { ...sticker, x, y } : sticker,
      ),
    );
  }

  function handleRetryRender() {
    setErrorMessage(null);
    setRenderAttempt((attempt) => attempt + 1);
  }

  if (shots === null) {
    return (
      <div role="status" className="flex items-center gap-3 border border-line bg-paper-warm p-6">
        <Spinner />
        <p className="text-muted">Loading your shots…</p>
      </div>
    );
  }

  if (shots.length < SHOTS_PER_STRIP) {
    return (
      <EmptyState
        title="No strip yet."
        message="Take four quick shots in the booth and they will show up here as one strip."
        action={
          <Link href="/booth" className={PRIMARY_BUTTON_CLASSES}>
            Open the booth
          </Link>
        }
      />
    );
  }

  const selectedSticker = stickers.find((sticker) => sticker.instanceId === selectedStickerId);
  const selectedStickerName = selectedSticker
    ? STICKER_BY_ID[selectedSticker.stickerId].name
    : null;

  return (
    <div className="grid gap-8 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)] md:items-start">
      <div className="flex flex-col gap-3 md:sticky md:top-8">
        <div className="max-w-[300px]">
          <PhotoStrip
            shots={shots}
            frameId={frameId}
            stickers={stickers}
            selectedStickerId={selectedStickerId}
            renderAttempt={renderAttempt}
            onError={setErrorMessage}
            onSelectSticker={setSelectedStickerId}
            onMoveSticker={handleMoveSticker}
            onRemoveSelected={handleRemoveSelected}
          />
        </div>
        <div className="max-w-[300px]">
          <DownloadButton shots={shots} frameId={frameId} stickers={stickers} />
        </div>
        <div className="max-w-[300px]">
          <StripAccountActions
            isSignedIn={isSignedIn}
            shots={shots}
            frameId={frameId}
            stickers={stickers}
          />
        </div>
        <p className="max-w-[300px] text-sm text-muted">
          Drag stickers on the strip to move them. Arrow keys nudge; Delete removes the selected
          sticker.
        </p>
      </div>
      <div className="flex flex-col gap-8">
        {errorMessage && (
          <ErrorNotice message={errorMessage} onRetry={handleRetryRender} retryLabel="Try again" />
        )}
        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-black tracking-tight">Frame</h2>
            <p className="text-sm text-muted">Pick a border and paper style.</p>
          </div>
          <FramePicker selectedFrameId={frameId} onSelect={handleSelectFrame} />
        </section>
        <section className="flex flex-col gap-4 border-t border-line pt-6">
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-black tracking-tight">Stickers</h2>
            <p className="text-sm text-muted">Pick a set, then add stickers to your strip.</p>
          </div>
          <StickerPicker
            stickersCount={stickers.length}
            selectedStickerName={selectedStickerName}
            onAdd={handleAddSticker}
            onUndo={handleUndoSticker}
            onRemoveSelected={handleRemoveSelected}
          />
        </section>
        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
          <RetakeButton />
          <Link href="/" className={GHOST_BUTTON_CLASSES}>
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
