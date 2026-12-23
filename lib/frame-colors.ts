import { PALETTE } from "@/lib/palette";

export type ColorPreset = {
  name: string;
  value: string;
};

export const BACKGROUND_COLOR_PRESETS: ColorPreset[] = [
  { name: "Paper", value: PALETTE.paper },
  { name: "Warm", value: PALETTE.paperWarm },
  { name: "Line", value: PALETTE.line },
  { name: "Muted", value: PALETTE.muted },
  { name: "Ink", value: PALETTE.ink },
  { name: "Accent", value: PALETTE.accent },
];

export const BORDER_COLOR_PRESETS: ColorPreset[] = [
  { name: "Ink", value: PALETTE.ink },
  { name: "Accent", value: PALETTE.accent },
  { name: "Muted", value: PALETTE.muted },
  { name: "Line", value: PALETTE.line },
  { name: "Paper", value: PALETTE.paper },
  { name: "Warm", value: PALETTE.paperWarm },
];

function parseHexColor(hex: string): [number, number, number] | null {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return null;
  const value = Number.parseInt(match[1], 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export function isDarkColor(hex: string): boolean {
  const rgb = parseHexColor(hex);
  if (!rgb) return false;
  const [red, green, blue] = rgb.map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.03928
      ? normalized / 12.92
      : Math.pow((normalized + 0.055) / 1.055, 2.4);
  });
  const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  return luminance < 0.45;
}

export function getContrastTextColor(backgroundColor: string): string {
  return isDarkColor(backgroundColor) ? PALETTE.paper : PALETTE.ink;
}
