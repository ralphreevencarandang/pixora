import type { ColorPreset } from "@/lib/frame-colors";
import { clampNumber, normalizeRotation } from "@/lib/overlay-transform";
import { PALETTE } from "@/lib/palette";

export type TextFontId = "poster" | "clean" | "mono";

export type TextFont = {
  id: TextFontId;
  name: string;
  cssVar: string;
  fallback: string;
  weight: number;
};

export const TEXT_FONTS: TextFont[] = [
  {
    id: "poster",
    name: "Poster",
    cssVar: "--font-inter-tight",
    fallback: "Arial, sans-serif",
    weight: 900,
  },
  {
    id: "clean",
    name: "Clean",
    cssVar: "--font-inter",
    fallback: "Arial, Helvetica, sans-serif",
    weight: 600,
  },
  {
    id: "mono",
    name: "Mono",
    cssVar: "--font-geist-mono",
    fallback: "monospace",
    weight: 600,
  },
];

export const TEXT_FONT_BY_ID: Record<TextFontId, TextFont> = {
  poster: TEXT_FONTS[0],
  clean: TEXT_FONTS[1],
  mono: TEXT_FONTS[2],
};

export const TEXT_COLOR_PRESETS: ColorPreset[] = [
  { name: "Paper", value: "#FFFFFF" },
  { name: "Ink", value: "#1A1A1A" },
  { name: "Accent", value: "#D93A2B" },
  { name: "Green", value: "#1E5B46" },
  { name: "Cream", value: "#F3EBDD" },
  { name: "Muted", value: "#6B6B6B" },
];

export const DEFAULT_TEXT_FONT: TextFontId = "poster";
export const DEFAULT_TEXT_COLOR = PALETTE.paper;

export const MAX_TEXT_OVERLAYS = 5;
export const MAX_TEXT_LENGTH = 40;
export const TEXT_BASE_SIZE = 36;
export const MIN_TEXT_SCALE = 0.5;
export const MAX_TEXT_SCALE = 3;
export const DEFAULT_TEXT_SCALE = 1;
export const DEFAULT_TEXT_ROTATION = 0;
const TEXT_SIDE_MARGIN = 28;
const TEXT_EDGE_INSET = 12;
const TEXT_MIN_FONT_SIZE = 14;

export type PlacedTextOverlay = {
  instanceId: number;
  text: string;
  x: number;
  y: number;
  color: string;
  fontId: TextFontId;
  /** Size ratio of the base fitted font size (0.5–3). */
  scale?: number;
  /** Rotation in degrees, wrapped to -180..180. */
  rotation?: number;
};

const TEXT_PLACEMENTS = [
  { x: 0.5, y: 0.5 },
  { x: 0.5, y: 0.24 },
  { x: 0.5, y: 0.76 },
  { x: 0.5, y: 0.14 },
  { x: 0.5, y: 0.86 },
];

export function getTextPlacement(index: number) {
  return { ...TEXT_PLACEMENTS[index % TEXT_PLACEMENTS.length], scale: DEFAULT_TEXT_SCALE, rotation: DEFAULT_TEXT_ROTATION };
}

export function clampTextScale(scale: number) {
  return clampNumber(Number.isFinite(scale) ? scale : DEFAULT_TEXT_SCALE, MIN_TEXT_SCALE, MAX_TEXT_SCALE);
}

export function clampTextRotation(rotation: number) {
  return normalizeRotation(rotation);
}

export function sanitizeText(value: string) {
  return value.replace(/[\r\n]+/g, " ").slice(0, MAX_TEXT_LENGTH);
}

export function resolveTextFontFamily(fontId: TextFontId) {
  const font = TEXT_FONT_BY_ID[fontId];
  if (typeof window === "undefined") return font.fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(font.cssVar).trim();
  return value ? `${value}, ${font.fallback}` : font.fallback;
}

function applyTextFont(
  context: CanvasRenderingContext2D,
  overlay: PlacedTextOverlay,
  family: string,
  fontSize: number,
) {
  const font = TEXT_FONT_BY_ID[overlay.fontId];
  context.font = `${font.weight} ${fontSize}px ${family}`;
}

export type TextOverlayMetrics = {
  width: number;
  height: number;
  fontSize: number;
};

export function measureTextOverlay(
  context: CanvasRenderingContext2D,
  overlay: PlacedTextOverlay,
  stripWidth: number,
): TextOverlayMetrics {
  const family = resolveTextFontFamily(overlay.fontId);
  const text = overlay.text.trim() || " ";
  const scale = Math.max(0.5, stripWidth / 600);
  const minFontSize = TEXT_MIN_FONT_SIZE * scale;
  const maxWidth = stripWidth - TEXT_SIDE_MARGIN * 2;
  let baseFontSize = TEXT_BASE_SIZE * scale;
  applyTextFont(context, overlay, family, baseFontSize);
  const naturalWidth = context.measureText(text).width;
  if (naturalWidth > maxWidth) {
    baseFontSize = Math.max(minFontSize, (baseFontSize * maxWidth) / naturalWidth);
  }

  const userScale = clampTextScale(overlay.scale ?? DEFAULT_TEXT_SCALE);
  let fontSize = baseFontSize * userScale;
  applyTextFont(context, overlay, family, fontSize);
  const scaledWidth = context.measureText(text).width;
  if (scaledWidth > maxWidth) {
    fontSize = Math.max(minFontSize, (fontSize * maxWidth) / scaledWidth);
    applyTextFont(context, overlay, family, fontSize);
  }
  return {
    width: context.measureText(text).width,
    height: fontSize * 1.08,
    fontSize,
  };
}

export function clampTextPosition(
  metrics: TextOverlayMetrics,
  x: number,
  y: number,
  stripWidth: number,
  stripHeight: number,
  rotationDegrees = 0,
) {
  const radians = (rotationDegrees * Math.PI) / 180;
  const cos = Math.abs(Math.cos(radians));
  const sin = Math.abs(Math.sin(radians));
  const rotatedWidth = metrics.width * cos + metrics.height * sin;
  const rotatedHeight = metrics.width * sin + metrics.height * cos;
  const halfWidth = Math.min(rotatedWidth / 2, stripWidth / 2 - TEXT_EDGE_INSET);
  const halfHeight = Math.min(rotatedHeight / 2, stripHeight / 2 - TEXT_EDGE_INSET);
  const minX = (halfWidth + TEXT_EDGE_INSET) / stripWidth;
  const minY = (halfHeight + TEXT_EDGE_INSET) / stripHeight;
  return {
    x: Math.min(1 - minX, Math.max(minX, x)),
    y: Math.min(1 - minY, Math.max(minY, y)),
  };
}

export function getTextOverlayCenter(
  metrics: TextOverlayMetrics,
  overlay: PlacedTextOverlay,
  stripWidth: number,
  stripHeight: number,
) {
  const clamped = clampTextPosition(
    metrics,
    overlay.x,
    overlay.y,
    stripWidth,
    stripHeight,
    overlay.rotation ?? DEFAULT_TEXT_ROTATION,
  );
  return { x: clamped.x * stripWidth, y: clamped.y * stripHeight };
}

function drawTextSelectionBox(
  context: CanvasRenderingContext2D,
  metrics: TextOverlayMetrics,
) {
  const padX = 12;
  const padY = 8;
  const x = -metrics.width / 2 - padX;
  const y = -metrics.height / 2 - padY;
  const width = metrics.width + padX * 2;
  const height = metrics.height + padY * 2;
  context.save();
  context.setLineDash([9, 7]);
  context.strokeStyle = PALETTE.paper;
  context.lineWidth = 7;
  context.strokeRect(x, y, width, height);
  context.strokeStyle = PALETTE.accent;
  context.lineWidth = 3;
  context.strokeRect(x, y, width, height);
  context.restore();
}

export function drawTextOverlay(
  context: CanvasRenderingContext2D,
  overlay: PlacedTextOverlay,
  stripWidth: number,
  stripHeight: number,
  isSelected: boolean,
) {
  const text = overlay.text.trim();
  if (!text) return;

  const family = resolveTextFontFamily(overlay.fontId);
  const metrics = measureTextOverlay(context, overlay, stripWidth);
  const { x: centerX, y: centerY } = getTextOverlayCenter(
    metrics,
    overlay,
    stripWidth,
    stripHeight,
  );

  context.save();
  context.translate(centerX, centerY);
  context.rotate(((overlay.rotation ?? DEFAULT_TEXT_ROTATION) * Math.PI) / 180);
  context.fillStyle = overlay.color;
  context.textAlign = "center";
  context.textBaseline = "middle";
  applyTextFont(context, overlay, family, metrics.fontSize);
  context.fillText(text, 0, 0);
  if (isSelected) {
    drawTextSelectionBox(context, metrics);
  }
  context.restore();
}

export async function waitForTextFonts(overlays: PlacedTextOverlay[]) {
  if (typeof document === "undefined" || !document.fonts) return;
  const needed = overlays.filter((overlay) => overlay.text.trim().length > 0);
  await Promise.all(
    needed.map((overlay) => {
      const font = TEXT_FONT_BY_ID[overlay.fontId];
      const family = resolveTextFontFamily(overlay.fontId);
      return document.fonts
        .load(`${font.weight} ${TEXT_BASE_SIZE}px ${family}`, overlay.text)
        .catch(() => undefined);
    }),
  );
  await document.fonts.ready;
}
