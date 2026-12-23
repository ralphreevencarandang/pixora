import { drawFrameArt } from "@/lib/frame-art";
import { PALETTE } from "@/lib/palette";
import type { Theme } from "@/lib/themes";

export type FrameId =
  | "double-rule"
  | "newsprint"
  | "film"
  | "ticket"
  | "checker"
  | "love-letter"
  | "heart-band"
  | "ghost"
  | "cobweb"
  | "candy-cane"
  | "snow-day"
  | "pixel"
  | "high-score";

export type FrameOption = {
  id: FrameId;
  name: string;
  theme: Theme;
  backgroundColor: string;
  photoBorderColor: string;
  footerColor: string;
};

export const FRAME_OPTIONS: FrameOption[] = [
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
