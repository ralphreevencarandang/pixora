"use client";

import {
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  clampNumber,
  getAngleDegrees,
  getDistance,
  normalizeRotation,
} from "@/lib/overlay-transform";

const CORNER_OUTSET = 12;
const TOOL_OUTSET = 58;
const KEY_SCALE_STEP = 0.05;
const KEY_SCALE_STEP_LARGE = 0.15;
const KEY_ROTATE_STEP = 5;
const KEY_ROTATE_STEP_LARGE = 15;

type CornerKey = "nw" | "ne" | "se" | "sw";

const CORNERS: { key: CornerKey; sx: -1 | 1; sy: -1 | 1; label: string }[] = [
  { key: "nw", sx: -1, sy: -1, label: "top left" },
  { key: "ne", sx: 1, sy: -1, label: "top right" },
  { key: "se", sx: 1, sy: 1, label: "bottom right" },
  { key: "sw", sx: -1, sy: 1, label: "bottom left" },
];

export type SelectionFrame = {
  centerX: number;
  centerY: number;
  width: number;
  height: number;
  rotation: number;
};

type HandleGesture =
  | {
      kind: "resize";
      pointerId: number;
      centerX: number;
      centerY: number;
      startDistance: number;
      startScale: number;
    }
  | {
      kind: "rotate";
      pointerId: number;
      centerX: number;
      centerY: number;
      startAngle: number;
      startRotation: number;
    };

type StripSelectionOverlayProps = {
  frame: SelectionFrame;
  bounds: { width: number; height: number };
  itemKind: "sticker" | "text";
  scale: number;
  minScale: number;
  maxScale: number;
  onScale: (scale: number) => void;
  onRotate: (rotation: number) => void;
  onDelete: () => void;
};

type Point = { x: number; y: number };

function RotateIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
      <path
        d="M19 12a7 7 0 1 1-2.05-4.95"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M19 5v4h-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
      <path
        d="M6 6l12 12M18 6L6 18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function StripSelectionOverlay({
  frame,
  bounds,
  itemKind,
  scale,
  minScale,
  maxScale,
  onScale,
  onRotate,
  onDelete,
}: StripSelectionOverlayProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const gestureRef = useRef<HandleGesture | null>(null);
  const itemName = itemKind === "sticker" ? "sticker" : "text";

  function clampToBounds(point: Point): Point {
    return {
      x: clampNumber(point.x, 0, bounds.width),
      y: clampNumber(point.y, 0, bounds.height),
    };
  }

  function getLocalPoint(event: ReactPointerEvent<HTMLElement>): Point | null {
    const root = rootRef.current;
    if (!root) return null;
    const rect = root.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  const radians = (frame.rotation * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);

  function toWrapperPoint(localX: number, localY: number): Point {
    return clampToBounds({
      x: frame.centerX + localX * cos - localY * sin,
      y: frame.centerY + localX * sin + localY * cos,
    });
  }

  const rotatePoint = toWrapperPoint(0, -(frame.height / 2 + TOOL_OUTSET));
  const deletePoint = toWrapperPoint(0, frame.height / 2 + TOOL_OUTSET);
  const topEdgePoint = toWrapperPoint(0, -frame.height / 2);
  const bottomEdgePoint = toWrapperPoint(0, frame.height / 2);

  function handleResizeDown(event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const point = getLocalPoint(event);
    if (!point) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    gestureRef.current = {
      kind: "resize",
      pointerId: event.pointerId,
      centerX: frame.centerX,
      centerY: frame.centerY,
      startDistance: Math.max(8, getDistance(frame.centerX, frame.centerY, point.x, point.y)),
      startScale: scale,
    };
  }

  function handleRotateDown(event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const point = getLocalPoint(event);
    if (!point) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    gestureRef.current = {
      kind: "rotate",
      pointerId: event.pointerId,
      centerX: frame.centerX,
      centerY: frame.centerY,
      startAngle: getAngleDegrees(frame.centerX, frame.centerY, point.x, point.y),
      startRotation: frame.rotation,
    };
  }

  function handleHandleMove(event: ReactPointerEvent<HTMLButtonElement>) {
    const gesture = gestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    const point = getLocalPoint(event);
    if (!point) return;
    event.preventDefault();
    if (gesture.kind === "resize") {
      const distance = getDistance(gesture.centerX, gesture.centerY, point.x, point.y);
      const nextScale = clampNumber(
        gesture.startScale * (distance / gesture.startDistance),
        minScale,
        maxScale,
      );
      onScale(nextScale);
      return;
    }
    const angle = getAngleDegrees(gesture.centerX, gesture.centerY, point.x, point.y);
    onRotate(normalizeRotation(gesture.startRotation + angle - gesture.startAngle));
  }

  function handleHandleEnd(event: ReactPointerEvent<HTMLButtonElement>) {
    if (gestureRef.current?.pointerId !== event.pointerId) return;
    gestureRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function handleResizeKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>) {
    const step = event.shiftKey ? KEY_SCALE_STEP_LARGE : KEY_SCALE_STEP;
    let delta = 0;
    if (event.key === "ArrowUp" || event.key === "ArrowRight") delta = step;
    if (event.key === "ArrowDown" || event.key === "ArrowLeft") delta = -step;
    if (delta === 0) return;
    event.preventDefault();
    onScale(clampNumber(scale + delta, minScale, maxScale));
  }

  function handleRotateKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>) {
    const step = event.shiftKey ? KEY_ROTATE_STEP_LARGE : KEY_ROTATE_STEP;
    let delta = 0;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") delta = step;
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") delta = -step;
    if (delta === 0) return;
    event.preventDefault();
    onRotate(normalizeRotation(frame.rotation + delta));
  }

  const boxTransform = `translate(-50%, -50%) rotate(${frame.rotation}deg)`;

  return (
    <div
      ref={rootRef}
      className="pointer-events-none absolute inset-0 z-10 touch-none select-none"
    >
      <svg
        aria-hidden="true"
        width={bounds.width}
        height={bounds.height}
        className="pointer-events-none absolute inset-0 overflow-visible"
      >
        <line
          x1={topEdgePoint.x}
          y1={topEdgePoint.y}
          x2={rotatePoint.x}
          y2={rotatePoint.y}
          stroke="var(--ink)"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
        <line
          x1={bottomEdgePoint.x}
          y1={bottomEdgePoint.y}
          x2={deletePoint.x}
          y2={deletePoint.y}
          stroke="var(--ink)"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
      </svg>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute border border-dashed border-accent"
        style={{
          left: frame.centerX,
          top: frame.centerY,
          width: frame.width,
          height: frame.height,
          transform: boxTransform,
        }}
      />

      {CORNERS.map((corner) => {
        const point = toWrapperPoint(
          corner.sx * (frame.width / 2 + CORNER_OUTSET),
          corner.sy * (frame.height / 2 + CORNER_OUTSET),
        );
        return (
          <button
            key={corner.key}
            type="button"
            aria-label={`Resize ${itemName} from ${corner.label} corner`}
            onPointerDown={handleResizeDown}
            onPointerMove={handleHandleMove}
            onPointerUp={handleHandleEnd}
            onPointerCancel={handleHandleEnd}
            onLostPointerCapture={handleHandleEnd}
            onKeyDown={handleResizeKeyDown}
            onContextMenu={(event) => event.preventDefault()}
            className="pointer-events-auto absolute flex size-11 -translate-x-1/2 -translate-y-1/2 touch-none select-none items-center justify-center rounded-[2px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            style={{ left: point.x, top: point.y }}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none block size-3.5 rounded-[2px] border border-ink bg-paper"
            />
          </button>
        );
      })}

      <button
        type="button"
        aria-label={`Rotate ${itemName}. Drag, or use the left and right arrow keys`}
        onPointerDown={handleRotateDown}
        onPointerMove={handleHandleMove}
        onPointerUp={handleHandleEnd}
        onPointerCancel={handleHandleEnd}
        onLostPointerCapture={handleHandleEnd}
        onKeyDown={handleRotateKeyDown}
        onContextMenu={(event) => event.preventDefault()}
        className="pointer-events-auto absolute flex size-11 -translate-x-1/2 -translate-y-1/2 touch-none select-none items-center justify-center rounded-[2px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        style={{ left: rotatePoint.x, top: rotatePoint.y }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none flex size-7 items-center justify-center rounded-[2px] border border-ink bg-booth-green text-booth-green-ink"
        >
          <RotateIcon />
        </span>
      </button>

      <button
        type="button"
        aria-label={`Delete ${itemName}`}
        onClick={onDelete}
        onContextMenu={(event) => event.preventDefault()}
        className="pointer-events-auto absolute flex size-11 -translate-x-1/2 -translate-y-1/2 touch-none select-none items-center justify-center rounded-[2px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        style={{ left: deletePoint.x, top: deletePoint.y }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none flex size-7 items-center justify-center rounded-[2px] border border-ink bg-accent text-accent-ink"
        >
          <DeleteIcon />
        </span>
      </button>
    </div>
  );
}
