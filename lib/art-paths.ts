export const HEART_PATH =
  "M50 88 C22 66 8 48 8 31 C8 17 19 8 32 8 C41 8 47 13 50 20 C53 13 59 8 68 8 C81 8 92 17 92 31 C92 48 78 66 50 88 Z";

export const SPARKLE_PATH =
  "M50 4 C54 32 68 46 96 50 C68 54 54 68 50 96 C46 68 32 54 4 50 C32 46 46 32 50 4 Z";

export const GHOST_PATH =
  "M24 82 V44 C24 20 76 20 76 44 V82 L65 74 L54 82 L43 74 L32 82 Z";

export function circlePath(cx: number, cy: number, radius: number) {
  return `M${cx - radius} ${cy} a${radius} ${radius} 0 1 0 ${radius * 2} 0 a${radius} ${radius} 0 1 0 -${radius * 2} 0 Z`;
}
