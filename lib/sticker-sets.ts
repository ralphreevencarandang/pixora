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
  {
    id: "wayfarer-shades",
    name: "Wayfarers",
    theme: "shades",
    parts: [
      {
        d: "M12 36 Q14 28 26 28 L44 32 Q48 34 46 44 Q43 60 28 60 Q13 60 12 46 Z M88 36 Q86 28 74 28 L56 32 Q52 34 54 44 Q57 60 72 60 Q87 60 88 46 Z",
        fill: PAPER,
        stroke: INK,
        strokeWidth: 5,
      },
      {
        d: "M46 38 Q50 34 54 38 M12 38 L4 34 M88 38 L96 34",
        fill: "none",
        stroke: INK,
        strokeWidth: 5,
      },
    ],
  },
  {
    id: "oval-shades",
    name: "Retro Ovals",
    theme: "shades",
    parts: [
      {
        d: "M12 44 A16 14 0 1 1 44 44 A16 14 0 1 1 12 44 Z M56 44 A16 14 0 1 1 88 44 A16 14 0 1 1 56 44 Z",
        fill: PAPER,
        stroke: INK,
        strokeWidth: 5,
      },
      {
        d: "M44 42 Q50 38 56 42 M12 44 L4 40 M88 44 L96 40",
        fill: "none",
        stroke: INK,
        strokeWidth: 5,
      },
    ],
  },
  {
    id: "round-wire-shades",
    name: "Round Wire",
    theme: "shades",
    parts: [
      { d: circlePath(28, 46, 17), fill: "none", stroke: INK, strokeWidth: 5 },
      { d: circlePath(72, 46, 17), fill: "none", stroke: INK, strokeWidth: 5 },
      {
        d: "M45 44 Q50 39 55 44 M11 44 L4 38 M89 44 L96 38",
        fill: "none",
        stroke: INK,
        strokeWidth: 5,
      },
    ],
  },
  {
    id: "heart-shades",
    name: "Heart Shades",
    theme: "shades",
    parts: [
      {
        d: "M28 36 C22 26 10 30 12 42 C14 54 28 62 28 62 C28 62 42 54 44 42 C46 30 34 26 28 36 Z M72 36 C66 26 54 30 56 42 C58 54 72 62 72 62 C72 62 86 54 88 42 C90 30 78 26 72 36 Z",
        fill: PAPER,
        stroke: INK,
        strokeWidth: 5,
      },
      {
        d: "M44 40 Q50 36 56 40 M12 40 L4 36 M88 40 L96 36",
        fill: "none",
        stroke: INK,
        strokeWidth: 5,
      },
    ],
  },
  {
    id: "cap",
    name: "Cap",
    theme: "hats",
    parts: [
      {
        d: "M22 54 Q22 26 50 24 Q78 26 78 54 Z",
        fill: PAPER,
        stroke: INK,
        strokeWidth: 5,
      },
      {
        d: "M20 54 Q50 46 84 56 Q90 62 80 65 Q48 57 18 61 Q14 56 20 54 Z",
        fill: PAPER,
        stroke: INK,
        strokeWidth: 5,
      },
      { d: "M50 24 V54", fill: "none", stroke: INK, strokeWidth: 3, detail: true },
      { d: circlePath(50, 23, 4), fill: PAPER, stroke: INK, strokeWidth: 3, detail: true },
    ],
  },
  {
    id: "bucket-hat",
    name: "Bucket Hat",
    theme: "hats",
    parts: [
      {
        d: "M30 30 Q50 24 70 30 L76 58 H24 Z",
        fill: PAPER,
        stroke: INK,
        strokeWidth: 5,
      },
      {
        d: "M12 58 Q50 50 88 58 Q94 67 80 71 Q50 63 20 71 Q6 67 12 58 Z",
        fill: PAPER,
        stroke: INK,
        strokeWidth: 5,
      },
      { d: "M25 48 Q50 43 75 48", fill: "none", stroke: INK, strokeWidth: 3, detail: true },
    ],
  },
  {
    id: "beanie",
    name: "Beanie",
    theme: "hats",
    parts: [
      {
        d: "M24 60 Q24 26 50 24 Q76 26 76 60 Z",
        fill: PAPER,
        stroke: INK,
        strokeWidth: 5,
      },
      {
        d: "M22 58 H78 V72 Q50 79 22 72 Z",
        fill: PAPER,
        stroke: INK,
        strokeWidth: 5,
      },
      { d: circlePath(50, 16, 9), fill: PAPER, stroke: INK, strokeWidth: 5 },
      {
        d: "M34 60 V72 M50 60 V74 M66 60 V72",
        fill: "none",
        stroke: INK,
        strokeWidth: 3,
        detail: true,
      },
    ],
  },
  {
    id: "crown",
    name: "Crown",
    theme: "hats",
    parts: [
      {
        d: "M22 64 L16 28 L36 44 L50 18 L64 44 L84 28 L78 64 Z",
        fill: PAPER,
        stroke: INK,
        strokeWidth: 5,
      },
      {
        d: "M22 64 H78 V76 H22 Z",
        fill: PAPER,
        stroke: INK,
        strokeWidth: 5,
      },
      { d: circlePath(50, 56, 5), fill: PAPER, stroke: INK, strokeWidth: 3, detail: true },
      { d: circlePath(34, 70, 3), fill: INK, detail: true },
      { d: circlePath(50, 70, 3), fill: INK, detail: true },
      { d: circlePath(66, 70, 3), fill: INK, detail: true },
    ],
  },
  {
    id: "mustache",
    name: "Mustache",
    theme: "props",
    parts: [
      {
        d: "M50 50 C40 38 22 38 14 50 C10 58 20 66 30 62 C38 58 44 57 50 62 C56 57 62 58 70 62 C80 66 90 58 86 50 C78 38 60 38 50 50 Z",
        fill: "none",
        stroke: INK,
        strokeWidth: 5,
      },
      {
        d: "M28 54 Q22 52 18 55 M72 54 Q78 52 82 55",
        fill: "none",
        stroke: INK,
        strokeWidth: 3,
        detail: true,
      },
    ],
  },
  {
    id: "headphones",
    name: "Headphones",
    theme: "props",
    parts: [
      { d: "M22 54 Q22 18 50 18 Q78 18 78 54", fill: "none", stroke: INK, strokeWidth: 6 },
      {
        d: "M12 48 H26 V72 H12 Q6 72 6 65 V55 Q6 48 12 48 Z M88 48 H74 V72 H88 Q94 72 94 65 V55 Q94 48 88 48 Z",
        fill: PAPER,
        stroke: INK,
        strokeWidth: 5,
      },
      {
        d: "M16 56 V64 M84 56 V64",
        fill: "none",
        stroke: INK,
        strokeWidth: 3,
        detail: true,
      },
    ],
  },
  {
    id: "speech-bubble",
    name: "Speech Bubble",
    theme: "props",
    parts: [
      {
        d: "M18 22 H82 Q90 22 90 30 V58 Q90 66 82 66 H50 L34 82 V66 H18 Q10 66 10 58 V30 Q10 22 18 22 Z",
        fill: PAPER,
        stroke: INK,
        strokeWidth: 5,
      },
      { d: circlePath(34, 44, 4), fill: INK, detail: true },
      { d: circlePath(50, 44, 4), fill: INK, detail: true },
      { d: circlePath(66, 44, 4), fill: INK, detail: true },
    ],
  },
  {
    id: "star-doodle",
    name: "Star Doodle",
    theme: "props",
    parts: [
      {
        d: "M50 12 L60 38 L88 40 L66 58 L73 86 L50 70 L27 86 L34 58 L12 40 L40 38 Z",
        fill: "none",
        stroke: INK,
        strokeWidth: 5,
      },
      { d: "M50 34 V54 M40 44 H60", fill: "none", stroke: INK, strokeWidth: 3, detail: true },
    ],
  },
  {
    id: "heart-doodle",
    name: "Heart Doodle",
    theme: "props",
    parts: [
      { d: HEART_PATH, fill: "none", stroke: INK, strokeWidth: 5 },
      {
        d: "M30 32 Q24 38 26 48",
        fill: "none",
        stroke: INK,
        strokeWidth: 3,
        lineCap: "round",
        detail: true,
      },
    ],
  },
];

export const STICKER_BY_ID = Object.fromEntries(
  STICKER_OPTIONS.map((sticker) => [sticker.id, sticker]),
) as Record<StickerId, StickerOption>;
