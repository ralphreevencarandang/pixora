import {
  FRAME_BORDER_TEXT_MAX_LENGTH,
  type FrameFontId,
  type FrameTextLayer,
  type FrameTemplate,
} from "@/lib/frame-templates/types";

type FrameFont = {
  cssVar: string;
  fallback: string;
  defaultWeight: number;
};

export const FRAME_FONTS: Record<FrameFontId, FrameFont> = {
  blackletter: { cssVar: "--font-unifraktur", fallback: "Georgia, serif", defaultWeight: 400 },
  playfair: { cssVar: "--font-playfair", fallback: "Georgia, serif", defaultWeight: 700 },
  oswald: { cssVar: "--font-oswald", fallback: "Impact, sans-serif", defaultWeight: 700 },
  "dm-serif": { cssVar: "--font-dm-serif", fallback: "Georgia, serif", defaultWeight: 400 },
  caveat: { cssVar: "--font-caveat", fallback: "cursive", defaultWeight: 600 },
  reenie: { cssVar: "--font-reenie", fallback: "cursive", defaultWeight: 400 },
  "inter-tight": { cssVar: "--font-inter-tight", fallback: "Arial, sans-serif", defaultWeight: 800 },
  inter: { cssVar: "--font-inter", fallback: "Arial, Helvetica, sans-serif", defaultWeight: 500 },
  "geist-mono": { cssVar: "--font-geist-mono", fallback: "monospace", defaultWeight: 600 },
};

export function resolveFrameFontFamily(fontId: FrameFontId, fallbackOnly = false) {
  const font = FRAME_FONTS[fontId] ?? FRAME_FONTS.inter;
  if (fallbackOnly || typeof window === "undefined") return font.fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(font.cssVar).trim();
  return value ? `${value}, ${font.fallback}` : font.fallback;
}

export function getFrameFontWeight(fontId: FrameFontId, weight?: number) {
  return weight ?? (FRAME_FONTS[fontId] ?? FRAME_FONTS.inter).defaultWeight;
}

export function formatFrameDate(format: FrameTemplate["dateFormat"], date: Date) {
  const monthNames = [
    "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
    "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
  ];
  const month = monthNames[date.getMonth()];
  const day = date.getDate();
  const year = date.getFullYear();
  if (format === "dots") {
    return `${String(month).slice(0, 3)} ${String(day).padStart(2, "0")} · ${year}`;
  }
  if (format === "short") {
    return `${String(day).padStart(2, "0")}.${String(date.getMonth() + 1).padStart(2, "0")}.${year}`;
  }
  if (format === "upper") {
    return `${month} ${day}, ${year}`;
  }
  return `${month} ${day}, ${year}`;
}

export function resolveFrameText(layer: FrameTextLayer, template: FrameTemplate, date: Date, borderText?: string | null) {
  if (layer.role === "date") {
    return formatFrameDate(template.dateFormat, date);
  }
  if (layer.role === "custom") {
    const custom = borderText?.replace(/[\r\n]+/g, " ").trim();
    if (custom) return custom.slice(0, FRAME_BORDER_TEXT_MAX_LENGTH);
    return template.defaultCustomText ?? layer.text;
  }
  return layer.text;
}

export async function waitForFrameFonts(
  template: FrameTemplate,
  date: Date,
  borderText?: string | null,
) {
  if (typeof document === "undefined" || !document.fonts) return;
  const loads: Promise<unknown>[] = [];
  for (const layer of template.textLayers) {
    const text = resolveFrameText(layer, template, date, borderText).trim();
    if (!text) continue;
    const family = resolveFrameFontFamily(layer.font);
    const weight = getFrameFontWeight(layer.font, layer.weight);
    loads.push(
      document.fonts
        .load(`${weight} 48px ${family}`, text)
        .catch(() => undefined),
    );
  }
  await Promise.all(loads);
  await document.fonts.ready;
}
