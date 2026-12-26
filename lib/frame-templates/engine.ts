import { getContrastTextColor } from "@/lib/frame-colors";
import { NEWSPAPER_BACKGROUNDS } from "@/lib/frame-templates/art-newspaper";
import { PATTERN_BACKGROUNDS } from "@/lib/frame-templates/art-patterns";
import { SCRAPBOOK_BACKGROUNDS } from "@/lib/frame-templates/art-scrapbook";
import { CHRISTMAS_BACKGROUNDS } from "@/lib/frame-templates/art-christmas";
import { drawForegroundOverlay, type RectSlot } from "@/lib/frame-templates/art-overlays";
import { createClipPath } from "@/lib/frame-templates/clip-shapes";
import {
  getFrameFontWeight,
  resolveFrameFontFamily,
  resolveFrameText,
  waitForFrameFonts,
} from "@/lib/frame-templates/fonts";
import {
  drawFrameBorder,
  drawPaperGrain,
  drawTextBorder,
  getCanvasSize,
  type CanvasSize,
} from "@/lib/frame-templates/patterns";
import {
  FRAME_BORDER_TEXT_MAX_LENGTH,
  type CanvasFormat,
  type ClipShapeId,
  type FramePhotoSlot,
  type FrameTemplate,
  type FrameTextLayer,
} from "@/lib/frame-templates/types";

export type ResolvedPhotoSlot = {
  centerX: number;
  centerY: number;
  width: number;
  height: number;
  rotation: number;
  clipShape: ClipShapeId;
  innerBorder: FramePhotoSlot["innerBorder"];
  shadow: boolean;
};

export type TemplateRenderOptions = {
  width: number;
  height: number;
  template: FrameTemplate;
  format: CanvasFormat;
  effectiveBackground: string;
  effectiveBorder: string;
  photoSources: (CanvasImageSource | null)[];
  borderText?: string | null;
  showBorderDate?: boolean;
  date: Date;
};

const BACKGROUND_ART = {
  ...NEWSPAPER_BACKGROUNDS,
  ...PATTERN_BACKGROUNDS,
  ...SCRAPBOOK_BACKGROUNDS,
  ...CHRISTMAS_BACKGROUNDS,
};

const imageCache = new Map<string, Promise<HTMLImageElement | null>>();

export function loadFrameImage(url: string): Promise<HTMLImageElement | null> {
  const cached = imageCache.get(url);
  if (cached) return cached;
  if (imageCache.size > 24) imageCache.clear();
  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => {
      console.error(`Could not load frame image: ${url}`);
      resolve(null);
    };
    image.src = url;
  });
  imageCache.set(url, promise);
  return promise;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function resolveTemplateSlots(
  template: FrameTemplate,
  size: CanvasSize,
  format: CanvasFormat,
): ResolvedPhotoSlot[] {
  const slots = template.photoSlots;
  if (format === "strip") {
    return slots.map((slot) => ({
      centerX: (slot.x + slot.width / 2) * size.width,
      centerY: (slot.y + slot.height / 2) * size.height,
      width: slot.width * size.width,
      height: slot.height * size.height,
      rotation: slot.rotation ?? 0,
      clipShape: slot.clipShape ?? "rect",
      innerBorder: slot.innerBorder ?? null,
      shadow: slot.shadow === true,
    }));
  }

  const minY = Math.min(...slots.map((slot) => slot.y));
  const top = Math.max(0.145, minY - 0.004);
  const heightNorm = 0.155;
  const gapNorm = 0.016;
  const circleWidthNorm = (heightNorm * size.height) / size.width;
  return slots.map((slot, index) => {
    const widthNorm =
      (slot.clipShape ?? "rect") === "circle" ? circleWidthNorm : Math.min(slot.width, 0.46);
    const centerXNorm = slot.x + slot.width / 2;
    const xNorm = clamp(centerXNorm - widthNorm / 2, 0.04, 1 - 0.04 - widthNorm);
    const yNorm = top + index * (heightNorm + gapNorm);
    return {
      centerX: (xNorm + widthNorm / 2) * size.width,
      centerY: (yNorm + heightNorm / 2) * size.height,
      width: widthNorm * size.width,
      height: heightNorm * size.height,
      rotation: slot.rotation ?? 0,
      clipShape: slot.clipShape ?? "rect",
      innerBorder: slot.innerBorder ?? null,
      shadow: slot.shadow === true,
    };
  });
}

function drawImageCover(
  context: CanvasRenderingContext2D,
  image: CanvasImageSource,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  const sourceImage = image as CanvasImageSource & {
    naturalWidth?: number;
    naturalHeight?: number;
    width?: number;
    height?: number;
  };
  const imageWidth = sourceImage.naturalWidth || sourceImage.width || width;
  const imageHeight = sourceImage.naturalHeight || sourceImage.height || height;
  const imageRatio = imageWidth / imageHeight;
  const targetRatio = width / height;
  let sourceX = 0;
  let sourceY = 0;
  let sourceWidth = imageWidth;
  let sourceHeight = imageHeight;
  if (imageRatio > targetRatio) {
    sourceWidth = imageHeight * targetRatio;
    sourceX = (imageWidth - sourceWidth) / 2;
  } else {
    sourceHeight = imageWidth / targetRatio;
    sourceY = (imageHeight - sourceHeight) / 2;
  }
  context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, x, y, width, height);
}

function drawPhotoSlot(
  context: CanvasRenderingContext2D,
  slot: ResolvedPhotoSlot,
  source: CanvasImageSource | null,
  unit: number,
  effectiveBorder: string,
  defaultBorder: string,
) {
  context.save();
  context.translate(slot.centerX, slot.centerY);
  context.rotate((slot.rotation * Math.PI) / 180);
  const x = -slot.width / 2;
  const y = -slot.height / 2;

  if (slot.shadow) {
    context.save();
    context.translate(3 * unit, 6 * unit);
    context.fillStyle = "rgba(18, 14, 10, 0.22)";
    context.fill(createClipPath(slot.clipShape, x, y, slot.width, slot.height));
    context.restore();
  }

  if (slot.innerBorder) {
    const pad = ((slot.innerBorder.width ?? 4) + (slot.innerBorder.inset ?? 0)) * unit;
    context.fillStyle = slot.innerBorder.useBorderColor
      ? effectiveBorder
      : slot.innerBorder.color ?? defaultBorder;
    context.fill(
      createClipPath(
        slot.clipShape,
        x - pad,
        y - pad,
        slot.width + pad * 2,
        slot.height + pad * 2,
      ),
    );
  }

  const clipPath = createClipPath(slot.clipShape, x, y, slot.width, slot.height);
  context.save();
  context.clip(clipPath);
  if (source) {
    drawImageCover(context, source, x, y, slot.width, slot.height);
  } else {
    context.fillStyle = "#FFFFFF";
    context.fillRect(x, y, slot.width, slot.height);
  }
  context.restore();
  context.restore();
}

function applyTextFont(
  context: CanvasRenderingContext2D,
  layer: FrameTextLayer,
  fontSize: number,
) {
  const family = resolveFrameFontFamily(layer.font);
  const weight = getFrameFontWeight(layer.font, layer.weight);
  context.font = `${weight} ${fontSize}px ${family}`;
}

function drawFrameTextLayer(
  context: CanvasRenderingContext2D,
  layer: FrameTextLayer,
  options: TemplateRenderOptions,
) {
  if (layer.role === "date" && options.showBorderDate === false) return;
  let text = resolveFrameText(layer, options.template, options.date, options.borderText);
  if (layer.uppercase) text = text.toUpperCase();
  if (!text.trim()) return;

  const unit = options.width / 600;
  const color =
    options.template.recolorable && layer.autoContrast
      ? getContrastTextColor(options.effectiveBackground)
      : layer.color;
  const maxWidth = (layer.maxWidth ?? 0.9) * options.width;
  let fontSize = layer.size * unit;

  context.save();
  applyTextFont(context, layer, fontSize);
  const spacing = (layer.letterSpacing ?? 0) * fontSize;
  const spacingContext = context as CanvasRenderingContext2D & { letterSpacing?: string };
  if ("letterSpacing" in context) spacingContext.letterSpacing = `${spacing}px`;
  const widestLine = Math.max(
    ...text.split("\n").map((line) => context.measureText(line).width),
  );
  if (widestLine > maxWidth && widestLine > 0) {
    fontSize = Math.max(6, (fontSize * maxWidth) / widestLine);
    applyTextFont(context, layer, fontSize);
    if ("letterSpacing" in context) spacingContext.letterSpacing = `${(layer.letterSpacing ?? 0) * fontSize}px`;
  }

  context.fillStyle = color;
  context.textBaseline = "middle";
  context.textAlign = layer.align ?? "center";
  const lines = text.split("\n");
  const lineHeightPx = fontSize * (layer.lineHeight ?? 1.12);
  const startCenterY = layer.y * options.height - ((lines.length - 1) * lineHeightPx) / 2;
  const anchorX = layer.x * options.width;
  lines.forEach((line, index) => {
    context.fillText(line, anchorX, startCenterY + index * lineHeightPx);
  });
  context.restore();
}

export async function renderTemplateFrame(
  context: CanvasRenderingContext2D,
  options: TemplateRenderOptions,
) {
  const { width, height, template, effectiveBackground, effectiveBorder } = options;
  const size = { width, height };
  const unit = width / 600;
  const date = options.date;

  await waitForFrameFonts(template, date, options.borderText);

  const backgroundImage = template.background.imageUrl
    ? await loadFrameImage(template.background.imageUrl)
    : null;
  const foregroundImage = template.foregroundOverlay?.imageUrl
    ? await loadFrameImage(template.foregroundOverlay.imageUrl)
    : null;

  context.save();
  context.fillStyle = template.recolorable ? effectiveBackground : template.colors.background;
  context.fillRect(0, 0, width, height);

  if (backgroundImage) {
    drawImageCover(context, backgroundImage, 0, 0, width, height);
  } else {
    const art = BACKGROUND_ART[template.background.artStyle];
    if (art) {
      art({
        context,
        size,
        unit,
        background: template.recolorable ? effectiveBackground : template.background.baseColor,
        secondary: template.background.secondaryColor ?? template.colors.paper ?? "#FFFFFF",
        colors: template.colors,
      });
    } else {
      drawPaperGrain(context, width, height, template.colors.ink, 0.1, unit);
    }
  }

  if (template.border.kind === "pattern") {
    const borderColors = template.recolorable
      ? [
          effectiveBorder,
          template.border.colors?.[1] ??
            template.background.secondaryColor ??
            template.colors.accent,
        ]
      : template.border.colors;
    drawFrameBorder(context, width, height, { ...template.border, colors: borderColors }, [
      effectiveBorder,
      template.colors.accent,
    ]);
  } else if (template.border.kind === "text") {
    const borderText =
      (options.borderText?.trim().slice(0, FRAME_BORDER_TEXT_MAX_LENGTH) || template.border.text) ??
      "";
    const borderUnit = width / 600;
    drawTextBorder(context, width, height, borderText, {
      fontFamily: resolveFrameFontFamily(template.border.font ?? "inter"),
      fontWeight: getFrameFontWeight(template.border.font ?? "inter", 600),
      fontSize: Math.max(10, (template.border.size ?? 20) * borderUnit),
      color: template.recolorable ? effectiveBorder : template.border.color ?? effectiveBorder,
      inset: (template.border.inset ?? 0.03) * width,
    });
  }

  const resolvedSlots = resolveTemplateSlots(template, size, options.format);
  resolvedSlots.forEach((slot, index) => {
    drawPhotoSlot(
      context,
      slot,
      options.photoSources[index] ?? null,
      unit,
      effectiveBorder,
      template.colors.border,
    );
  });

  const rectSlots: RectSlot[] = resolvedSlots.map((slot) => ({
    x: slot.centerX - slot.width / 2,
    y: slot.centerY - slot.height / 2,
    width: slot.width,
    height: slot.height,
    rotation: slot.rotation,
  }));
  if (foregroundImage) {
    drawImageCover(context, foregroundImage, 0, 0, width, height);
  }
  drawForegroundOverlay(template.foregroundOverlay?.artStyle, {
    context,
    size,
    unit,
    slots: rectSlots,
    colors: {
      border: effectiveBorder,
      ink: template.colors.ink,
      accent: template.colors.accent,
      paper: template.colors.paper,
    },
  });

  for (const layer of template.textLayers) {
    drawFrameTextLayer(context, layer, options);
  }
  context.restore();
}

export async function renderTemplatePreview(canvas: HTMLCanvasElement, template: FrameTemplate) {
  const size = getCanvasSize("strip");
  const width = 240;
  const height = Math.round((width * size.height) / size.width);
  const context = canvas.getContext("2d");
  if (!context) return;
  canvas.width = width;
  canvas.height = height;
  context.clearRect(0, 0, width, height);
  await renderTemplateFrame(context, {
    width,
    height,
    template,
    format: "strip",
    effectiveBackground: template.colors.background,
    effectiveBorder: template.colors.border,
    photoSources: [null, null, null, null],
    borderText: null,
    showBorderDate: true,
    date: new Date(),
  });
}
