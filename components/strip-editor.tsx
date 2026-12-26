"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { DownloadButton } from "@/components/download-button";
import { EmptyState } from "@/components/empty-state";
import { ErrorNotice } from "@/components/error-notice";
import { FilterPicker } from "@/components/filter-picker";
import { FrameColorPicker } from "@/components/frame-color-picker";
import { FramePicker } from "@/components/frame-picker";
import { GHOST_BUTTON_CLASSES } from "@/components/ghost-button";
import { PhotoStrip } from "@/components/photo-strip";
import { PRIMARY_BUTTON_CLASSES } from "@/components/primary-button";
import { Spinner } from "@/components/spinner";
import { StartOverButton } from "@/components/start-over-button";
import { StickerPicker } from "@/components/sticker-picker";
import { StripPrintSlot } from "@/components/strip-print-slot";
import { StripAccountActions } from "@/components/strip-account-actions";
import type { FilterId } from "@/lib/filters";
import { getFrame, type FrameId } from "@/lib/frames";
import {
  SHOTS_PER_STRIP,
  loadSessionShots,
  subscribeSessionShots,
} from "@/lib/photo-session";
import { STICKER_BY_ID } from "@/lib/sticker-sets";
import {
  MAX_STICKERS,
  MAX_STICKER_SCALE,
  MIN_STICKER_SCALE,
  getStickerPlacement,
  type PlacedSticker,
  type StickerId,
} from "@/lib/stickers";

const REVEAL_MS = 420;
const REVEAL_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

type StripEditorProps = {
  isSignedIn: boolean;
  intro: ReactNode;
};

export function StripEditor({ isSignedIn, intro }: StripEditorProps) {
  const shots = useSyncExternalStore<string[] | null>(
    subscribeSessionShots,
    loadSessionShots,
    () => null,
  );
  const [frameId, setFrameId] = useState<FrameId>("double-rule");
  const [backgroundColor, setBackgroundColor] = useState<string | null>(null);
  const [borderColor, setBorderColor] = useState<string | null>(null);
  const [filterId, setFilterId] = useState<FilterId>("original");
  const [stickers, setStickers] = useState<PlacedSticker[]>([]);
  const [selectedStickerId, setSelectedStickerId] = useState<number | null>(null);
  const [renderAttempt, setRenderAttempt] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPrinting, setIsPrinting] = useState(
    () =>
      typeof window !== "undefined" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const nextStickerInstanceRef = useRef(1);
  const previewRef = useRef<HTMLDivElement>(null);
  const beforeRevealRectRef = useRef<DOMRect | null>(null);
  const isPrintingRef = useRef(isPrinting);
  const wasPrintingRef = useRef(isPrinting);
  const flipTimerRef = useRef<number | null>(null);

  useEffect(() => {
    isPrintingRef.current = isPrinting;
  }, [isPrinting]);

  const handlePrintingEnd = useCallback(() => {
    if (!isPrintingRef.current) return;
    isPrintingRef.current = false;
    if (previewRef.current) {
      beforeRevealRectRef.current = previewRef.current.getBoundingClientRect();
    }
    setIsPrinting(false);
  }, []);

  useIsomorphicLayoutEffect(() => {
    const wasPrinting = wasPrintingRef.current;
    wasPrintingRef.current = isPrinting;
    if (!wasPrinting || isPrinting) return;

    const element = previewRef.current;
    const before = beforeRevealRectRef.current;
    beforeRevealRectRef.current = null;
    if (!element || !before) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const after = element.getBoundingClientRect();
    const dx = before.left - after.left;
    const dy = before.top - after.top;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;

    if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
    element.style.transition = "none";
    element.style.transform = `translate(${dx}px, ${dy}px)`;
    void element.offsetWidth;
    element.style.transition = `transform ${REVEAL_MS}ms ${REVEAL_EASING}`;
    element.style.transform = "translate(0, 0)";
    flipTimerRef.current = window.setTimeout(() => {
      element.style.transition = "";
      element.style.transform = "";
      flipTimerRef.current = null;
    }, REVEAL_MS + 60);
  }, [isPrinting]);

  useEffect(
    () => () => {
      if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
    },
    [],
  );

  function handleSelectFrame(nextFrameId: FrameId) {
    setErrorMessage(null);
    setFrameId(nextFrameId);
  }

  function handleChangeBackground(color: string | null) {
    setErrorMessage(null);
    setBackgroundColor(color);
  }

  function handleChangeBorder(color: string | null) {
    setErrorMessage(null);
    setBorderColor(color);
  }

  function handleResetColors() {
    setErrorMessage(null);
    setBackgroundColor(null);
    setBorderColor(null);
  }

  function handleSelectFilter(nextFilterId: FilterId) {
    setErrorMessage(null);
    setFilterId(nextFilterId);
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

  function handleClearAllStickers() {
    setErrorMessage(null);
    setStickers([]);
    setSelectedStickerId(null);
  }

  function handleChangeSelectedScale(scale: number) {
    if (selectedStickerId === null) return;
    const clampedScale = Math.min(MAX_STICKER_SCALE, Math.max(MIN_STICKER_SCALE, scale));
    setStickers((current) =>
      current.map((sticker) =>
        sticker.instanceId === selectedStickerId ? { ...sticker, scale: clampedScale } : sticker,
      ),
    );
  }

  function handleChangeSelectedRotation(rotation: number) {
    if (selectedStickerId === null) return;
    const clampedRotation = Math.max(-180, Math.min(180, rotation));
    setStickers((current) =>
      current.map((sticker) =>
        sticker.instanceId === selectedStickerId
          ? { ...sticker, rotation: clampedRotation }
          : sticker,
      ),
    );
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
      <div
        role="status"
        className="flex items-center gap-3 border border-line border-l-4 border-l-booth-green bg-paper-warm p-6"
      >
        <Spinner />
        <p className="text-muted">Loading your shots…</p>
      </div>
    );
  }

  if (shots.length < SHOTS_PER_STRIP) {
    return (
      <div className="flex flex-1 flex-col gap-8">
        {intro}
        <EmptyState
          title="No strip yet."
          message="Take four quick shots in the booth and they will show up here as one strip."
          action={
            <Link href="/booth" className={PRIMARY_BUTTON_CLASSES}>
              Open the booth
            </Link>
          }
        />
      </div>
    );
  }

  const selectedSticker = stickers.find((sticker) => sticker.instanceId === selectedStickerId);
  const selectedStickerName = selectedSticker
    ? STICKER_BY_ID[selectedSticker.stickerId].name
    : null;
  const frame = getFrame(frameId);

  return (
    <div className="flex flex-1 flex-col gap-8">
      {!isPrinting && <div className="edit-reveal">{intro}</div>}
      <div
        className={
          isPrinting
            ? "flex flex-1 flex-col items-center justify-center"
            : "grid gap-8 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)] md:items-start"
        }
      >
        <div
          className={
            isPrinting
              ? "flex w-full flex-col items-center"
              : "flex flex-col gap-3 md:sticky md:top-8"
          }
        >
          <StripPrintSlot
            isPrinting={isPrinting}
            onPrintingEnd={handlePrintingEnd}
            rootRef={previewRef}
          >
            <PhotoStrip
              shots={shots}
              frameId={frameId}
              stickers={stickers}
              backgroundColor={backgroundColor}
              borderColor={borderColor}
              filterId={filterId}
              selectedStickerId={selectedStickerId}
              renderAttempt={renderAttempt}
              onError={setErrorMessage}
              onSelectSticker={setSelectedStickerId}
              onMoveSticker={handleMoveSticker}
              onRemoveSelected={handleRemoveSelected}
            />
          </StripPrintSlot>
          {!isPrinting && (
            <div className="edit-reveal edit-reveal-delay-1 flex flex-col gap-3">
              <div className="max-w-[300px]">
                <DownloadButton
                  shots={shots}
                  frameId={frameId}
                  stickers={stickers}
                  backgroundColor={backgroundColor}
                  borderColor={borderColor}
                  filterId={filterId}
                />
              </div>
              <div className="max-w-[300px]">
                <StripAccountActions
                  isSignedIn={isSignedIn}
                  shots={shots}
                  frameId={frameId}
                  stickers={stickers}
                  backgroundColor={backgroundColor}
                  borderColor={borderColor}
                  filterId={filterId}
                />
              </div>
              <p className="max-w-[300px] text-sm text-muted">
                Drag stickers on the strip to move them. Use the controls to resize and rotate. Arrow
                keys nudge; Delete removes the selected sticker.
              </p>
            </div>
          )}
        </div>
        {!isPrinting && (
          <div className="flex flex-col gap-8">
            {errorMessage && (
              <div className="edit-reveal edit-reveal-delay-1">
                <ErrorNotice
                  message={errorMessage}
                  onRetry={handleRetryRender}
                  retryLabel="Try again"
                />
              </div>
            )}
            <section className="edit-reveal edit-reveal-delay-2 flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <p className="font-mono text-xs uppercase tracking-widest text-booth-green">
                  01 · Frame
                </p>
                <h2 className="text-2xl font-black tracking-tight">Choose a frame.</h2>
                <p className="text-sm text-muted">Pick a border and paper style.</p>
              </div>
              <FramePicker selectedFrameId={frameId} onSelect={handleSelectFrame} />
            </section>
            <section className="edit-reveal edit-reveal-delay-3 flex flex-col gap-4 border-t border-line pt-6">
              <div className="flex flex-col gap-1">
                <p className="font-mono text-xs uppercase tracking-widest text-booth-green">
                  02 · Colors
                </p>
                <h2 className="text-2xl font-black tracking-tight">Tune the colors.</h2>
                <p className="text-sm text-muted">
                  Pick a background and border color, or keep the frame&apos;s default.
                </p>
              </div>
              <FrameColorPicker
                backgroundColor={backgroundColor}
                borderColor={borderColor}
                frameBackgroundColor={frame.backgroundColor}
                frameBorderColor={frame.photoBorderColor}
                onChangeBackground={handleChangeBackground}
                onChangeBorder={handleChangeBorder}
                onReset={handleResetColors}
              />
            </section>
            <section className="edit-reveal edit-reveal-delay-4 flex flex-col gap-4 border-t border-line pt-6">
              <div className="flex flex-col gap-1">
                <p className="font-mono text-xs uppercase tracking-widest text-booth-green">
                  03 · Filters
                </p>
                <h2 className="text-2xl font-black tracking-tight">Pick a photo look.</h2>
                <p className="text-sm text-muted">
                  Apply a look to the photos only. Frames and stickers stay in color.
                </p>
              </div>
              <FilterPicker selectedFilterId={filterId} onSelect={handleSelectFilter} />
            </section>
            <section className="edit-reveal edit-reveal-delay-5 flex flex-col gap-4 border-t border-line pt-6">
              <div className="flex flex-col gap-1">
                <p className="font-mono text-xs uppercase tracking-widest text-booth-green">
                  04 · Stickers
                </p>
                <h2 className="text-2xl font-black tracking-tight">Add some stickers.</h2>
                <p className="text-sm text-muted">Pick a set, then add stickers to your strip.</p>
              </div>
              <StickerPicker
                stickersCount={stickers.length}
                selectedStickerName={selectedStickerName}
                selectedStickerScale={selectedSticker?.scale ?? null}
                selectedStickerRotation={selectedSticker?.rotation ?? null}
                onAdd={handleAddSticker}
                onUndo={handleUndoSticker}
                onRemoveSelected={handleRemoveSelected}
                onClearAll={handleClearAllStickers}
                onChangeSelectedScale={handleChangeSelectedScale}
                onChangeSelectedRotation={handleChangeSelectedRotation}
              />
            </section>
            <div className="edit-reveal edit-reveal-delay-5 flex flex-wrap items-center gap-3 border-t border-line pt-6">
              <StartOverButton />
              <Link href="/" className={GHOST_BUTTON_CLASSES}>
                Back to home
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
