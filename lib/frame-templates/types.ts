export type FrameCategory =
  | "newspaper"
  | "patterns"
  | "scrapbook"
  | "christmas"
  | "coquette"
  | "collage"
  | "travel"
  | "food"
  | "fall";

export const FRAME_CATEGORIES: FrameCategory[] = [
  "newspaper",
  "patterns",
  "scrapbook",
  "christmas",
  "coquette",
  "collage",
  "travel",
  "food",
  "fall",
];

export const FRAME_CATEGORY_LABELS: Record<FrameCategory, string> = {
  newspaper: "Newspaper",
  patterns: "Patterns",
  scrapbook: "Scrapbook",
  christmas: "Christmas",
  coquette: "Coquette",
  collage: "Collage",
  travel: "Travel",
  food: "Food",
  fall: "Fall",
};

export type ClipShapeId =
  | "rect"
  | "arch"
  | "oval"
  | "circle"
  | "heart"
  | "scalloped"
  | "torn-edge";

export const CLIP_SHAPES: ClipShapeId[] = [
  "rect",
  "arch",
  "oval",
  "circle",
  "heart",
  "scalloped",
  "torn-edge",
];

export type FrameFontId =
  | "blackletter"
  | "playfair"
  | "oswald"
  | "dm-serif"
  | "caveat"
  | "reenie"
  | "inter-tight"
  | "inter"
  | "geist-mono";

export const FRAME_FONT_IDS: FrameFontId[] = [
  "blackletter",
  "playfair",
  "oswald",
  "dm-serif",
  "caveat",
  "reenie",
  "inter-tight",
  "inter",
  "geist-mono",
];

export type FrameTextRole = "date" | "custom";

export type FrameTextLayer = {
  id?: string;
  text: string;
  font: FrameFontId;
  x: number;
  y: number;
  size: number;
  color: string;
  align?: "left" | "center" | "right";
  weight?: number;
  maxWidth?: number;
  lineHeight?: number;
  letterSpacing?: number;
  uppercase?: boolean;
  role?: FrameTextRole;
  autoContrast?: boolean;
};

export type FramePhotoSlot = {
  id?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  clipShape?: ClipShapeId;
  innerBorder?: {
    width?: number;
    color?: string;
    inset?: number;
    useBorderColor?: boolean;
  } | null;
  shadow?: boolean;
};

export type FrameBorderPattern =
  | "rule"
  | "stitch"
  | "checker"
  | "gingham"
  | "stripes"
  | "candy"
  | "dots"
  | "plaid";

export type FrameBorder = {
  kind: "none" | "pattern" | "text";
  pattern?: FrameBorderPattern;
  colors?: string[];
  width?: number;
  text?: string;
  color?: string;
  font?: FrameFontId;
  size?: number;
  inset?: number;
};

export type FrameBackground = {
  baseColor: string;
  artStyle: string;
  secondaryColor?: string;
  texture?: "grain" | "none";
  imageUrl?: string | null;
};

export type FrameForeground = {
  artStyle?: string;
  imageUrl?: string | null;
};

export type FrameColors = {
  background: string;
  border: string;
  ink: string;
  accent: string;
  paper?: string;
};

export type FrameDateFormat = "long" | "upper" | "dots" | "short";

export type FrameTemplate = {
  id: string;
  name: string;
  category: FrameCategory;
  canvasAspect: "strip";
  recolorable: boolean;
  colors: FrameColors;
  background: FrameBackground;
  border: FrameBorder;
  photoSlots: FramePhotoSlot[];
  foregroundOverlay?: FrameForeground;
  textLayers: FrameTextLayer[];
  dateFormat?: FrameDateFormat;
  defaultCustomText?: string;
};

export type CanvasFormat = "strip" | "story";

export const FRAME_BORDER_TEXT_MAX_LENGTH = 26;
