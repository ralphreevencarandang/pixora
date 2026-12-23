import { GHOST_PATH, HEART_PATH, SPARKLE_PATH, circlePath } from "@/lib/art-paths";
import { PALETTE } from "@/lib/palette";
import type { StickerId, StickerOption } from "@/lib/stickers";

const INK = PALETTE.ink;
const PAPER = PALETTE.paper;
const WARM = PALETTE.paperWarm;
const ACCENT = PALETTE.accent;

const PIXEL_HEART =
  "M20 28 H36 V20 H48 V28 H52 V20 H64 V28 H80 V44 H72 V56 H64 V64 H56 V72 H44 V64 H36 V56 H28 V44 H20 Z";
const PIXEL_STAR =
  "M40 8 H60 V20 H70 V32 H90 V44 H70 V56 H80 V92 H60 V68 H40 V92 H20 V56 H30 V44 H10 V32 H30 V20 H40 Z";

export const STICKER_OPTIONS: StickerOption[] = [
  {
    id: "flower",
    name: "Flower",
    theme: "retro",
    parts: [
      { d: circlePath(50, 22, 15), fill: PAPER, stroke: INK },
      { d: circlePath(77, 41, 15), fill: PAPER, stroke: INK },
      { d: circlePath(67, 73, 15), fill: PAPER, stroke: INK },
      { d: circlePath(33, 73, 15), fill: PAPER, stroke: INK },
      { d: circlePath(23, 41, 15), fill: PAPER, stroke: INK },
      { d: circlePath(50, 50, 12), fill: ACCENT, stroke: INK, detail: true },
      { d: circlePath(46, 46, 3.5), fill: PAPER, detail: true },
    ],
  },
  {
    id: "smiley",
    name: "Smiley",
    theme: "retro",
    parts: [
      { d: circlePath(50, 50, 40), fill: WARM, stroke: INK },
      { d: circlePath(36, 42, 5), fill: INK, detail: true },
      { d: circlePath(64, 42, 5), fill: INK, detail: true },
      { d: circlePath(27, 57, 6), fill: ACCENT, detail: true },
      { d: circlePath(73, 57, 6), fill: ACCENT, detail: true },
      {
        d: "M32 60 Q50 78 68 60",
        fill: "none",
        stroke: INK,
        strokeWidth: 4,
        detail: true,
      },
    ],
  },
  {
    id: "sparkle",
    name: "Sparkle",
    theme: "retro",
    parts: [
      { d: SPARKLE_PATH, fill: WARM, stroke: INK },
      {
        d: "M50 28 C52 42 58 48 72 50 C58 52 52 58 50 72 C48 58 42 52 28 50 C42 48 48 42 50 28 Z",
        fill: ACCENT,
        detail: true,
      },
      { d: circlePath(17, 21, 4), fill: ACCENT, detail: true },
      { d: circlePath(84, 78, 3.5), fill: ACCENT, detail: true },
    ],
  },
  {
    id: "heart",
    name: "Heart",
    theme: "love",
    parts: [
      { d: HEART_PATH, fill: ACCENT, stroke: INK },
      {
        d: "M27 32 Q31 22 42 18",
        fill: "none",
        stroke: PAPER,
        strokeWidth: 5,
        lineCap: "round",
        detail: true,
      },
      { d: circlePath(70, 28, 4), fill: PAPER, detail: true },
    ],
  },
  {
    id: "love-letter",
    name: "Love Letter",
    theme: "love",
    parts: [
      { d: "M14 28 H86 V76 H14 Z", fill: WARM, stroke: INK },
      {
        d: "M14 30 L50 55 L86 30",
        fill: "none",
        stroke: INK,
        strokeWidth: 4,
        detail: true,
      },
      { d: circlePath(50, 57, 8), fill: ACCENT, stroke: INK, strokeWidth: 3, detail: true },
    ],
  },
  {
    id: "bow",
    name: "Bow",
    theme: "love",
    parts: [
      { d: "M46 56 L36 88 L50 80 Z", fill: ACCENT, stroke: INK },
      { d: "M54 56 L64 88 L50 80 Z", fill: ACCENT, stroke: INK },
      { d: "M48 50 L12 26 Q8 50 12 74 Z", fill: ACCENT, stroke: INK },
      { d: "M52 50 L88 26 Q92 50 88 74 Z", fill: ACCENT, stroke: INK },
      { d: circlePath(50, 50, 11), fill: WARM, stroke: INK },
    ],
  },
  {
    id: "pumpkin",
    name: "Pumpkin",
    theme: "spooky",
    parts: [
      {
        d: "M50 22 C24 20 10 40 12 62 C14 82 30 90 50 90 C70 90 86 82 88 62 C90 40 76 20 50 22 Z",
        fill: ACCENT,
        stroke: INK,
      },
      { d: "M44 22 L44 9 Q50 7 56 9 L56 22 Z", fill: WARM, stroke: INK },
      { d: "M50 24 Q42 56 50 88", fill: "none", stroke: INK, strokeWidth: 2.5, detail: true },
      { d: "M34 47 L42 47 L38 56 Z", fill: INK, detail: true },
      { d: "M66 47 L58 47 L62 56 Z", fill: INK, detail: true },
      {
        d: "M35 66 Q50 82 65 66",
        fill: "none",
        stroke: INK,
        strokeWidth: 4,
        detail: true,
      },
    ],
  },
  {
    id: "ghost",
    name: "Ghost",
    theme: "spooky",
    parts: [
      { d: GHOST_PATH, fill: WARM, stroke: INK },
      { d: circlePath(39, 42, 5), fill: INK, detail: true },
      { d: circlePath(61, 42, 5), fill: INK, detail: true },
      { d: circlePath(50, 56, 6), fill: INK, detail: true },
      { d: circlePath(29, 56, 4), fill: ACCENT, detail: true },
      { d: circlePath(71, 56, 4), fill: ACCENT, detail: true },
    ],
  },
  {
    id: "bat",
    name: "Bat",
    theme: "spooky",
    parts: [
      {
        d: "M50 40 L42 20 L40 36 C30 24 16 24 8 34 C18 38 22 46 20 56 C30 52 38 56 44 64 L50 56 L56 64 C62 56 70 52 80 56 C78 46 82 38 92 34 C84 24 70 24 60 36 L58 20 Z",
        fill: INK,
        stroke: INK,
      },
      { d: circlePath(44, 39, 3.5), fill: ACCENT, detail: true },
      { d: circlePath(56, 39, 3.5), fill: ACCENT, detail: true },
    ],
  },
  {
    id: "candy-cane",
    name: "Candy Cane",
    theme: "merry",
    parts: [
      {
        d: "M62 82 V36 Q62 16 44 16 Q26 16 26 36 V48",
        fill: "none",
        stroke: INK,
        strokeWidth: 24,
        lineCap: "round",
      },
      {
        d: "M62 82 V36 Q62 16 44 16 Q26 16 26 36 V48",
        fill: "none",
        stroke: WARM,
        strokeWidth: 17,
        lineCap: "round",
        detail: true,
      },
      {
        d: "M62 82 V36 Q62 16 44 16 Q26 16 26 36 V48",
        fill: "none",
        stroke: ACCENT,
        strokeWidth: 17,
        lineCap: "butt",
        dash: [7, 15],
        detail: true,
      },
    ],
  },
  {
    id: "snowflake",
    name: "Snowflake",
    theme: "merry",
    parts: [
      { d: "M50 8 V92 M14 29 L86 71 M86 29 L14 71", fill: "none", stroke: INK, strokeWidth: 5 },
      {
        d: "M42 15 L50 23 L58 15 M42 85 L50 77 L58 85",
        fill: "none",
        stroke: INK,
        strokeWidth: 4,
      },
      { d: circlePath(50, 8, 4.5), fill: ACCENT, stroke: INK, strokeWidth: 3 },
      { d: circlePath(50, 92, 4.5), fill: ACCENT, stroke: INK, strokeWidth: 3 },
      { d: circlePath(14, 29, 4.5), fill: ACCENT, stroke: INK, strokeWidth: 3 },
      { d: circlePath(86, 71, 4.5), fill: ACCENT, stroke: INK, strokeWidth: 3 },
      { d: circlePath(86, 29, 4.5), fill: ACCENT, stroke: INK, strokeWidth: 3 },
      { d: circlePath(14, 71, 4.5), fill: ACCENT, stroke: INK, strokeWidth: 3 },
    ],
  },
  {
    id: "gift",
    name: "Gift",
    theme: "merry",
    parts: [
      { d: "M20 38 H80 V84 H20 Z", fill: WARM, stroke: INK },
      { d: "M14 26 H86 V42 H14 Z", fill: ACCENT, stroke: INK },
      { d: "M44 42 H56 V84 H44 Z", fill: ACCENT, stroke: INK, strokeWidth: 3, detail: true },
      { d: "M44 26 H56 V42 H44 Z", fill: WARM, stroke: INK, strokeWidth: 3, detail: true },
      { d: "M50 26 L32 12 L36 28 Z", fill: ACCENT, stroke: INK, strokeWidth: 3 },
      { d: "M50 26 L68 12 L64 28 Z", fill: ACCENT, stroke: INK, strokeWidth: 3 },
      { d: circlePath(50, 26, 5), fill: WARM, stroke: INK, strokeWidth: 3 },
    ],
  },
  {
    id: "pixel-heart",
    name: "Pixel Heart",
    theme: "arcade",
    parts: [
      {
        d: PIXEL_HEART,
        fill: ACCENT,
        stroke: INK,
        lineJoin: "miter",
      },
      { d: "M32 32 H43 V43 H32 Z", fill: PAPER, detail: true },
    ],
  },
  {
    id: "joystick",
    name: "Joystick",
    theme: "arcade",
    parts: [
      { d: "M18 84 H82 L72 64 H28 Z", fill: PAPER, stroke: INK },
      { d: "M46 64 H54 V42 H46 Z", fill: PAPER, stroke: INK },
      { d: circlePath(50, 32, 16), fill: ACCENT, stroke: INK },
      { d: circlePath(44, 26, 4), fill: PAPER, detail: true },
      { d: circlePath(62, 75, 4), fill: ACCENT, stroke: INK, strokeWidth: 2, detail: true },
    ],
  },
  {
    id: "pixel-invader",
    name: "Pixel Invader",
    theme: "arcade",
    parts: [
      {
        d: PIXEL_STAR,
        fill: ACCENT,
        stroke: INK,
        lineJoin: "miter",
      },
      { d: "M44 20 H56 V28 H44 Z", fill: PAPER, detail: true },
    ],
  },
];

export const STICKER_BY_ID = Object.fromEntries(
  STICKER_OPTIONS.map((sticker) => [sticker.id, sticker]),
) as Record<StickerId, StickerOption>;
