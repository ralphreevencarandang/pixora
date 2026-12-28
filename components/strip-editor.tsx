"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import { DownloadButton } from "@/components/download-button";
import { EditorLayoutPanel } from "@/components/editor-layout-panel";
import { EditorShareSheet } from "@/components/editor-share-sheet";
import { EditorTabBar, type EditorTab } from "@/components/editor-tab-bar";
import { EmptyState } from "@/components/empty-state";
import { ErrorNotice } from "@/components/error-notice";
import { FilterPicker } from "@/components/filter-picker";
import { FrameColorPicker } from "@/components/frame-color-picker";
import { FramePicker } from "@/components/frame-picker";
import { FrameTextControls } from "@/components/frame-text-controls";
import { InstagramShareButton } from "@/components/instagram-share-button";
import { PhotoStrip, type StickerTransformPatch, type TextTransformPatch } from "@/components/photo-strip";
import { PRIMARY_BUTTON_CLASSES } from "@/components/primary-button";
import { SaveToGalleryButton } from "@/components/save-to-gallery-button";
import {
  SecondaryButton,
  SECONDARY_BUTTON_CLASSES,
  SECONDARY_BUTTON_COMPACT_CLASSES,
} from "@/components/secondary-button";
import { Spinner } from "@/components/spinner";
import { StartOverButton } from "@/components/start-over-button";
import { StickerPicker } from "@/components/sticker-picker";
import { StripPrintSlot } from "@/components/strip-print-slot";
import { StripAccountActions } from "@/components/strip-account-actions";
import { TextPicker } from "@/components/text-picker";
import { trackEvent } from "@/lib/analytics";
import type { FilterId } from "@/lib/filters";
import { FRAME_BORDER_TEXT_MAX_LENGTH } from "@/lib/frame-templates/types";
import { getFrame, type FrameId } from "@/lib/frames";
import { getLayout } from "@/lib/layouts";
import {
  loadBoothSession,
  subscribeSessionShots,
  type BoothSessionSnapshot,
} from "@/lib/photo-session";
import { normalizeRotation } from "@/lib/overlay-transform";
import { STICKER_BY_ID } from "@/lib/sticker-sets";
import {
  MAX_STICKERS,
  clampStickerPosition,
  clampStickerScale,
  getStickerPlacement,
  type PlacedSticker,
  type StickerId,
} from "@/lib/stickers";
import {
  DEFAULT_TEXT_COLOR,
  DEFAULT_TEXT_FONT,
  MAX_TEXT_LENGTH,
  MAX_TEXT_OVERLAYS,
  clampTextRotation,
  clampTextScale,
  getTextPlacement,
  sanitizeText,
  type PlacedTextOverlay,
  type TextFontId,
} from "@/lib/text-overlays";
import { useMediaQuery } from "@/lib/use-media-query";

const DEFAULT_FRAME_ID: FrameId = "double-rule";
const REVEAL_MS = 420;
const REVEAL_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
const FOCUSABLE_SELECTOR =
  'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])';
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

type StripEditorProps = {
  isSignedIn: boolean;
  intro: ReactNode;
};

export function StripEditor({ isSignedIn, intro }: StripEditorProps) {
  const session = useSyncExternalStore<BoothSessionSnapshot | null>(
    subscribeSessionShots,
    loadBoothSession,
    () => null,
  );
  const sessionLayoutId = session?.layoutId ?? null;
  const [frameId, setFrameId] = useState<FrameId>(DEFAULT_FRAME_ID);
  const [backgroundColor, setBackgroundColor] = useState<string | null>(null);
  const [borderColor, setBorderColor] = useState<string | null>(null);
  const [borderText, setBorderText] = useState("");
  const [showBorderDate, setShowBorderDate] = useState(true);
  const [filterId, setFilterId] = useState<FilterId>("original");
  const [stickers, setStickers] = useState<PlacedSticker[]>([]);
  const [selectedStickerId, setSelectedStickerId] = useState<number | null>(null);
  const [textOverlays, setTextOverlays] = useState<PlacedTextOverlay[]>([]);
  const [selectedTextId, setSelectedTextId] = useState<number | null>(null);
  const [renderAttempt, setRenderAttempt] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<EditorTab>("frame");
  const [isShareSheetOpen, setIsShareSheetOpen] = useState(false);
  const [isPreviewExpanded, setIsPreviewExpanded] = useState(false);
  const isMobile = useMediaQuery("(max-width: 767px)");
  const [isPrinting, setIsPrinting] = useState(
    () =>
      typeof window !== "undefined" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const isExpanded = isMobile && isPreviewExpanded && !isPrinting;
  const nextStickerInstanceRef = useRef(1);
  const nextTextInstanceRef = useRef(1);
  const previewRef = useRef<HTMLDivElement>(null);
  const expandedOverlayRef = useRef<HTMLDivElement>(null);
  const enlargeButtonRef = useRef<HTMLButtonElement>(null);
  const collapseButtonRef = useRef<HTMLButtonElement>(null);
  const beforeRevealRectRef = useRef<DOMRect | null>(null);
  const isPrintingRef = useRef(isPrinting);
  const wasPrintingRef = useRef(isPrinting);
  const flipTimerRef = useRef<number | null>(null);

  useEffect(() => {
    isPrintingRef.current = isPrinting;
  }, [isPrinting]);

  const closeExpandedPreview = useCallback(() => {
    setIsPreviewExpanded(false);
    window.requestAnimationFrame(() => enlargeButtonRef.current?.focus());
  }, []);

  useEffect(() => {
    if (!isExpanded) return;
    const overlay = expandedOverlayRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    collapseButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeExpandedPreview();
        return;
      }
      if (event.key !== "Tab" || !overlay) return;

      const focusable = Array.from(
        overlay.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (!overlay.contains(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (active === overlay) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isExpanded, closeExpandedPreview]);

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
    if (nextFrameId !== frameId && sessionLayoutId) {
      trackEvent("frame_selected", { frame_id: nextFrameId, layout_id: sessionLayoutId });
    }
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

  function handleChangeBorderText(nextText: string) {
    setErrorMessage(null);
    setBorderText(nextText.slice(0, FRAME_BORDER_TEXT_MAX_LENGTH));
  }

  function handleChangeShowBorderDate(shouldShow: boolean) {
    setErrorMessage(null);
    setShowBorderDate(shouldShow);
  }

  function handleSelectFilter(nextFilterId: FilterId) {
    setErrorMessage(null);
    if (nextFilterId !== filterId && sessionLayoutId) {
      trackEvent("filter_selected", { filter_id: nextFilterId, layout_id: sessionLayoutId });
    }
    setFilterId(nextFilterId);
  }

  function handleAddSticker(stickerId: StickerId) {
    if (stickers.length >= MAX_STICKERS) return;
    if (sessionLayoutId) {
      trackEvent("sticker_added", { sticker_id: stickerId, layout_id: sessionLayoutId });
    }
    const placement = getStickerPlacement(stickers.length);
    const instanceId = nextStickerInstanceRef.current;
    nextStickerInstanceRef.current += 1;
    setErrorMessage(null);
    setStickers([...stickers, { instanceId, stickerId, ...placement }]);
    setSelectedStickerId(instanceId);
    setSelectedTextId(null);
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

  function handleTransformSticker(instanceId: number, patch: StickerTransformPatch) {
    setStickers((current) =>
      current.map((sticker) => {
        if (sticker.instanceId !== instanceId) return sticker;
        const nextX = patch.x ?? sticker.x;
        const nextY = patch.y ?? sticker.y;
        const position = clampStickerPosition(nextX, nextY);
        return {
          ...sticker,
          x: position.x,
          y: position.y,
          scale:
            patch.scale === undefined ? sticker.scale : clampStickerScale(patch.scale),
          rotation:
            patch.rotation === undefined
              ? sticker.rotation
              : normalizeRotation(patch.rotation),
        };
      }),
    );
  }

  function handleChangeSelectedScale(scale: number) {
    if (selectedStickerId === null) return;
    handleTransformSticker(selectedStickerId, { scale });
  }

  function handleChangeSelectedRotation(rotation: number) {
    if (selectedStickerId === null) return;
    handleTransformSticker(selectedStickerId, { rotation });
  }

  function handleSelectSticker(instanceId: number | null) {
    setSelectedStickerId(instanceId);
    if (instanceId !== null) setSelectedTextId(null);
  }

  function handleSelectText(instanceId: number | null) {
    setSelectedTextId(instanceId);
    if (instanceId !== null) setSelectedStickerId(null);
  }

  function handleAddText(rawText: string) {
    const text = rawText.trim().slice(0, MAX_TEXT_LENGTH);
    if (!text || textOverlays.length >= MAX_TEXT_OVERLAYS) return;
    if (sessionLayoutId) {
      trackEvent("text_added", { layout_id: sessionLayoutId });
    }
    const placement = getTextPlacement(textOverlays.length);
    const instanceId = nextTextInstanceRef.current;
    nextTextInstanceRef.current += 1;
    setErrorMessage(null);
    setTextOverlays([
      ...textOverlays,
      {
        instanceId,
        text,
        x: placement.x,
        y: placement.y,
        color: DEFAULT_TEXT_COLOR,
        fontId: DEFAULT_TEXT_FONT,
        scale: placement.scale,
        rotation: placement.rotation,
      },
    ]);
    setSelectedTextId(instanceId);
    setSelectedStickerId(null);
  }

  function handleChangeSelectedText(nextText: string) {
    if (selectedTextId === null) return;
    const text = sanitizeText(nextText);
    setTextOverlays((current) =>
      current.map((overlay) =>
        overlay.instanceId === selectedTextId ? { ...overlay, text } : overlay,
      ),
    );
  }

  function handleChangeSelectedTextFont(fontId: TextFontId) {
    if (selectedTextId === null) return;
    setTextOverlays((current) =>
      current.map((overlay) =>
        overlay.instanceId === selectedTextId ? { ...overlay, fontId } : overlay,
      ),
    );
  }

  function handleChangeSelectedTextColor(color: string) {
    if (selectedTextId === null) return;
    setTextOverlays((current) =>
      current.map((overlay) =>
        overlay.instanceId === selectedTextId ? { ...overlay, color } : overlay,
      ),
    );
  }

  function handleRemoveSelectedText() {
    if (selectedTextId === null) return;
    setErrorMessage(null);
    setTextOverlays((current) =>
      current.filter((overlay) => overlay.instanceId !== selectedTextId),
    );
    setSelectedTextId(null);
  }

  function handleClearAllText() {
    setErrorMessage(null);
    setTextOverlays([]);
    setSelectedTextId(null);
  }

  function handleTransformText(instanceId: number, patch: TextTransformPatch) {
    setTextOverlays((current) =>
      current.map((overlay) => {
        if (overlay.instanceId !== instanceId) return overlay;
        return {
          ...overlay,
          x: patch.x ?? overlay.x,
          y: patch.y ?? overlay.y,
          scale:
            patch.scale === undefined ? overlay.scale : clampTextScale(patch.scale),
          rotation:
            patch.rotation === undefined
              ? overlay.rotation
              : clampTextRotation(patch.rotation),
        };
      }),
    );
  }

  function handleRetryRender() {
    setErrorMessage(null);
    setRenderAttempt((attempt) => attempt + 1);
  }

  function handleChangeTab(tab: EditorTab) {
    setActiveTab(tab);
    if (isMobile) window.scrollTo(0, 0);
  }

  function handleOpenShareSheet() {
    if (sessionLayoutId) {
      trackEvent("share_clicked", {
        channel: "share_menu",
        delivery: "sheet",
        layout_id: sessionLayoutId,
      });
    }
    setIsShareSheetOpen(true);
  }

  if (session === null) {
    return (
      <div className="flex flex-1 flex-col gap-8">
        {intro}
        <div
          role="status"
          className="flex items-center gap-3 border border-line border-l-4 border-l-booth-green bg-paper-warm p-6"
        >
          <Spinner />
          <p className="text-muted">Loading your shots…</p>
        </div>
      </div>
    );
  }

  const layout = getLayout(session.layoutId);
  const shots = session.shots;
  const layoutId = layout.id;

  if (shots.length < layout.shotCount) {
    return (
      <div className="flex flex-1 flex-col gap-8">
        {intro}
        <EmptyState
          title="No photos yet."
          message="Take your shots in the booth and they will show up here, ready to dress up."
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
  const selectedText =
    textOverlays.find((overlay) => overlay.instanceId === selectedTextId) ?? null;
  const frame = getFrame(frameId);
  const stripProps = {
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
  const hasEdits =
    frameId !== DEFAULT_FRAME_ID ||
    backgroundColor !== null ||
    borderColor !== null ||
    borderText.length > 0 ||
    !showBorderDate ||
    filterId !== "original" ||
    stickers.length > 0 ||
    textOverlays.length > 0;
  const layoutAspect = layout.width / layout.height;
  const isTallLayout = layoutAspect < 0.8;
  const showEnlargeLabel = layoutAspect < 0.5;
  const previewStyle = {
    "--strip-aspect": String(layoutAspect),
  } as CSSProperties;

  function getPanelProps(tab: EditorTab) {
    const base = { id: `editor-panel-${tab}` };
    if (!isMobile) return base;
    return {
      ...base,
      role: "tabpanel",
      "aria-labelledby": `editor-tab-${tab}`,
    };
  }

  function panelClassName(tab: EditorTab) {
    const isActive = activeTab === tab;
    return `${isActive ? "flex" : "hidden"} min-w-0 flex-col gap-6 md:flex ${
      tab === "frame" ? "" : "md:border-t md:border-line md:pt-6"
    }`;
  }

  return (
    <div className="flex flex-1 flex-col gap-4 pb-36 md:gap-8 md:pb-0">
      {!isPrinting && <div className="edit-reveal sr-only md:not-sr-only">{intro}</div>}
      <div
        className={
          isPrinting
            ? "flex flex-1 flex-col items-center justify-center"
            : "grid min-w-0 grid-cols-1 gap-4 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)] md:items-start md:gap-8"
        }
      >
        <div
          ref={isExpanded ? expandedOverlayRef : undefined}
          role={isExpanded ? "dialog" : undefined}
          aria-modal={isExpanded ? "true" : undefined}
          aria-label={isExpanded ? "Enlarged strip preview" : undefined}
          className={
            isPrinting
              ? "flex w-full flex-col items-center"
              : isExpanded
                ? "safe-modal fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 overflow-y-auto bg-paper"
                : "sticky top-0 z-30 -mx-4 flex min-w-0 flex-col gap-3 border-b border-ink bg-paper px-4 pb-3 pt-2 sm:-mx-6 sm:px-6 md:top-8 md:z-auto md:mx-0 md:border-0 md:bg-transparent md:px-0 md:pb-0 md:pt-0"
          }
        >
          {!isPrinting && isMobile && !isExpanded && isTallLayout && (
            <button
              ref={enlargeButtonRef}
              type="button"
              onClick={() => setIsPreviewExpanded(true)}
              aria-label="Enlarge preview"
              title="Enlarge preview"
              className={`absolute right-2 top-2 inline-flex h-11 items-center justify-center gap-1.5 rounded-[2px] border border-ink bg-paper text-xs font-semibold text-ink transition-colors duration-150 hover:bg-mint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                showEnlargeLabel ? "px-2" : "w-11"
              }`}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 shrink-0">
                <path
                  d="M6 2H2v4M10 2h4v4M6 14H2v-4M10 14h4v-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {showEnlargeLabel && <span>Enlarge</span>}
            </button>
          )}
          {isExpanded && (
            <div className="flex w-full max-w-md items-center justify-between gap-3">
              <div className="flex min-w-0 flex-col">
                <p className="font-mono text-xs uppercase tracking-widest text-booth-green">
                  Bigger preview
                </p>
                <p className="text-sm text-muted">
                  Drag, resize, or rotate your selected item.
                </p>
              </div>
              <button
                ref={collapseButtonRef}
                type="button"
                onClick={closeExpandedPreview}
                className={`${SECONDARY_BUTTON_CLASSES} shrink-0`}
              >
                Done
              </button>
            </div>
          )}
          <StripPrintSlot
            isPrinting={isPrinting}
            isExpanded={isExpanded}
            onPrintingEnd={handlePrintingEnd}
            rootRef={previewRef}
            style={previewStyle}
          >
            <PhotoStrip
              shots={shots}
              frameId={frameId}
              layoutId={layoutId}
              stickers={stickers}
              textOverlays={textOverlays}
              backgroundColor={backgroundColor}
              borderColor={borderColor}
              filterId={filterId}
              borderText={borderText}
              showBorderDate={showBorderDate}
              selectedStickerId={selectedStickerId}
              selectedTextId={selectedTextId}
              renderAttempt={renderAttempt}
              onError={setErrorMessage}
              onSelectSticker={handleSelectSticker}
              onTransformSticker={handleTransformSticker}
              onRemoveSelectedSticker={handleRemoveSelected}
              onSelectText={handleSelectText}
              onTransformText={handleTransformText}
              onRemoveSelectedText={handleRemoveSelectedText}
            />
          </StripPrintSlot>
          {!isPrinting && !isMobile && (
            <div className="edit-reveal edit-reveal-delay-1 hidden flex-col gap-3 md:flex">
              <div className="mx-auto w-full max-w-[300px] md:mx-0">
                <DownloadButton {...stripProps} />
              </div>
              <div className="mx-auto w-full max-w-[300px] md:mx-0">
                <InstagramShareButton {...stripProps} />
              </div>
              <div className="mx-auto w-full max-w-[300px] md:mx-0">
                <StripAccountActions isSignedIn={isSignedIn} {...stripProps} />
              </div>
              <p className="mx-auto w-full max-w-[300px] text-sm text-muted md:mx-0">
                Drag stickers or text to move them. Use the corner handles to resize, the top
                handle to rotate, or pinch with two fingers. Tap empty strip space to deselect.
              </p>
            </div>
          )}
        </div>
        {!isPrinting && (
          <div className="edit-reveal edit-reveal-delay-2 flex min-w-0 flex-col gap-6 md:gap-8">
            {errorMessage && (
              <ErrorNotice
                message={errorMessage}
                onRetry={handleRetryRender}
                retryLabel="Try again"
              />
            )}
            <div {...getPanelProps("frame")} className={panelClassName("frame")}>
              <section className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <p className="font-mono text-xs uppercase tracking-widest text-booth-green">
                    01 · Frame
                  </p>
                  <h2 className="text-xl font-black tracking-tight md:text-2xl">Choose a frame.</h2>
                  <p className="text-sm text-muted">
                    Pick a collection and choose a frame.
                  </p>
                </div>
                <FramePicker
                  selectedFrameId={frameId}
                  layoutId={layoutId}
                  onSelect={handleSelectFrame}
                />
              </section>
              <section className="flex flex-col gap-4 border-t border-line pt-6">
                <div className="flex flex-col gap-1">
                  <p className="font-mono text-xs uppercase tracking-widest text-booth-green">
                    02 · Colors &amp; border
                  </p>
                  <h2 className="text-xl font-black tracking-tight md:text-2xl">Tune the colors.</h2>
                  <p className="text-sm text-muted">
                    Recolorable frames accept a custom background and border color. Add a date or
                    custom wording to the border.
                  </p>
                </div>
                <FrameColorPicker
                  backgroundColor={backgroundColor}
                  borderColor={borderColor}
                  frameBackgroundColor={frame.backgroundColor}
                  frameBorderColor={frame.photoBorderColor}
                  isRecolorable={frame.recolorable}
                  onChangeBackground={handleChangeBackground}
                  onChangeBorder={handleChangeBorder}
                  onReset={handleResetColors}
                />
                <div className="border-t border-line pt-4">
                  <FrameTextControls
                    showBorderDate={showBorderDate}
                    borderText={borderText}
                    onChangeShowDate={handleChangeShowBorderDate}
                    onChangeBorderText={handleChangeBorderText}
                  />
                </div>
              </section>
            </div>
            <div {...getPanelProps("filter")} className={panelClassName("filter")}>
              <section className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <p className="font-mono text-xs uppercase tracking-widest text-booth-green">
                    03 · Filters
                  </p>
                  <h2 className="text-xl font-black tracking-tight md:text-2xl">
                    Pick a photo look.
                  </h2>
                  <p className="text-sm text-muted">
                    Apply a look to the photos only. Frames and stickers stay in color.
                  </p>
                </div>
                <FilterPicker selectedFilterId={filterId} onSelect={handleSelectFilter} />
              </section>
            </div>
            <div {...getPanelProps("stickers")} className={panelClassName("stickers")}>
              <section className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <p className="font-mono text-xs uppercase tracking-widest text-booth-green">
                    04 · Stickers
                  </p>
                  <h2 className="text-xl font-black tracking-tight md:text-2xl">
                    Add some stickers.
                  </h2>
                  <p className="text-sm text-muted">
                    Pick a set, then add stickers to your strip.
                  </p>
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
            </div>
            <div {...getPanelProps("text")} className={panelClassName("text")}>
              <section className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <p className="font-mono text-xs uppercase tracking-widest text-booth-green">
                    05 · Text
                  </p>
                  <h2 className="text-xl font-black tracking-tight md:text-2xl">Add a caption.</h2>
                  <p className="text-sm text-muted">
                    Type a note, place it anywhere on the strip, then pick a font and color.
                  </p>
                </div>
                <TextPicker
                  textOverlaysCount={textOverlays.length}
                  selectedText={selectedText}
                  onAddText={handleAddText}
                  onChangeText={handleChangeSelectedText}
                  onChangeFont={handleChangeSelectedTextFont}
                  onChangeColor={handleChangeSelectedTextColor}
                  onRemoveSelected={handleRemoveSelectedText}
                  onClearAll={handleClearAllText}
                />
              </section>
            </div>
            <div {...getPanelProps("layout")} className={panelClassName("layout")}>
              <section className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <p className="font-mono text-xs uppercase tracking-widest text-booth-green">
                    06 · Layout
                  </p>
                  <h2 className="text-xl font-black tracking-tight md:text-2xl">
                    This strip&apos;s layout.
                  </h2>
                  <p className="text-sm text-muted">
                    Want a different shape? Pick a new layout in the booth.
                  </p>
                </div>
                <EditorLayoutPanel layoutId={layoutId} />
              </section>
            </div>
            <div className="hidden flex-wrap items-center gap-3 border-t border-line pt-6 md:flex">
              <StartOverButton hasEdits={hasEdits} />
            </div>
          </div>
        )}
      </div>
      {!isPrinting && isMobile && (
        <>
          <div className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink bg-paper md:hidden">
            <EditorTabBar activeTab={activeTab} onChange={handleChangeTab} />
            <div className="safe-inline grid grid-cols-4 items-start gap-1.5 pb-2 pt-2">
              <StartOverButton hasEdits={hasEdits} compact className="w-full min-w-0" />
              {isSignedIn ? (
                <SaveToGalleryButton {...stripProps} compact />
              ) : (
                <Link
                  href="/login?next=/edit"
                  aria-label="Log in to save to gallery"
                  className={`${SECONDARY_BUTTON_COMPACT_CLASSES} w-full min-w-0`}
                >
                  Save
                </Link>
              )}
              <DownloadButton {...stripProps} compact />
              <SecondaryButton
                compact
                className="w-full min-w-0"
                onClick={handleOpenShareSheet}
              >
                Share
              </SecondaryButton>
            </div>
          </div>
          <EditorShareSheet
            isOpen={isShareSheetOpen}
            onClose={() => setIsShareSheetOpen(false)}
            isSignedIn={isSignedIn}
            {...stripProps}
          />
        </>
      )}
    </div>
  );
}
