import { PALETTE } from "@/lib/palette";
import type { Theme } from "@/lib/themes";

export type StickerTheme = Theme | "shades" | "hats" | "props";

export const STICKER_THEMES: StickerTheme[] = [
  "retro",
  "love",
  "spooky",
  "merry",
  "arcade",
  "shades",
  "hats",
  "props",
];

export const STICKER_THEME_LABELS: Record<StickerTheme, string> = {
  retro: "Retro",
  love: "Love",
  spooky: "Spooky",
  merry: "Merry",
  arcade: "Arcade",
  shades: "Shades",
  hats: "Hats",
  props: "Props",
};

export type StickerId =
  | "flower"
  | "smiley"
  | "sparkle"
  | "heart"
  | "love-letter"
  | "bow"
  | "pumpkin"
  | "ghost"
  | "bat"
  | "candy-cane"
  | "snowflake"
  | "gift"
  | "pixel-heart"
  | "joystick"
  | "pixel-invader"
  | "wayfarer-shades"
  | "oval-shades"
  | "round-wire-shades"
  | "heart-shades"
  | "cap"
  | "bucket-hat"
  | "beanie"
  | "crown"
  | "mustache"
  | "headphones"
  | "speech-bubble"
  | "star-doodle"
  | "heart-doodle";

export type StickerPart = {
  d: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  lineCap?: "round" | "butt" | "square";
  lineJoin?: "round" | "miter" | "bevel";
  dash?: number[];
  detail?: boolean;
};

export type StickerOption = {
  id: StickerId;
  name: string;
  theme: StickerTheme;
  parts: StickerPart[];
};

export type PlacedSticker = {
  instanceId: number;
  stickerId: StickerId;
  x: number;
  y: number;
  rotation: number;
  scale: number;
};

export const MAX_STICKERS = 10;
export const STICKER_SIZE = 92;
export const MIN_STICKER_SCALE = 0.6;
export const MAX_STICKER_SCALE = 1.8;
export const STICKER_MIN_X = 0.08;
export const STICKER_MAX_X = 0.92;
export const STICKER_MIN_Y = 0.04;
export const STICKER_MAX_Y = 0.96;

export function clampStickerScale(scale: number) {
  return Math.min(MAX_STICKER_SCALE, Math.max(MIN_STICKER_SCALE, scale));
}

export function clampStickerPosition(x: number, y: number) {
  return {
    x: Math.min(STICKER_MAX_X, Math.max(STICKER_MIN_X, x)),
    y: Math.min(STICKER_MAX_Y, Math.max(STICKER_MIN_Y, y)),
  };
}

const STICKER_PLACEMENTS = [
  { x: 0.8, y: 0.1, rotation: -10 },
  { x: 0.2, y: 0.29, rotation: 8 },
  { x: 0.82, y: 0.48, rotation: -6 },
  { x: 0.2, y: 0.67, rotation: 10 },
  { x: 0.78, y: 0.86, rotation: -8 },
  { x: 0.24, y: 0.12, rotation: 12 },
  { x: 0.74, y: 0.3, rotation: -12 },
  { x: 0.22, y: 0.5, rotation: 6 },
  { x: 0.78, y: 0.68, rotation: -4 },
  { x: 0.25, y: 0.88, rotation: 8 },
];

export function getStickerPlacement(index: number) {
  return {
    ...STICKER_PLACEMENTS[index % STICKER_PLACEMENTS.length],
    scale: 1,
  };
}

export function drawSticker(
  context: CanvasRenderingContext2D,
  sticker: StickerOption,
  centerX: number,
  centerY: number,
  size: number,
  rotationDegrees: number,
) {
  context.save();
  context.translate(centerX, centerY);
  context.rotate((rotationDegrees * Math.PI) / 180);
  context.scale(size / 100, size / 100);
  context.translate(-50, -50);
  context.lineJoin = "round";
  context.lineCap = "round";

  // White die-cut edge behind the sticker artwork.
  for (const part of sticker.parts) {
    if (part.detail) continue;
    const path = new Path2D(part.d);
    if (part.fill && part.fill !== "none") {
      context.fillStyle = PALETTE.paper;
      context.fill(path);
    }
    context.strokeStyle = PALETTE.paper;
    context.lineWidth = (part.strokeWidth ?? 4) + 14;
    context.lineCap = part.lineCap ?? "round";
    context.lineJoin = part.lineJoin ?? "round";
    context.setLineDash([]);
    context.stroke(path);
  }

  for (const part of sticker.parts) {
    const path = new Path2D(part.d);
    if (part.fill && part.fill !== "none") {
      context.fillStyle = part.fill;
      context.fill(path);
    }
    if (part.stroke) {
      context.strokeStyle = part.stroke;
      context.lineWidth = part.strokeWidth ?? 4;
      context.lineCap = part.lineCap ?? "round";
      context.lineJoin = part.lineJoin ?? "round";
      context.setLineDash(part.dash ?? []);
      context.stroke(path);
    }
  }
  context.restore();
}
