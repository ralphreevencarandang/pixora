"use client";

import { useEffect, useRef } from "react";
import { renderTemplatePreview } from "@/lib/frame-templates/engine";
import { drawFrame, getFrame, type FrameId } from "@/lib/frames";
import { DEFAULT_LAYOUT_ID, getLayout, type LayoutId } from "@/lib/layouts";
import { PALETTE } from "@/lib/palette";

const PREVIEW_SIZE = 240;
const CROP_SIZE = 260;

function drawLegacyPreview(canvas: HTMLCanvasElement, frameId: FrameId, layoutId: LayoutId) {
  const context = canvas.getContext("2d");
  if (!context) return;

  const frame = getFrame(frameId);
  const layout = getLayout(layoutId);

  if (layout.id === "strip-4") {
    canvas.width = PREVIEW_SIZE;
    canvas.height = PREVIEW_SIZE;
    context.save();
    context.scale(PREVIEW_SIZE / CROP_SIZE, PREVIEW_SIZE / CROP_SIZE);
    drawFrame(context, layout.width, layout.height, frame);

    const firstSlot = layout.slots[0];
    const isDark = frame.backgroundColor === PALETTE.ink;
    if (isDark) context.globalAlpha = 0.45;
    context.fillStyle = isDark ? PALETTE.muted : PALETTE.line;
    context.fillRect(firstSlot.x, firstSlot.y, firstSlot.width, firstSlot.height);
    context.globalAlpha = 1;
    context.strokeStyle = frame.photoBorderColor;
    context.lineWidth = 3;
    context.strokeRect(
      firstSlot.x + 1.5,
      firstSlot.y + 1.5,
      firstSlot.width - 3,
      firstSlot.height - 3,
    );
    context.restore();
    return;
  }

  const width = PREVIEW_SIZE;
  const height = Math.round((width * layout.height) / layout.width);
  canvas.width = width;
  canvas.height = height;
  context.save();
  context.scale(width / layout.width, height / layout.height);
  drawFrame(context, layout.width, layout.height, frame);

  const isDark = frame.backgroundColor === PALETTE.ink;
  if (isDark) context.globalAlpha = 0.45;
  context.fillStyle = isDark ? PALETTE.muted : PALETTE.line;
  layout.slots.forEach((slot) => {
    context.fillRect(slot.x, slot.y, slot.width, slot.height);
  });
  context.globalAlpha = 1;
  context.strokeStyle = frame.photoBorderColor;
  context.lineWidth = 3;
  layout.slots.forEach((slot) => {
    context.strokeRect(slot.x + 1.5, slot.y + 1.5, slot.width - 3, slot.height - 3);
  });
  context.restore();
}

type FramePreviewProps = {
  frameId: FrameId;
  layoutId?: LayoutId;
  className?: string;
};

export function FramePreview({
  frameId,
  layoutId = DEFAULT_LAYOUT_ID,
  className = "",
}: FramePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const frame = getFrame(frameId);
    if (frame.template) {
      void renderTemplatePreview(canvas, frame.template, layoutId);
      return;
    }
    drawLegacyPreview(canvas, frameId, layoutId);
  }, [frameId, layoutId]);

  return (
    <canvas
      ref={canvasRef}
      width={PREVIEW_SIZE}
      height={PREVIEW_SIZE}
      aria-hidden="true"
      className={`block ${className}`}
    />
  );
}
