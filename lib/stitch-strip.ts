import { applyFilterToImageData, type FilterId } from "@/lib/filters";
import { getContrastTextColor } from "@/lib/frame-colors";
import { renderTemplateFrame } from "@/lib/frame-templates/engine";
import { drawFrame, getFrame, type FrameId } from "@/lib/frames";
import { DEFAULT_LAYOUT_ID, getLayout, type LayoutDefinition, type LayoutId } from "@/lib/layouts";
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

const MAX_PHOTO_LAYER_SIDE = 960;

export const STRIP_WIDTH = 600;
export const STRIP_HEIGHT = 1664;

export type StripOptions = {
  shots: string[];
  frameId: FrameId;
  stickers: PlacedSticker[];
  textOverlays?: PlacedTextOverlay[];
  backgroundColor?: string | null;
  borderColor?: string | null;
  filterId?: FilterId;
  borderText?: string | null;
  showBorderDate?: boolean;
  selectedStickerId?: number | null;
  selectedTextId?: number | null;
  layoutId?: LayoutId;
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
  source: CanvasImageSource & { width: number; height: number },
  x: number,
  y: number,
  width: number,
  height: number,
) {
  const imageRatio = source.width / source.height;
  const targetRatio = width / height;
  let sourceX = 0;
  let sourceY = 0;
  let sourceWidth = source.width;
  let sourceHeight = source.height;

  if (imageRatio > targetRatio) {
    sourceWidth = source.height * targetRatio;
    sourceX = (source.width - sourceWidth) / 2;
  } else {
    sourceHeight = source.width / targetRatio;
    sourceY = (source.height - sourceHeight) / 2;
  }

  context.drawImage(source, sourceX, sourceY, sourceWidth, sourceHeight, x, y, width, height);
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
    const naturalWidth = image.naturalWidth || image.width;
    const naturalHeight = image.naturalHeight || image.height;
    if (naturalWidth <= 0 || naturalHeight <= 0) {
      throw new Error("One of the shots could not be read.");
    }
    const scale = Math.min(1, MAX_PHOTO_LAYER_SIDE / Math.max(naturalWidth, naturalHeight));
    const width = Math.max(1, Math.round(naturalWidth * scale));
    const height = Math.max(1, Math.round(naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("The browser could not create a canvas.");
    }
    context.drawImage(image, 0, 0, width, height);
    if (filterId !== "original") {
      const imageData = context.getImageData(0, 0, width, height);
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

function getFooterTagline(layout: LayoutDefinition) {
  if (layout.shotCount === 1) return "SINGLE SHOT / PHOTO BOOTH";
  if (layout.shotCount === 2) return "TWO CUTS / PHOTO BOOTH";
  return "FOUR CUTS / PHOTO BOOTH";
}

function drawFooter(
  context: CanvasRenderingContext2D,
  centerX: number,
  footerTop: number,
  color: string,
  unit: number,
  tagline: string,
) {
  const displayFont = getCanvasFont("--font-inter-tight", "Arial, sans-serif");
  const monoFont = getCanvasFont("--font-geist-mono", "monospace");
  context.save();
  context.fillStyle = color;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `800 ${20 * unit}px ${displayFont}`;
  context.fillText("PIXORA", centerX, footerTop + 18 * unit);
  context.font = `600 ${10 * unit}px ${monoFont}`;
  context.fillText(tagline, centerX, footerTop + 38 * unit);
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

function drawLegacyPhotos(
  context: CanvasRenderingContext2D,
  photoLayers: HTMLCanvasElement[],
  layout: LayoutDefinition,
  slotBorderColor: string,
  unit: number,
) {
  photoLayers.forEach((photoLayer, index) => {
    const slot = layout.slots[index];
    if (!slot) return;
    context.fillStyle = PALETTE.paper;
    context.fillRect(slot.x, slot.y, slot.width, slot.height);
    drawImageCover(context, photoLayer, slot.x, slot.y, slot.width, slot.height);
    context.strokeStyle = slotBorderColor;
    context.lineWidth = 3 * unit;
    context.strokeRect(
      slot.x + 1.5 * unit,
      slot.y + 1.5 * unit,
      slot.width - 3 * unit,
      slot.height - 3 * unit,
    );
  });
}

export async function renderStrip(canvas: HTMLCanvasElement, options: StripOptions) {
  const layout = getLayout(options.layoutId ?? DEFAULT_LAYOUT_ID);
  if (options.shots.length < layout.shotCount) {
    throw new Error(
      layout.shotCount === 1
        ? "One shot is needed to build your photo."
        : `${layout.shotCount} shots are needed to build your photo.`,
    );
  }

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("The browser could not create a canvas.");
  }

  const stripShots = options.shots.slice(0, layout.shotCount);
  const images = await Promise.all(stripShots.map((shot) => loadImage(shot)));
  const filterId = options.filterId ?? "original";
  const photoLayers = await Promise.all(
    stripShots.map((shot, index) => buildPhotoLayer(shot, images[index], filterId)),
  );
  const textOverlays = options.textOverlays ?? [];
  if (textOverlays.length > 0) await waitForTextFonts(textOverlays);

  const { width, height } = layout;
  const frame = getFrame(options.frameId);
  const date = new Date();

  canvas.width = width;
  canvas.height = height;
  context.clearRect(0, 0, width, height);

  if (frame.template) {
    const effectiveBackground =
      frame.recolorable && options.backgroundColor
        ? options.backgroundColor
        : frame.template.colors.background;
    const effectiveBorder =
      frame.recolorable && options.borderColor
        ? options.borderColor
        : frame.template.colors.border;
    await renderTemplateFrame(context, {
      width,
      height,
      template: frame.template,
      effectiveBackground,
      effectiveBorder,
      photoSources: photoLayers,
      borderText: options.borderText,
      showBorderDate: options.showBorderDate,
      date,
      layoutId: layout.id,
    });
  } else {
    const backgroundColor = options.backgroundColor ?? frame.backgroundColor;
    const footerColor = options.backgroundColor
      ? getContrastTextColor(backgroundColor)
      : frame.footerColor;
    const slotBorderColor = options.borderColor ?? frame.photoBorderColor;
    const unit = width / 600;

    drawFrame(context, width, height, { ...frame, backgroundColor, footerColor });
    if (options.borderColor) {
      drawOuterBorder(context, width, height, options.borderColor);
    }
    drawLegacyPhotos(context, photoLayers, layout, slotBorderColor, unit);
    const footerUnit = layout.id === "strip-4" ? unit : Math.min(unit, 1.15);
    drawFooter(
      context,
      width / 2,
      layout.footerTop,
      footerColor,
      footerUnit,
      getFooterTagline(layout),
    );
  }

  textOverlays.forEach((overlay) => {
    drawTextOverlay(
      context,
      overlay,
      width,
      height,
      overlay.instanceId === options.selectedTextId,
    );
  });

  const stickerUnit = width / 600;
  options.stickers.slice(0, MAX_STICKERS).forEach((placed) => {
    const sticker = STICKER_BY_ID[placed.stickerId];
    const centerX = placed.x * width;
    const centerY = placed.y * height;
    const stickerSize = STICKER_SIZE * stickerUnit * (placed.scale ?? 1);
    drawSticker(context, sticker, centerX, centerY, stickerSize, placed.rotation);
    if (placed.instanceId === options.selectedStickerId) {
      drawSelectionRing(context, centerX, centerY, stickerSize * 0.64);
    }
  });
}
