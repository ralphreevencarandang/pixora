import { applyFilterToImageData, type FilterId } from "@/lib/filters";
import { getContrastTextColor } from "@/lib/frame-colors";
import { drawFrame, getFrame, type FrameId } from "@/lib/frames";
import { SHOTS_PER_STRIP } from "@/lib/photo-session";
import { PALETTE } from "@/lib/palette";
import { STICKER_BY_ID } from "@/lib/sticker-sets";
import {
  MAX_STICKERS,
  STICKER_SIZE,
  drawSticker,
  type PlacedSticker,
} from "@/lib/stickers";
import {
  drawTextOverlay,
  waitForTextFonts,
  type PlacedTextOverlay,
} from "@/lib/text-overlays";

export const STRIP_WIDTH = 600;
const PHOTO_WIDTH = 500;
const PHOTO_HEIGHT = 375;
const PHOTO_GAP = 16;
const PADDING_TOP = 40;
const FOOTER_HEIGHT = 56;
const PADDING_BOTTOM = 20;

export const STRIP_LAYOUT = {
  photoWidth: PHOTO_WIDTH,
  photoHeight: PHOTO_HEIGHT,
  photoGap: PHOTO_GAP,
  paddingTop: PADDING_TOP,
  sideInset: (STRIP_WIDTH - PHOTO_WIDTH) / 2,
} as const;

export const STRIP_HEIGHT =
  PADDING_TOP +
  SHOTS_PER_STRIP * PHOTO_HEIGHT +
  (SHOTS_PER_STRIP - 1) * PHOTO_GAP +
  FOOTER_HEIGHT +
  PADDING_BOTTOM;

export type StripOptions = {
  shots: string[];
  frameId: FrameId;
  stickers: PlacedSticker[];
  textOverlays?: PlacedTextOverlay[];
  backgroundColor?: string | null;
  borderColor?: string | null;
  filterId?: FilterId;
  selectedStickerId?: number | null;
  selectedTextId?: number | null;
};

const imageCache = new Map<string, Promise<HTMLImageElement>>();
const photoLayerCache = new Map<string, Promise<HTMLCanvasElement>>();

function loadImage(source: string): Promise<HTMLImageElement> {
  const cached = imageCache.get(source);
  if (cached) return cached;

  if (imageCache.size > 24) imageCache.clear();
  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => {
      imageCache.delete(source);
      reject(new Error("One of the shots could not be loaded."));
    };
    image.src = source;
  });
  imageCache.set(source, promise);
  return promise;
}

function drawImageCover(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  const imageRatio = image.width / image.height;
  const targetRatio = width / height;
  let sourceX = 0;
  let sourceY = 0;
  let sourceWidth = image.width;
  let sourceHeight = image.height;

  if (imageRatio > targetRatio) {
    sourceWidth = image.height * targetRatio;
    sourceX = (image.width - sourceWidth) / 2;
  } else {
    sourceHeight = image.width / targetRatio;
    sourceY = (image.height - sourceHeight) / 2;
  }

  context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, x, y, width, height);
}

function buildPhotoLayer(
  shot: string,
  image: HTMLImageElement,
  filterId: FilterId,
): Promise<HTMLCanvasElement> {
  const cacheKey = `${filterId}|${shot}`;
  const cached = photoLayerCache.get(cacheKey);
  if (cached) return cached;

  if (photoLayerCache.size > 48) photoLayerCache.clear();
  const promise = Promise.resolve().then(() => {
    const canvas = document.createElement("canvas");
    canvas.width = PHOTO_WIDTH;
    canvas.height = PHOTO_HEIGHT;
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("The browser could not create a canvas.");
    }
    drawImageCover(context, image, 0, 0, PHOTO_WIDTH, PHOTO_HEIGHT);
    if (filterId !== "original") {
      const imageData = context.getImageData(0, 0, PHOTO_WIDTH, PHOTO_HEIGHT);
      applyFilterToImageData(imageData.data, filterId);
      context.putImageData(imageData, 0, 0);
    }
    return canvas;
  });
  promise.catch(() => photoLayerCache.delete(cacheKey));
  photoLayerCache.set(cacheKey, promise);
  return promise;
}

function getCanvasFont(variableName: string, fallback: string) {
  if (typeof window === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(variableName)
    .trim();
  return value ? `${value}, ${fallback}` : fallback;
}

function drawFooter(context: CanvasRenderingContext2D, footerTop: number, color: string) {
  const displayFont = getCanvasFont("--font-inter-tight", "Arial, sans-serif");
  const monoFont = getCanvasFont("--font-geist-mono", "monospace");
  context.save();
  context.fillStyle = color;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `800 20px ${displayFont}`;
  context.fillText("PIXORA", STRIP_WIDTH / 2, footerTop + 18);
  context.font = `600 10px ${monoFont}`;
  context.fillText("FOUR CUTS / PHOTO BOOTH", STRIP_WIDTH / 2, footerTop + 38);
  context.restore();
}

function drawOuterBorder(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  color: string,
) {
  const unit = width / 600;
  context.save();
  context.strokeStyle = color;
  context.lineWidth = 7 * unit;
  context.strokeRect(5 * unit, 5 * unit, width - 10 * unit, height - 10 * unit);
  context.restore();
}

function drawSelectionRing(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  radius: number,
) {
  context.save();
  context.setLineDash([9, 7]);
  context.beginPath();
  context.arc(centerX, centerY, radius, 0, Math.PI * 2);
  context.strokeStyle = PALETTE.paper;
  context.lineWidth = 7;
  context.stroke();
  context.strokeStyle = PALETTE.accent;
  context.lineWidth = 3;
  context.stroke();
  context.restore();
}

export async function renderStrip(canvas: HTMLCanvasElement, options: StripOptions) {
  if (options.shots.length < SHOTS_PER_STRIP) {
    throw new Error("Four shots are needed to build a strip.");
  }

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("The browser could not create a canvas.");
  }

  const stripShots = options.shots.slice(0, SHOTS_PER_STRIP);
  const images = await Promise.all(stripShots.map((shot) => loadImage(shot)));
  const filterId = options.filterId ?? "original";
  const photoLayers = await Promise.all(
    stripShots.map((shot, index) => buildPhotoLayer(shot, images[index], filterId)),
  );
  const textOverlays = options.textOverlays ?? [];
  if (textOverlays.length > 0) await waitForTextFonts(textOverlays);

  const frame = getFrame(options.frameId);
  const backgroundColor = options.backgroundColor ?? frame.backgroundColor;
  const footerColor = options.backgroundColor
    ? getContrastTextColor(backgroundColor)
    : frame.footerColor;
  const slotBorderColor = options.borderColor ?? frame.photoBorderColor;

  canvas.width = STRIP_WIDTH;
  canvas.height = STRIP_HEIGHT;
  context.clearRect(0, 0, STRIP_WIDTH, STRIP_HEIGHT);
  drawFrame(context, STRIP_WIDTH, STRIP_HEIGHT, { ...frame, backgroundColor, footerColor });
  if (options.borderColor) {
    drawOuterBorder(context, STRIP_WIDTH, STRIP_HEIGHT, options.borderColor);
  }

  const photoX = STRIP_LAYOUT.sideInset;
  photoLayers.forEach((photoLayer, index) => {
    const photoY = PADDING_TOP + index * (PHOTO_HEIGHT + PHOTO_GAP);
    context.fillStyle = PALETTE.paper;
    context.fillRect(photoX, photoY, PHOTO_WIDTH, PHOTO_HEIGHT);
    context.drawImage(photoLayer, photoX, photoY);
    context.strokeStyle = slotBorderColor;
    context.lineWidth = 3;
    context.strokeRect(photoX + 1.5, photoY + 1.5, PHOTO_WIDTH - 3, PHOTO_HEIGHT - 3);
  });

  const footerTop =
    PADDING_TOP + SHOTS_PER_STRIP * PHOTO_HEIGHT + (SHOTS_PER_STRIP - 1) * PHOTO_GAP;
  drawFooter(context, footerTop, footerColor);

  textOverlays.forEach((overlay) => {
    drawTextOverlay(
      context,
      overlay,
      STRIP_WIDTH,
      STRIP_HEIGHT,
      overlay.instanceId === options.selectedTextId,
    );
  });

  options.stickers.slice(0, MAX_STICKERS).forEach((placed) => {
    const sticker = STICKER_BY_ID[placed.stickerId];
    const centerX = placed.x * STRIP_WIDTH;
    const centerY = placed.y * STRIP_HEIGHT;
    const stickerSize = STICKER_SIZE * (placed.scale ?? 1);
    drawSticker(context, sticker, centerX, centerY, stickerSize, placed.rotation);
    if (placed.instanceId === options.selectedStickerId) {
      drawSelectionRing(context, centerX, centerY, stickerSize * 0.64);
    }
  });
}
