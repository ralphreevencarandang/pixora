"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { StripSelectionOverlay } from "@/components/strip-selection-overlay";
import type { FilterId } from "@/lib/filters";
import type { FrameId } from "@/lib/frames";
import { DEFAULT_LAYOUT_ID, getLayout, type LayoutId } from "@/lib/layouts";
import {
  getAngleDegrees,
  getDistance,
  normalizeRotation,
} from "@/lib/overlay-transform";
import { renderStrip } from "@/lib/stitch-strip";
import {
  MAX_STICKER_SCALE,
  MIN_STICKER_SCALE,
  STICKER_SIZE,
  clampStickerPosition,
  clampStickerScale,
  type PlacedSticker,
} from "@/lib/stickers";
import {
  DEFAULT_TEXT_ROTATION,
  DEFAULT_TEXT_SCALE,
  MAX_TEXT_SCALE,
  MIN_TEXT_SCALE,
  clampTextPosition,
  clampTextScale,
  getTextOverlayCenter,
  measureTextOverlay,
  type PlacedTextOverlay,
} from "@/lib/text-overlays";

const TEXT_HIT_PADDING = 10;
const STICKER_SELECTION_PADDING = 1.1;
const TEXT_SELECTION_PADDING = 8;
const TAP_MOVE_TOLERANCE = 6;

export type StickerTransformPatch = Partial<
  Pick<PlacedSticker, "x" | "y" | "scale" | "rotation">
>;
export type TextTransformPatch = Partial<
  Pick<PlacedTextOverlay, "x" | "y" | "scale" | "rotation">
>;

type Point = { x: number; y: number };

type DragState = {
  kind: "sticker" | "text";
  instanceId: number;
  pointerId: number;
  startNx: number;
  startNy: number;
  startItemX: number;
  startItemY: number;
};

type PinchState = {
  kind: "sticker" | "text";
  instanceId: number;
  pointerIds: [number, number];
  startDistance: number;
  startAngle: number;
  startMidX: number;
  startMidY: number;
  startX: number;
  startY: number;
  startScale: number;
  startRotation: number;
};

type PendingDeselect = {
  pointerId: number;
  startX: number;
  startY: number;
};

type PhotoStripProps = {
  shots: string[];
  frameId: FrameId;
  layoutId?: LayoutId;
  stickers: PlacedSticker[];
  textOverlays: PlacedTextOverlay[];
  backgroundColor?: string | null;
  borderColor?: string | null;
  filterId?: FilterId;
  borderText?: string | null;
  showBorderDate?: boolean;
  selectedStickerId?: number | null;
  selectedTextId?: number | null;
  renderAttempt?: number;
  onError?: (message: string | null) => void;
  onSelectSticker?: (instanceId: number | null) => void;
  onTransformSticker?: (instanceId: number, patch: StickerTransformPatch) => void;
  onRemoveSelectedSticker?: () => void;
  onSelectText?: (instanceId: number | null) => void;
  onTransformText?: (instanceId: number, patch: TextTransformPatch) => void;
  onRemoveSelectedText?: () => void;
};

export function PhotoStrip({
  shots,
  frameId,
  layoutId = DEFAULT_LAYOUT_ID,
  stickers,
  textOverlays,
  backgroundColor = null,
  borderColor = null,
  filterId = "original",
  borderText = null,
  showBorderDate = true,
  selectedStickerId = null,
  selectedTextId = null,
  renderAttempt = 0,
  onError,
  onSelectSticker,
  onTransformSticker,
  onRemoveSelectedSticker,
  onSelectText,
  onTransformText,
  onRemoveSelectedText,
}: PhotoStripProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const pinchRef = useRef<PinchState | null>(null);
  const pointersRef = useRef<Map<number, Point>>(new Map());
  const pendingDeselectRef = useRef<PendingDeselect | null>(null);
  const [hitContext] = useState<CanvasRenderingContext2D | null>(() =>
    typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d"),
  );
  const [displaySize, setDisplaySize] = useState({ width: 0, height: 0 });
  const layout = getLayout(layoutId);
  const canvasWidth = layout.width;
  const canvasHeight = layout.height;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const updateSize = () => {
      const rect = canvas.getBoundingClientRect();
      setDisplaySize((previous) =>
        Math.abs(previous.width - rect.width) < 0.5 &&
        Math.abs(previous.height - rect.height) < 0.5
          ? previous
          : { width: rect.width, height: rect.height },
      );
    };
    updateSize();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateSize);
      return () => window.removeEventListener("resize", updateSize);
    }
    const observer = new ResizeObserver(updateSize);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let isCancelled = false;
    const scratch = document.createElement("canvas");
    renderStrip(scratch, {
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
      selectedStickerId: null,
      selectedTextId: null,
    })
      .then(() => {
        if (isCancelled) return;
        const context = canvas.getContext("2d");
        if (!context) {
          onError?.("We could not build your strip. Please try again.");
          return;
        }
        canvas.width = scratch.width;
        canvas.height = scratch.height;
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.drawImage(scratch, 0, 0);
        onError?.(null);
      })
      .catch((error: unknown) => {
        if (isCancelled) return;
        console.error("Could not build the photo strip.", error);
        onError?.("We could not build your strip. Please try again.");
      });

    return () => {
      isCancelled = true;
    };
  }, [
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
    renderAttempt,
    onError,
  ]);

  function getPointerPosition(clientX: number, clientY: number) {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    return { x, y, nx: x / rect.width, ny: y / rect.height, width: rect.width, height: rect.height };
  }

  function findStickerAt(nx: number, ny: number) {
    const pixelX = nx * canvasWidth;
    const pixelY = ny * canvasHeight;
    for (let index = stickers.length - 1; index >= 0; index--) {
      const sticker = stickers[index];
      const dx = sticker.x * canvasWidth - pixelX;
      const dy = sticker.y * canvasHeight - pixelY;
      const hitRadius =
        STICKER_SIZE * (canvasWidth / 600) * (sticker.scale ?? 1) * 0.62;
      if (dx * dx + dy * dy <= hitRadius * hitRadius) return sticker;
    }
    return null;
  }

  function findTextAt(nx: number, ny: number) {
    const context = hitContext;
    if (!context) return null;
    const pixelX = nx * canvasWidth;
    const pixelY = ny * canvasHeight;
    const padding = TEXT_HIT_PADDING * (canvasWidth / 600);
    for (let index = textOverlays.length - 1; index >= 0; index--) {
      const overlay = textOverlays[index];
      if (!overlay.text.trim()) continue;
      const metrics = measureTextOverlay(context, overlay, canvasWidth);
      const center = getTextOverlayCenter(metrics, overlay, canvasWidth, canvasHeight);
      const radians = -((overlay.rotation ?? DEFAULT_TEXT_ROTATION) * Math.PI) / 180;
      const dx = pixelX - center.x;
      const dy = pixelY - center.y;
      const localX = dx * Math.cos(radians) - dy * Math.sin(radians);
      const localY = dx * Math.sin(radians) + dy * Math.cos(radians);
      if (
        Math.abs(localX) <= metrics.width / 2 + padding &&
        Math.abs(localY) <= metrics.height / 2 + padding
      ) {
        return overlay;
      }
    }
    return null;
  }

  function startPinch(pointerA: number, pointerB: number) {
    const a = pointersRef.current.get(pointerA);
    const b = pointersRef.current.get(pointerB);
    if (!a || !b) return false;
    const selectedSticker =
      selectedStickerId === null
        ? null
        : stickers.find((sticker) => sticker.instanceId === selectedStickerId);
    const selectedText =
      selectedTextId === null
        ? null
        : textOverlays.find((overlay) => overlay.instanceId === selectedTextId);
    const target = selectedSticker
      ? {
          kind: "sticker" as const,
          instanceId: selectedSticker.instanceId,
          x: selectedSticker.x,
          y: selectedSticker.y,
          scale: selectedSticker.scale,
          rotation: selectedSticker.rotation,
        }
      : selectedText
        ? {
            kind: "text" as const,
            instanceId: selectedText.instanceId,
            x: selectedText.x,
            y: selectedText.y,
            scale: selectedText.scale ?? DEFAULT_TEXT_SCALE,
            rotation: selectedText.rotation ?? DEFAULT_TEXT_ROTATION,
          }
        : null;
    if (!target) return false;
    const canvasRect = canvasRef.current?.getBoundingClientRect();
    if (!canvasRect || canvasRect.width <= 0) return false;
    pinchRef.current = {
      kind: target.kind,
      instanceId: target.instanceId,
      pointerIds: [pointerA, pointerB],
      startDistance: Math.max(8, getDistance(a.x, a.y, b.x, b.y)),
      startAngle: getAngleDegrees(a.x, a.y, b.x, b.y),
      startMidX: (a.x + b.x) / 2,
      startMidY: (a.y + b.y) / 2,
      startX: target.x,
      startY: target.y,
      startScale: target.scale,
      startRotation: target.rotation,
    };
    dragRef.current = null;
    pendingDeselectRef.current = null;
    return true;
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const position = getPointerPosition(event.clientX, event.clientY);
    if (!position) return;
    pointersRef.current.set(event.pointerId, { x: position.x, y: position.y });
    const pointerCount = pointersRef.current.size;

    if (pointerCount === 2) {
      const [firstId, secondId] = Array.from(pointersRef.current.keys());
      if (startPinch(firstId, secondId)) {
        event.preventDefault();
        for (const pointerId of pointersRef.current.keys()) {
          event.currentTarget.setPointerCapture(pointerId);
        }
        return;
      }
    }
    if (pointerCount > 1) return;

    const hitSticker = findStickerAt(position.nx, position.ny);
    if (hitSticker) {
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      dragRef.current = {
        kind: "sticker",
        instanceId: hitSticker.instanceId,
        pointerId: event.pointerId,
        startNx: position.nx,
        startNy: position.ny,
        startItemX: hitSticker.x,
        startItemY: hitSticker.y,
      };
      pendingDeselectRef.current = null;
      onSelectSticker?.(hitSticker.instanceId);
      return;
    }
    const hitText = findTextAt(position.nx, position.ny);
    if (hitText) {
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      dragRef.current = {
        kind: "text",
        instanceId: hitText.instanceId,
        pointerId: event.pointerId,
        startNx: position.nx,
        startNy: position.ny,
        startItemX: hitText.x,
        startItemY: hitText.y,
      };
      pendingDeselectRef.current = null;
      onSelectText?.(hitText.instanceId);
      return;
    }
    if (selectedStickerId !== null || selectedTextId !== null) {
      pendingDeselectRef.current = {
        pointerId: event.pointerId,
        startX: position.x,
        startY: position.y,
      };
    }
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLCanvasElement>) {
    const stored = pointersRef.current.get(event.pointerId);
    if (!stored) return;
    const position = getPointerPosition(event.clientX, event.clientY);
    if (!position) return;
    pointersRef.current.set(event.pointerId, { x: position.x, y: position.y });

    const pinch = pinchRef.current;
    if (pinch && pinch.pointerIds.includes(event.pointerId)) {
      const a = pointersRef.current.get(pinch.pointerIds[0]);
      const b = pointersRef.current.get(pinch.pointerIds[1]);
      if (!a || !b) return;
      event.preventDefault();
      const distance = getDistance(a.x, a.y, b.x, b.y);
      const angle = getAngleDegrees(a.x, a.y, b.x, b.y);
      const midX = (a.x + b.x) / 2;
      const midY = (a.y + b.y) / 2;
      const rotation = normalizeRotation(pinch.startRotation + angle - pinch.startAngle);
      const rawScale =
        pinch.startScale * (distance / pinch.startDistance);
      const rawX = pinch.startX + (midX - pinch.startMidX) / position.width;
      const rawY = pinch.startY + (midY - pinch.startMidY) / position.height;

      if (pinch.kind === "sticker") {
        const nextScale = clampStickerScale(rawScale);
        const clamped = clampStickerPosition(rawX, rawY);
        onTransformSticker?.(pinch.instanceId, {
          x: clamped.x,
          y: clamped.y,
          scale: nextScale,
          rotation,
        });
        return;
      }
      const overlay = textOverlays.find((item) => item.instanceId === pinch.instanceId);
      const context = hitContext;
      if (!overlay || !context) return;
      const nextScale = clampTextScale(rawScale);
      const nextOverlay = { ...overlay, x: rawX, y: rawY, scale: nextScale, rotation };
      const metrics = measureTextOverlay(context, nextOverlay, canvasWidth);
      const clamped = clampTextPosition(
        metrics,
        rawX,
        rawY,
        canvasWidth,
        canvasHeight,
        rotation,
      );
      onTransformText?.(pinch.instanceId, {
        x: clamped.x,
        y: clamped.y,
        scale: nextScale,
        rotation,
      });
      return;
    }

    const pending = pendingDeselectRef.current;
    if (pending && pending.pointerId === event.pointerId) {
      if (getDistance(pending.startX, pending.startY, position.x, position.y) > TAP_MOVE_TOLERANCE) {
        pendingDeselectRef.current = null;
      }
      return;
    }

    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    event.preventDefault();
    const rawX = drag.startItemX + (position.nx - drag.startNx);
    const rawY = drag.startItemY + (position.ny - drag.startNy);
    if (drag.kind === "sticker") {
      const clamped = clampStickerPosition(rawX, rawY);
      onTransformSticker?.(drag.instanceId, { x: clamped.x, y: clamped.y });
      return;
    }
    const overlay = textOverlays.find((item) => item.instanceId === drag.instanceId);
    const context = hitContext;
    if (!overlay || !context) return;
    const metrics = measureTextOverlay(context, overlay, canvasWidth);
    const clamped = clampTextPosition(
      metrics,
      rawX,
      rawY,
      canvasWidth,
      canvasHeight,
      overlay.rotation ?? DEFAULT_TEXT_ROTATION,
    );
    onTransformText?.(drag.instanceId, { x: clamped.x, y: clamped.y });
  }

  function handlePointerEnd(event: ReactPointerEvent<HTMLCanvasElement>) {
    pointersRef.current.delete(event.pointerId);
    const pinch = pinchRef.current;
    if (pinch && pinch.pointerIds.includes(event.pointerId)) {
      pinchRef.current = null;
    }
    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
    }
    const pending = pendingDeselectRef.current;
    if (pending && pending.pointerId === event.pointerId) {
      pendingDeselectRef.current = null;
      if (event.type === "pointerup") {
        onSelectSticker?.(null);
        onSelectText?.(null);
      }
    }
  }

  function nudgeOffset(event: ReactKeyboardEvent<HTMLCanvasElement>, step: number) {
    if (event.key === "ArrowLeft") return { dx: -step, dy: 0 };
    if (event.key === "ArrowRight") return { dx: step, dy: 0 };
    if (event.key === "ArrowUp") return { dx: 0, dy: -step };
    if (event.key === "ArrowDown") return { dx: 0, dy: step };
    return null;
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLCanvasElement>) {
    const isRemoveKey = event.key === "Delete" || event.key === "Backspace";
    const step = event.shiftKey ? 0.04 : 0.015;

    const selectedText =
      selectedTextId === null
        ? undefined
        : textOverlays.find((overlay) => overlay.instanceId === selectedTextId);
    if (selectedText) {
      if (isRemoveKey) {
        event.preventDefault();
        onRemoveSelectedText?.();
        return;
      }
      const offset = nudgeOffset(event, step);
      const context = hitContext;
      if (!offset || !context) return;
      event.preventDefault();
      const metrics = measureTextOverlay(context, selectedText, canvasWidth);
      const position = clampTextPosition(
        metrics,
        selectedText.x + offset.dx,
        selectedText.y + offset.dy,
        canvasWidth,
        canvasHeight,
        selectedText.rotation ?? DEFAULT_TEXT_ROTATION,
      );
      onTransformText?.(selectedText.instanceId, position);
      return;
    }

    if (selectedStickerId === null) return;
    if (isRemoveKey) {
      event.preventDefault();
      onRemoveSelectedSticker?.();
      return;
    }
    const selected = stickers.find((sticker) => sticker.instanceId === selectedStickerId);
    if (!selected) return;
    const offset = nudgeOffset(event, step);
    if (!offset) return;
    event.preventDefault();
    const position = clampStickerPosition(selected.x + offset.dx, selected.y + offset.dy);
    onTransformSticker?.(selected.instanceId, position);
  }

  const selectedSticker =
    selectedStickerId === null
      ? undefined
      : stickers.find((sticker) => sticker.instanceId === selectedStickerId);
  const selectedText =
    selectedTextId === null
      ? undefined
      : textOverlays.find((overlay) => overlay.instanceId === selectedTextId);
  const scaleToDisplay = canvasWidth > 0 ? displaySize.width / canvasWidth : 0;

  let selectionOverlay = null;
  if (displaySize.width > 0 && displaySize.height > 0) {
    if (selectedSticker) {
      const boxSize =
        STICKER_SIZE *
        (canvasWidth / 600) *
        (selectedSticker.scale ?? 1) *
        STICKER_SELECTION_PADDING *
        scaleToDisplay;
      selectionOverlay = (
        <StripSelectionOverlay
          itemKind="sticker"
          bounds={displaySize}
          frame={{
            centerX: selectedSticker.x * displaySize.width,
            centerY: selectedSticker.y * displaySize.height,
            width: boxSize,
            height: boxSize,
            rotation: selectedSticker.rotation,
          }}
          scale={selectedSticker.scale}
          minScale={MIN_STICKER_SCALE}
          maxScale={MAX_STICKER_SCALE}
          onScale={(nextScale) =>
            onTransformSticker?.(selectedSticker.instanceId, {
              scale: clampStickerScale(nextScale),
            })
          }
          onRotate={(nextRotation) =>
            onTransformSticker?.(selectedSticker.instanceId, {
              rotation: normalizeRotation(nextRotation),
            })
          }
          onDelete={() => onRemoveSelectedSticker?.()}
        />
      );
    } else if (selectedText && selectedText.text.trim() && hitContext) {
      const metrics = measureTextOverlay(hitContext, selectedText, canvasWidth);
      const center = getTextOverlayCenter(metrics, selectedText, canvasWidth, canvasHeight);
      selectionOverlay = (
        <StripSelectionOverlay
          itemKind="text"
          bounds={displaySize}
          frame={{
            centerX: center.x * scaleToDisplay,
            centerY: center.y * scaleToDisplay,
            width: metrics.width * scaleToDisplay + TEXT_SELECTION_PADDING,
            height: metrics.height * scaleToDisplay + TEXT_SELECTION_PADDING,
            rotation: selectedText.rotation ?? DEFAULT_TEXT_ROTATION,
          }}
          scale={selectedText.scale ?? DEFAULT_TEXT_SCALE}
          minScale={MIN_TEXT_SCALE}
          maxScale={MAX_TEXT_SCALE}
          onScale={(nextScale) =>
            onTransformText?.(selectedText.instanceId, {
              scale: clampTextScale(nextScale),
            })
          }
          onRotate={(nextRotation) =>
            onTransformText?.(selectedText.instanceId, {
              rotation: normalizeRotation(nextRotation),
            })
          }
          onDelete={() => onRemoveSelectedText?.()}
        />
      );
    }
  }

  return (
    <div className="relative w-full touch-none select-none">
      <canvas
        ref={canvasRef}
        width={canvasWidth}
        height={canvasHeight}
        role="img"
        tabIndex={0}
        aria-label={`Your ${layout.name} preview. Drag a sticker or text to move it. Use the handles to resize, rotate, or delete the selected item, or pinch with two fingers. Arrow keys nudge the selected item and Delete removes it.`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onContextMenu={(event) => event.preventDefault()}
        onKeyDown={handleKeyDown}
        className="block h-auto w-full cursor-grab touch-none select-none rounded-[2px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink active:cursor-grabbing"
      >
        Your {layout.name}.
      </canvas>
      {selectionOverlay}
    </div>
  );
}
