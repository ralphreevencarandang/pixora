export type LayoutId =
  | "single"
  | "duo-horizontal"
  | "duo-vertical"
  | "grid-2x2"
  | "strip-4";

export type LayoutSlotRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type LayoutDefinition = {
  id: LayoutId;
  name: string;
  description: string;
  shotLabel: string;
  shotCount: number;
  width: number;
  height: number;
  slots: LayoutSlotRect[];
  footerTop: number;
  previewAspect: number;
};

export const DEFAULT_LAYOUT_ID: LayoutId = "strip-4";

export const LAYOUTS: Record<LayoutId, LayoutDefinition> = {
  single: {
    id: "single",
    name: "Single Picture",
    description: "One square photo with a clean frame.",
    shotLabel: "1 shot",
    shotCount: 1,
    width: 840,
    height: 900,
    slots: [{ x: 100, y: 140, width: 640, height: 640 }],
    footerTop: 800,
    previewAspect: 1,
  },
  "duo-horizontal": {
    id: "duo-horizontal",
    name: "2 Cuts — Horizontal",
    description: "Two square photos side by side.",
    shotLabel: "2 shots",
    shotCount: 2,
    width: 1240,
    height: 740,
    slots: [
      { x: 130, y: 140, width: 470, height: 470 },
      { x: 640, y: 140, width: 470, height: 470 },
    ],
    footerTop: 624,
    previewAspect: 1,
  },
  "duo-vertical": {
    id: "duo-vertical",
    name: "2 Cuts — Vertical",
    description: "Two photos stacked top to bottom.",
    shotLabel: "2 shots",
    shotCount: 2,
    width: 600,
    height: 920,
    slots: [
      { x: 88, y: 140, width: 424, height: 318 },
      { x: 88, y: 482, width: 424, height: 318 },
    ],
    footerTop: 830,
    previewAspect: 424 / 318,
  },
  "grid-2x2": {
    id: "grid-2x2",
    name: "4 Cuts — 2x2 Grid",
    description: "Four photos in a two-by-two grid.",
    shotLabel: "4 shots",
    shotCount: 4,
    width: 1040,
    height: 880,
    slots: [
      { x: 110, y: 140, width: 396, height: 297 },
      { x: 534, y: 140, width: 396, height: 297 },
      { x: 110, y: 461, width: 396, height: 297 },
      { x: 534, y: 461, width: 396, height: 297 },
    ],
    footerTop: 780,
    previewAspect: 396 / 297,
  },
  "strip-4": {
    id: "strip-4",
    name: "Classic 4-Cut Strip",
    description: "Four shots in one tall vertical strip.",
    shotLabel: "4 shots",
    shotCount: 4,
    width: 600,
    height: 1664,
    slots: [
      { x: 50, y: 40, width: 500, height: 375 },
      { x: 50, y: 431, width: 500, height: 375 },
      { x: 50, y: 822, width: 500, height: 375 },
      { x: 50, y: 1213, width: 500, height: 375 },
    ],
    footerTop: 1588,
    previewAspect: 500 / 375,
  },
};

export const LAYOUT_ORDER: LayoutId[] = [
  "single",
  "duo-horizontal",
  "duo-vertical",
  "grid-2x2",
  "strip-4",
];

export function isLayoutId(value: unknown): value is LayoutId {
  return typeof value === "string" && value in LAYOUTS;
}

export function getLayout(layoutId: string | null | undefined): LayoutDefinition {
  return isLayoutId(layoutId) ? LAYOUTS[layoutId] : LAYOUTS[DEFAULT_LAYOUT_ID];
}

export function getNormalizedLayoutSlots(layoutId: LayoutId): LayoutSlotRect[] {
  const layout = getLayout(layoutId);
  return layout.slots.map((slot) => ({
    x: slot.x / layout.width,
    y: slot.y / layout.height,
    width: slot.width / layout.width,
    height: slot.height / layout.height,
  }));
}

export function getLayoutAspectRatio(layoutId: LayoutId): number {
  return getLayout(layoutId).previewAspect;
}
