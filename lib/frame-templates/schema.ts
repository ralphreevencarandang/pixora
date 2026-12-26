import {
  CLIP_SHAPES,
  FRAME_CATEGORIES,
  FRAME_FONT_IDS,
  type ClipShapeId,
  type FrameBorder,
  type FrameBorderPattern,
  type FrameCategory,
  type FrameColors,
  type FrameFontId,
  type FramePhotoSlot,
  type FrameTemplate,
  type FrameTextLayer,
} from "@/lib/frame-templates/types";

const BORDER_PATTERNS: FrameBorderPattern[] = [
  "rule",
  "stitch",
  "checker",
  "gingham",
  "stripes",
  "candy",
  "dots",
  "plaid",
];

type RawRecord = Record<string, unknown>;

function isRecord(value: unknown): value is RawRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function readOptionalString(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function readNumber(value: unknown, fallback: number) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

function readClipShape(value: unknown): ClipShapeId {
  return typeof value === "string" && (CLIP_SHAPES as string[]).includes(value)
    ? (value as ClipShapeId)
    : "rect";
}

function readFont(value: unknown): FrameFontId {
  return typeof value === "string" && (FRAME_FONT_IDS as string[]).includes(value)
    ? (value as FrameFontId)
    : "inter";
}

function normalizeSlot(raw: unknown, index: number): FramePhotoSlot {
  if (!isRecord(raw)) throw new Error(`Photo slot ${index + 1} is not an object.`);
  const width = readNumber(raw.width, 0);
  const height = readNumber(raw.height, 0);
  if (width <= 0 || height <= 0) throw new Error(`Photo slot ${index + 1} needs a size.`);
  const innerBorder = isRecord(raw.innerBorder)
    ? {
        width: readNumber(raw.innerBorder.width, 4),
        inset: readNumber(raw.innerBorder.inset, 0),
        color: readOptionalString(raw.innerBorder.color),
        useBorderColor: raw.innerBorder.useBorderColor === true,
      }
    : null;
  return {
    id: readOptionalString(raw.id) ?? `shot-${index + 1}`,
    x: clamp01(readNumber(raw.x, 0.1)),
    y: clamp01(readNumber(raw.y, 0.1)),
    width: Math.min(1, width),
    height: Math.min(1, height),
    rotation: readNumber(raw.rotation, 0),
    clipShape: readClipShape(raw.clipShape),
    innerBorder,
    shadow: raw.shadow === true,
  };
}

function normalizeTextLayer(raw: unknown, index: number): FrameTextLayer {
  if (!isRecord(raw)) throw new Error(`Text layer ${index + 1} is not an object.`);
  const role = raw.role === "date" || raw.role === "custom" ? raw.role : undefined;
  return {
    id: readOptionalString(raw.id) ?? `text-${index + 1}`,
    text: readString(raw.text, ""),
    font: readFont(raw.font),
    weight: typeof raw.weight === "number" ? raw.weight : undefined,
    x: clamp01(readNumber(raw.x, 0.5)),
    y: clamp01(readNumber(raw.y, 0.5)),
    size: Math.max(4, readNumber(raw.size, 14)),
    color: readString(raw.color, "#1A1A1A"),
    align: raw.align === "left" || raw.align === "right" ? raw.align : "center",
    maxWidth: raw.maxWidth === undefined ? undefined : clamp01(readNumber(raw.maxWidth, 0.9)),
    lineHeight: raw.lineHeight === undefined ? undefined : readNumber(raw.lineHeight, 1.2),
    letterSpacing: raw.letterSpacing === undefined ? undefined : readNumber(raw.letterSpacing, 0),
    uppercase: raw.uppercase === true,
    role,
    autoContrast: raw.autoContrast === true,
  };
}

function normalizeColors(raw: unknown): FrameColors {
  if (!isRecord(raw)) throw new Error("Template colors are missing.");
  return {
    background: readString(raw.background, "#FAF7F2"),
    border: readString(raw.border, "#1A1A1A"),
    ink: readString(raw.ink, "#1A1A1A"),
    accent: readString(raw.accent, "#D93A2B"),
    paper: readOptionalString(raw.paper),
  };
}

function normalizeBorder(raw: unknown): FrameBorder {
  if (!isRecord(raw)) return { kind: "none" };
  const kind = raw.kind === "pattern" || raw.kind === "text" ? raw.kind : "none";
  const pattern =
    typeof raw.pattern === "string" && (BORDER_PATTERNS as string[]).includes(raw.pattern)
      ? (raw.pattern as FrameBorderPattern)
      : undefined;
  return {
    kind,
    pattern,
    colors: Array.isArray(raw.colors)
      ? raw.colors.filter((color): color is string => typeof color === "string").slice(0, 3)
      : undefined,
    width: typeof raw.width === "number" ? raw.width : undefined,
    text: readOptionalString(raw.text),
    color: readOptionalString(raw.color),
    font: raw.font === undefined ? undefined : readFont(raw.font),
    size: typeof raw.size === "number" ? raw.size : undefined,
    inset: typeof raw.inset === "number" ? raw.inset : undefined,
  };
}

export function normalizeFrameTemplate(raw: unknown): FrameTemplate {
  if (!isRecord(raw)) throw new Error("Frame template must be an object.");
  const id = readString(raw.id, "").toLowerCase();
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error("Frame template needs a lowercase slug id.");
  const name = readString(raw.name, "");
  if (!name) throw new Error(`Frame template "${id}" needs a name.`);
  const categoryValue = readString(raw.category, "collage");
  const category = (FRAME_CATEGORIES as string[]).includes(categoryValue)
    ? (categoryValue as FrameCategory)
    : "collage";
  if (!Array.isArray(raw.photoSlots) || raw.photoSlots.length !== 4) {
    throw new Error(`Frame template "${id}" needs exactly 4 photo slots.`);
  }
  const backgroundRaw = isRecord(raw.background) ? raw.background : {};
  const colors = normalizeColors(raw.colors);
  const background = {
    baseColor: readString(backgroundRaw.baseColor, colors.background),
    secondaryColor: readOptionalString(backgroundRaw.secondaryColor),
    artStyle: readString(backgroundRaw.artStyle, "image"),
    texture: backgroundRaw.texture === "grain" ? ("grain" as const) : ("none" as const),
    imageUrl: readOptionalString(backgroundRaw.imageUrl) ?? null,
  };
  const foregroundRaw = isRecord(raw.foregroundOverlay) ? raw.foregroundOverlay : {};
  const textLayers = Array.isArray(raw.textLayers)
    ? raw.textLayers.map(normalizeTextLayer)
    : [];
  return {
    id,
    name,
    category,
    canvasAspect: "strip",
    recolorable: raw.recolorable === true,
    colors,
    background,
    border: normalizeBorder(raw.border),
    photoSlots: raw.photoSlots.map(normalizeSlot),
    foregroundOverlay: {
      artStyle: readOptionalString(foregroundRaw.artStyle) ?? "none",
      imageUrl: readOptionalString(foregroundRaw.imageUrl) ?? null,
    },
    textLayers,
    dateFormat:
      raw.dateFormat === "dots" || raw.dateFormat === "short" || raw.dateFormat === "upper"
        ? raw.dateFormat
        : "long",
    defaultCustomText: readOptionalString(raw.defaultCustomText),
  };
}

export function normalizeFrameTemplates(rawList: unknown): FrameTemplate[] {
  if (!Array.isArray(rawList)) return [];
  const seen = new Set<string>();
  const templates: FrameTemplate[] = [];
  for (const raw of rawList) {
    try {
      const template = normalizeFrameTemplate(raw);
      if (seen.has(template.id)) continue;
      seen.add(template.id);
      templates.push(template);
    } catch (error) {
      console.warn("Skipping invalid frame template.", error);
    }
  }
  return templates;
}
