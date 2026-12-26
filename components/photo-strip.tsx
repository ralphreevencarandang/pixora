"use client";

import {
  useEffect,
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type { FilterId } from "@/lib/filters";
import { getCanvasSize } from "@/lib/frame-templates/patterns";
import type { CanvasFormat } from "@/lib/frame-templates/types";
import type { FrameId } from "@/lib/frames";
import { renderStrip } from "@/lib/stitch-strip";
import { STICKER_SIZE, type PlacedSticker } from "@/lib/stickers";
import {
  clampTextPosition,
  getTextOverlayCenter,
  measureTextOverlay,
  type PlacedTextOverlay,
} from "@/lib/text-overlays";

const STICKER_MIN_X = 0.08;
const STICKER_MAX_X = 0.92;
const STICKER_MIN_Y = 0.04;
const STICKER_MAX_Y = 0.96;
const TEXT_HIT_PADDING = 10;

type DragTarget = {
  kind: "sticker" | "text";
  instanceId: number;
  pointerId: number;
};

type PhotoStripProps = {
  shots: string[];
  frameId: FrameId;
  stickers: PlacedSticker[];
  textOverlays: PlacedTextOverlay[];
  backgroundColor?: string | null;
  borderColor?: string | null;
  filterId?: FilterId;
  canvasFormat?: CanvasFormat;
  borderText?: string | null;
  showBorderDate?: boolean;
  selectedStickerId?: number | null;
  selectedTextId?: number | null;
  renderAttempt?: number;
  onError?: (message: string | null) => void;
  onSelectSticker?: (instanceId: number | null) => void;
  onMoveSticker?: (instanceId: number, x: number, y: number) => void;
  onRemoveSelectedSticker?: () => void;
  onSelectText?: (instanceId: number | null) => void;
  onMoveText?: (instanceId: number, x: number, y: number) => void;
  onRemoveSelectedText?: () => void;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function PhotoStrip({
  shots,
  frameId,
  stickers,
  textOverlays,
  backgroundColor = null,
  borderColor = null,
  filterId = "original",
  canvasFormat = "strip",
  borderText = null,
  showBorderDate = true,
  selectedStickerId = null,
  selectedTextId = null,
  renderAttempt = 0,
  onError,
  onSelectSticker,
  onMoveSticker,
  onRemoveSelectedSticker,
  onSelectText,
  onMoveText,
  onRemoveSelectedText,
}: PhotoStripProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<DragTarget | null>(null);
  const hitContextRef = useRef<CanvasRenderingContext2D | null>(null);
  const { width: canvasWidth, height: canvasHeight } = getCanvasSize(canvasFormat);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let isCancelled = false;
    const scratch = document.createElement("canvas");
    renderStrip(scratch, {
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
      selectedStickerId,
      selectedTextId,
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
    stickers,
    textOverlays,
    backgroundColor,
    borderColor,
    filterId,
    canvasFormat,
    borderText,
    showBorderDate,
    selectedStickerId,
    selectedTextId,
    renderAttempt,
    onError,
  ]);

  function getNormalizedPoint(clientX: number, clientY: number) {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) / rect.width,
      y: (clientY - rect.top) / rect.height,
    };
  }

  function getHitContext() {
    if (!hitContextRef.current) {
      hitContextRef.current = document.createElement("canvas").getContext("2d");
    }
    return hitContextRef.current;
  }

  function findStickerAt(x: number, y: number) {
    const pixelX = x * canvasWidth;
    const pixelY = y * canvasHeight;
    for (let index = stickers.length - 1; index >= 0; index--) {
      const sticker = stickers[index];
      const dx = sticker.x * canvasWidth - pixelX;
      const dy = sticker.y * canvasHeight - pixelY;
      const hitRadius = STICKER_SIZE * (canvasWidth / 600) * (sticker.scale ?? 1) * 0.62;
      if (dx * dx + dy * dy <= hitRadius * hitRadius) return sticker;
    }
    return null;
  }

  function findTextAt(x: number, y: number) {
    const context = getHitContext();
    if (!context) return null;
    const pixelX = x * canvasWidth;
    const pixelY = y * canvasHeight;
    for (let index = textOverlays.length - 1; index >= 0; index--) {
      const overlay = textOverlays[index];
      if (!overlay.text.trim()) continue;
      const metrics = measureTextOverlay(context, overlay, canvasWidth);
      const center = getTextOverlayCenter(metrics, overlay, canvasWidth, canvasHeight);
      const dx = center.x - pixelX;
      const dy = center.y - pixelY;
      if (
        Math.abs(dx) <= metrics.width / 2 + TEXT_HIT_PADDING &&
        Math.abs(dy) <= metrics.height / 2 + TEXT_HIT_PADDING
      ) {
        return overlay;
      }
    }
    return null;
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLCanvasElement>) {
    const point = getNormalizedPoint(event.clientX, event.clientY);
    const hitSticker = findStickerAt(point.x, point.y);
    if (hitSticker) {
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      dragRef.current = {
        kind: "sticker",
        instanceId: hitSticker.instanceId,
        pointerId: event.pointerId,
      };
      onSelectSticker?.(hitSticker.instanceId);
      return;
    }
    const hitText = findTextAt(point.x, point.y);
    if (hitText) {
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      dragRef.current = {
        kind: "text",
        instanceId: hitText.instanceId,
        pointerId: event.pointerId,
      };
      onSelectText?.(hitText.instanceId);
      return;
    }
    onSelectSticker?.(null);
    onSelectText?.(null);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLCanvasElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const point = getNormalizedPoint(event.clientX, event.clientY);
    if (drag.kind === "sticker") {
      onMoveSticker?.(
        drag.instanceId,
        clamp(point.x, STICKER_MIN_X, STICKER_MAX_X),
        clamp(point.y, STICKER_MIN_Y, STICKER_MAX_Y),
      );
      return;
    }
    const overlay = textOverlays.find((item) => item.instanceId === drag.instanceId);
    const context = getHitContext();
    if (!overlay || !context) return;
    const metrics = measureTextOverlay(context, overlay, canvasWidth);
    const position = clampTextPosition(metrics, point.x, point.y, canvasWidth, canvasHeight);
    onMoveText?.(drag.instanceId, position.x, position.y);
  }

  function handlePointerEnd(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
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
      const context = getHitContext();
      if (!offset || !context) return;
      event.preventDefault();
      const metrics = measureTextOverlay(context, selectedText, canvasWidth);
      const position = clampTextPosition(
        metrics,
        selectedText.x + offset.dx,
        selectedText.y + offset.dy,
        canvasWidth,
        canvasHeight,
      );
      onMoveText?.(selectedText.instanceId, position.x, position.y);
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
    onMoveSticker?.(
      selected.instanceId,
      clamp(selected.x + offset.dx, STICKER_MIN_X, STICKER_MAX_X),
      clamp(selected.y + offset.dy, STICKER_MIN_Y, STICKER_MAX_Y),
    );
  }

  return (
    <canvas
      ref={canvasRef}
      width={canvasWidth}
      height={canvasHeight}
      role="img"
      tabIndex={0}
      aria-label="Your four-shot photo strip preview. Drag a sticker or text to move it, or use arrow keys to move the selected item and Delete to remove it."
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onKeyDown={handleKeyDown}
      className="block h-auto w-full cursor-grab touch-none select-none rounded-[2px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink active:cursor-grabbing"
    >
      Your four-shot photo strip.
    </canvas>
  );
}
