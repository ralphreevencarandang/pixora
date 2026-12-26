import { drawFrameArt } from "@/lib/frame-art";
import templateData from "@/lib/frame-templates/frame-templates.json";
import { normalizeFrameTemplates } from "@/lib/frame-templates/schema";
import type { FrameCategory, FrameTemplate } from "@/lib/frame-templates/types";
import { PALETTE } from "@/lib/palette";
import { THEMES, type Theme } from "@/lib/themes";

export type FrameId = string;
export type FrameCollection = Theme | FrameCategory;

export type FrameOption = {
  id: FrameId;
  name: string;
  collection: FrameCollection;
  theme?: Theme;
  backgroundColor: string;
  photoBorderColor: string;
  footerColor: string;
  recolorable: boolean;
  template?: FrameTemplate;
};

type LegacyFrameSeed = {
  id: string;
  name: string;
  theme: Theme;
  backgroundColor: string;
  photoBorderColor: string;
  footerColor: string;
};

const LEGACY_SEEDS: LegacyFrameSeed[] = [
  {
    id: "double-rule",
    name: "Double Rule",
    theme: "retro",
    backgroundColor: PALETTE.paper,
    photoBorderColor: PALETTE.line,
    footerColor: PALETTE.ink,
  },
  {
    id: "newsprint",
    name: "Newsprint",
    theme: "retro",
    backgroundColor: PALETTE.paperWarm,
    photoBorderColor: PALETTE.paper,
    footerColor: PALETTE.ink,
  },
  {
    id: "film",
    name: "Film Strip",
    theme: "retro",
    backgroundColor: PALETTE.ink,
    photoBorderColor: PALETTE.paper,
    footerColor: PALETTE.paper,
  },
  {
    id: "ticket",
    name: "Booth Ticket",
    theme: "retro",
    backgroundColor: PALETTE.paperWarm,
    photoBorderColor: PALETTE.line,
    footerColor: PALETTE.ink,
  },
  {
    id: "checker",
    name: "Disco Checker",
    theme: "retro",
    backgroundColor: PALETTE.paper,
    photoBorderColor: PALETTE.line,
    footerColor: PALETTE.ink,
  },
  {
    id: "love-letter",
    name: "Love Letter",
    theme: "love",
    backgroundColor: PALETTE.paperWarm,
    photoBorderColor: PALETTE.paper,
    footerColor: PALETTE.accent,
  },
  {
    id: "heart-band",
    name: "Heart Band",
    theme: "love",
    backgroundColor: PALETTE.paper,
    photoBorderColor: PALETTE.ink,
    footerColor: PALETTE.accent,
  },
  {
    id: "ghost",
    name: "Midnight Ghost",
    theme: "spooky",
    backgroundColor: PALETTE.ink,
    photoBorderColor: PALETTE.paper,
    footerColor: PALETTE.paper,
  },
  {
    id: "cobweb",
    name: "Cobweb",
    theme: "spooky",
    backgroundColor: PALETTE.paperWarm,
    photoBorderColor: PALETTE.paper,
    footerColor: PALETTE.ink,
  },
  {
    id: "candy-cane",
    name: "Candy Cane",
    theme: "merry",
    backgroundColor: PALETTE.paper,
    photoBorderColor: PALETTE.ink,
    footerColor: PALETTE.accent,
  },
  {
    id: "snow-day",
    name: "Snow Day",
    theme: "merry",
    backgroundColor: PALETTE.paperWarm,
    photoBorderColor: PALETTE.paper,
    footerColor: PALETTE.ink,
  },
  {
    id: "pixel",
    name: "Pixel Quest",
    theme: "arcade",
    backgroundColor: PALETTE.ink,
    photoBorderColor: PALETTE.paper,
    footerColor: PALETTE.paper,
  },
  {
    id: "high-score",
    name: "High Score",
    theme: "arcade",
    backgroundColor: PALETTE.paperWarm,
    photoBorderColor: PALETTE.ink,
    footerColor: PALETTE.ink,
  },
];

const LEGACY_FRAMES: FrameOption[] = LEGACY_SEEDS.map((seed) => ({
  id: seed.id,
  name: seed.name,
  collection: seed.theme,
  theme: seed.theme,
  backgroundColor: seed.backgroundColor,
  photoBorderColor: seed.photoBorderColor,
  footerColor: seed.footerColor,
  recolorable: true,
}));

export function frameOptionFromTemplate(template: FrameTemplate): FrameOption {
  return {
    id: template.id,
    name: template.name,
    collection: template.category,
    backgroundColor: template.colors.background,
    photoBorderColor: template.colors.border,
    footerColor: template.colors.ink,
    recolorable: template.recolorable,
    template,
  };
}

const BUILT_IN_TEMPLATES = normalizeFrameTemplates(
  (templateData as { templates?: unknown }).templates,
);
const TEMPLATE_FRAMES: FrameOption[] = BUILT_IN_TEMPLATES.map(frameOptionFromTemplate);

export const FRAME_OPTIONS: FrameOption[] = [...LEGACY_FRAMES, ...TEMPLATE_FRAMES];
export const FRAME_COLLECTION_ORDER: FrameCollection[] = [
  ...THEMES,
  ...Array.from(new Set(TEMPLATE_FRAMES.map((frame) => frame.collection))),
];

const dropInFrames: FrameOption[] = [];

export function registerFrameTemplates(templates: FrameTemplate[]) {
  for (const template of templates) {
    if (FRAME_OPTIONS.some((frame) => frame.id === template.id)) continue;
    if (dropInFrames.some((frame) => frame.id === template.id)) continue;
    const option = frameOptionFromTemplate(template);
    FRAME_OPTIONS.push(option);
    dropInFrames.push(option);
  }
}

export function getAllFrames(): FrameOption[] {
  return FRAME_OPTIONS;
}

export function getFrame(frameId: FrameId): FrameOption {
  return FRAME_OPTIONS.find((frame) => frame.id === frameId) ?? FRAME_OPTIONS[0];
}

export function drawFrame(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  frame: FrameOption,
) {
  context.fillStyle = frame.backgroundColor;
  context.fillRect(0, 0, width, height);
  drawFrameArt(context, width, height, frame);
}
