"use client";

import { useEffect, useRef } from "react";
import { renderTemplatePreview } from "@/lib/frame-templates/engine";
import { drawFrame, getFrame, type FrameId } from "@/lib/frames";
import { PALETTE } from "@/lib/palette";
import { STRIP_HEIGHT, STRIP_LAYOUT, STRIP_WIDTH } from "@/lib/stitch-strip";

const PREVIEW_SIZE = 240;
const CROP_SIZE = 260;

function drawLegacyPreview(canvas: HTMLCanvasElement, frameId: FrameId) {
  const context = canvas.getContext("2d");
  if (!context) return;

  const frame = getFrame(frameId);
  canvas.width = PREVIEW_SIZE;
  canvas.height = PREVIEW_SIZE;
  context.save();
  context.scale(PREVIEW_SIZE / CROP_SIZE, PREVIEW_SIZE / CROP_SIZE);
  drawFrame(context, STRIP_WIDTH, STRIP_HEIGHT, frame);

  const photoX = STRIP_LAYOUT.sideInset;
  const photoY = STRIP_LAYOUT.paddingTop;
  const photoWidth = STRIP_LAYOUT.photoWidth;
  const photoHeight = STRIP_LAYOUT.photoHeight;
  const isDark = frame.backgroundColor === PALETTE.ink;

  if (isDark) context.globalAlpha = 0.45;
  context.fillStyle = isDark ? PALETTE.muted : PALETTE.line;
  context.fillRect(photoX, photoY, photoWidth, photoHeight);
  context.globalAlpha = 1;
  context.strokeStyle = frame.photoBorderColor;
  context.lineWidth = 3;
  context.strokeRect(photoX + 1.5, photoY + 1.5, photoWidth - 3, photoHeight - 3);
  context.restore();
}

type FramePreviewProps = {
  frameId: FrameId;
  className?: string;
};

export function FramePreview({ frameId, className = "" }: FramePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const frame = getFrame(frameId);
    if (frame.template) {
      void renderTemplatePreview(canvas, frame.template);
      return;
    }
    drawLegacyPreview(canvas, frameId);
  }, [frameId]);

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
