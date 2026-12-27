import type { FrameBorder, FrameBorderPattern } from "@/lib/frame-templates/types";
import { DEFAULT_LAYOUT_ID, getLayout, type LayoutId } from "@/lib/layouts";

export const CANVAS_FORMATS = {
  strip: { width: 600, height: 1664 },
} as const;

export type CanvasSize = { width: number; height: number };

export function getCanvasSize(layoutId: LayoutId = DEFAULT_LAYOUT_ID): CanvasSize {
  const layout = getLayout(layoutId);
  return { width: layout.width, height: layout.height };
}

export function traceRect(context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) {
  context.beginPath();
  context.rect(x, y, width, height);
}

export function fillBackgroundBand(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  thickness: number,
) {
  context.beginPath();
  context.rect(0, 0, width, height);
  context.rect(thickness, thickness, width - thickness * 2, height - thickness * 2);
  context.clip("evenodd");
}

function drawRuleBorder(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  border: FrameBorder,
  colors: string[],
  unit: number,
) {
  const inset = (border.inset ?? 0.022) * width;
  const lineWidth = Math.max(1.2, (border.width ?? 0.02) * width * 0.18);
  context.save();
  context.strokeStyle = colors[0];
  context.lineWidth = lineWidth;
  context.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
  context.lineWidth = Math.max(1, lineWidth * 0.5);
  context.strokeRect(inset + lineWidth * 1.9, inset + lineWidth * 1.9, width - (inset + lineWidth * 1.9) * 2, height - (inset + lineWidth * 1.9) * 2);
  context.restore();
  void unit;
}

function drawStitchBorder(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  border: FrameBorder,
  colors: string[],
  unit: number,
) {
  const inset = (border.inset ?? 0.028) * width;
  context.save();
  context.strokeStyle = colors[0];
  context.lineWidth = 2.5 * unit;
  context.setLineDash([13 * unit, 10 * unit]);
  context.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
  context.restore();
}

function drawCheckeredBand(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  thickness: number,
  colors: string[],
) {
  context.save();
  fillBackgroundBand(context, width, height, thickness);
  const cell = Math.max(8, thickness * 0.55);
  for (let row = 0; row * cell < height; row++) {
    for (let col = 0; col * cell < width; col++) {
      context.fillStyle = (row + col) % 2 === 0 ? colors[0] : colors[1];
      context.fillRect(col * cell, row * cell, cell, cell);
    }
  }
  context.restore();
}

function drawGinghamBand(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  thickness: number,
  colors: string[],
) {
  context.save();
  fillBackgroundBand(context, width, height, thickness);
  context.fillStyle = colors[1];
  context.fillRect(0, 0, width, height);
  const cell = Math.max(10, thickness * 0.45);
  context.globalAlpha = 0.55;
  context.fillStyle = colors[0];
  for (let row = 0; row * cell < height; row++) {
    if (row % 2 === 0) context.fillRect(0, row * cell, width, cell);
  }
  for (let col = 0; col * cell < width; col++) {
    if (col % 2 === 0) context.fillRect(col * cell, 0, cell, height);
  }
  context.globalAlpha = 0.85;
  for (let row = 0; row * cell < height; row++) {
    for (let col = 0; col * cell < width; col++) {
      if (row % 2 === 0 && col % 2 === 0) context.fillRect(col * cell, row * cell, cell, cell);
    }
  }
  context.restore();
}

function drawStripedBand(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  thickness: number,
  colors: string[],
  diagonal: boolean,
  unit: number,
) {
  context.save();
  fillBackgroundBand(context, width, height, thickness);
  context.fillStyle = colors[1];
  context.fillRect(0, 0, width, height);
  context.strokeStyle = colors[0];
  context.lineWidth = thickness * 0.32;
  if (diagonal) {
    for (let x = -height; x < width + height; x += thickness * 0.64) {
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x + height, height);
      context.stroke();
    }
  } else {
    for (let x = 0; x < width; x += thickness * 0.64) {
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x, height);
      context.stroke();
    }
  }
  context.restore();
  void unit;
}

function drawPlaidBand(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  thickness: number,
  colors: string[],
) {
  context.save();
  fillBackgroundBand(context, width, height, thickness);
  context.fillStyle = colors[1];
  context.fillRect(0, 0, width, height);
  context.fillStyle = colors[0];
  context.globalAlpha = 0.45;
  const step = Math.max(12, thickness * 0.8);
  for (let x = 0; x < width; x += step) context.fillRect(x, 0, step * 0.36, height);
  for (let y = 0; y < height; y += step) context.fillRect(0, y, width, step * 0.36);
  context.globalAlpha = 0.8;
  for (let x = 0; x < width; x += step) {
    for (let y = 0; y < height; y += step) {
      context.fillRect(x, y, step * 0.36, step * 0.36);
    }
  }
  context.restore();
}

function drawDotsBand(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  thickness: number,
  colors: string[],
  unit: number,
) {
  context.save();
  fillBackgroundBand(context, width, height, thickness);
  context.fillStyle = colors[1];
  context.fillRect(0, 0, width, height);
  context.fillStyle = colors[0];
  const step = thickness * 0.75;
  const radius = thickness * 0.14;
  for (let y = step / 2; y < height; y += step) {
    for (let x = step / 2; x < width; x += step) {
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    }
  }
  context.restore();
  void unit;
}

function drawBorderPattern(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  border: FrameBorder,
  derivedColors: string[],
  unit: number,
) {
  const pattern: FrameBorderPattern = border.pattern ?? "rule";
  const colors = border.colors?.length ? border.colors : derivedColors;
  const thickness = Math.max(8, (border.width ?? 0.035) * width);
  if (pattern === "rule") drawRuleBorder(context, width, height, border, colors, unit);
  else if (pattern === "stitch") drawStitchBorder(context, width, height, border, colors, unit);
  else if (pattern === "checker") drawCheckeredBand(context, width, height, thickness, colors);
  else if (pattern === "gingham") drawGinghamBand(context, width, height, thickness, colors);
  else if (pattern === "stripes") drawStripedBand(context, width, height, thickness, colors, false, unit);
  else if (pattern === "candy") drawStripedBand(context, width, height, thickness, colors, true, unit);
  else if (pattern === "plaid") drawPlaidBand(context, width, height, thickness, colors);
  else if (pattern === "dots") drawDotsBand(context, width, height, thickness, colors, unit);
}

export function drawFrameBorder(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  border: FrameBorder,
  derivedColors: string[],
) {
  const unit = width / 600;
  if (border.kind === "pattern") {
    drawBorderPattern(context, width, height, border, derivedColors, unit);
  }
}

export function drawTextBorder(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  text: string,
  options: {
    fontFamily: string;
    fontWeight: number;
    fontSize: number;
    color: string;
    inset: number;
  },
) {
  const cleanText = text.trim();
  if (!cleanText) return;
  const pattern = `${cleanText}   ·   `;
  context.save();
  context.font = `${options.fontWeight} ${options.fontSize}px ${options.fontFamily}`;
  context.fillStyle = options.color;
  context.textBaseline = "middle";
  context.textAlign = "left";
  const textWidth = Math.max(20, context.measureText(pattern).width);
  const unit = width / 600;

  for (const y of [options.inset, height - options.inset]) {
    for (let x = -((textWidth * 0.4) % textWidth); x < width; x += textWidth) {
      context.fillText(pattern, x, y);
    }
  }
  context.save();
  context.translate(options.inset, height);
  context.rotate(-Math.PI / 2);
  for (let y = -((textWidth * 0.7) % textWidth); y < height; y += textWidth) {
    context.fillText(pattern, y, 0);
  }
  context.restore();
  context.save();
  context.translate(width - options.inset, 0);
  context.rotate(Math.PI / 2);
  for (let y = -((textWidth * 0.3) % textWidth); y < height; y += textWidth) {
    context.fillText(pattern, y, 0);
  }
  context.restore();
  context.restore();
  void unit;
}

export function drawPaperGrain(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  color: string,
  alpha = 0.14,
  unit = width / 600,
) {
  context.save();
  context.globalAlpha = alpha;
  context.fillStyle = color;
  const step = 23 * unit;
  for (let y = 0, row = 0; y < height; y += step, row++) {
    for (let x = 0, col = 0; x < width; x += step, col++) {
      const noise = Math.sin(col * 12.9898 + row * 78.233) * 43758.5453;
      const fx = noise - Math.floor(noise);
      const noise2 = Math.sin(col * 39.346 + row * 11.135) * 24634.6345;
      const fy = noise2 - Math.floor(noise2);
      context.fillRect(x + fx * step, y + fy * step, 1.4 * unit, 1.4 * unit);
    }
  }
  context.restore();
}

export function hexToRgba(hex: string, alpha: number) {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return `rgba(0, 0, 0, ${alpha})`;
  const value = Number.parseInt(match[1], 16);
  return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`;
}
