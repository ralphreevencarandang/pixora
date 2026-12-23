"use client";

import {
  useEffect,
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type { FilterId } from "@/lib/filters";
import type { FrameId } from "@/lib/frames";
import { renderStrip, STRIP_HEIGHT, STRIP_WIDTH } from "@/lib/stitch-strip";
import { STICKER_SIZE, type PlacedSticker } from "@/lib/stickers";

const STICKER_MIN_X = 0.08;
const STICKER_MAX_X = 0.92;
const STICKER_MIN_Y = 0.04;
const STICKER_MAX_Y = 0.96;

type PhotoStripProps = {
  shots: string[];
  frameId: FrameId;
  stickers: PlacedSticker[];
  backgroundColor?: string | null;
  borderColor?: string | null;
  filterId?: FilterId;
  selectedStickerId?: number | null;
  renderAttempt?: number;
  onError?: (message: string | null) => void;
  onSelectSticker?: (instanceId: number | null) => void;
  onMoveSticker?: (instanceId: number, x: number, y: number) => void;
  onRemoveSelected?: () => void;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function PhotoStrip({
  shots,
  frameId,
  stickers,
  backgroundColor = null,
  borderColor = null,
  filterId = "original",
  selectedStickerId = null,
  renderAttempt = 0,
  onError,
  onSelectSticker,
  onMoveSticker,
  onRemoveSelected,
}: PhotoStripProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{ instanceId: number; pointerId: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let isCancelled = false;
    const scratch = document.createElement("canvas");
    renderStrip(scratch, {
      shots,
      frameId,
      stickers,
      backgroundColor,
      borderColor,
      filterId,
      selectedStickerId,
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
    backgroundColor,
    borderColor,
    filterId,
    selectedStickerId,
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

  function findStickerAt(x: number, y: number) {
    const pixelX = x * STRIP_WIDTH;
    const pixelY = y * STRIP_HEIGHT;
    for (let index = stickers.length - 1; index >= 0; index--) {
      const sticker = stickers[index];
      const dx = sticker.x * STRIP_WIDTH - pixelX;
      const dy = sticker.y * STRIP_HEIGHT - pixelY;
      const hitRadius = STICKER_SIZE * (sticker.scale ?? 1) * 0.62;
      if (dx * dx + dy * dy <= hitRadius * hitRadius) return sticker;
    }
    return null;
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLCanvasElement>) {
    const point = getNormalizedPoint(event.clientX, event.clientY);
    const hit = findStickerAt(point.x, point.y);
    if (!hit) {
      onSelectSticker?.(null);
      return;
    }
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { instanceId: hit.instanceId, pointerId: event.pointerId };
    onSelectSticker?.(hit.instanceId);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLCanvasElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const point = getNormalizedPoint(event.clientX, event.clientY);
    onMoveSticker?.(
      drag.instanceId,
      clamp(point.x, STICKER_MIN_X, STICKER_MAX_X),
      clamp(point.y, STICKER_MIN_Y, STICKER_MAX_Y),
    );
  }

  function handlePointerEnd(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
    }
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLCanvasElement>) {
    if (selectedStickerId === null) return;
    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      onRemoveSelected?.();
      return;
    }

    const step = event.shiftKey ? 0.04 : 0.015;
    const selected = stickers.find((sticker) => sticker.instanceId === selectedStickerId);
    if (!selected) return;

    let dx = 0;
    let dy = 0;
    if (event.key === "ArrowLeft") dx = -step;
    else if (event.key === "ArrowRight") dx = step;
    else if (event.key === "ArrowUp") dy = -step;
    else if (event.key === "ArrowDown") dy = step;
    else return;

    event.preventDefault();
    onMoveSticker?.(
      selected.instanceId,
      clamp(selected.x + dx, STICKER_MIN_X, STICKER_MAX_X),
      clamp(selected.y + dy, STICKER_MIN_Y, STICKER_MAX_Y),
    );
  }

  return (
    <canvas
      ref={canvasRef}
      width={STRIP_WIDTH}
      height={STRIP_HEIGHT}
      role="img"
      tabIndex={0}
      aria-label="Your four-shot photo strip preview. Drag a sticker to move it, or use arrow keys to move the selected sticker and Delete to remove it."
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
