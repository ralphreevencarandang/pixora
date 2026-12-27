import type { RectSlot } from "@/lib/frame-templates/art-overlays";
import type { LayoutId } from "@/lib/layouts";

export type FrameBand = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type FrameArtLayout = {
  layoutId: LayoutId;
  isStrip: boolean;
  width: number;
  height: number;
  scale: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
  header: FrameBand;
  footer: FrameBand;
  centerX: number;
  slots: RectSlot[];
  cols: number;
  rows: number;
  columnGap: number;
  rowGap: number;
};

export function createFrameArtLayout(
  width: number,
  height: number,
  layoutId: LayoutId,
  slots: RectSlot[],
): FrameArtLayout {
  const isStrip = layoutId === "strip-4";
  const scale = isStrip ? width / 600 : Math.min(width / 600, height / 900);
  const left = Math.min(...slots.map((slot) => slot.x));
  const rightEdge = Math.max(...slots.map((slot) => slot.x + slot.width));
  const top = Math.min(...slots.map((slot) => slot.y));
  const bottom = Math.max(...slots.map((slot) => slot.y + slot.height));
  const right = width - rightEdge;
  const innerWidth = width - left - right;
  const header = { x: left, y: 0, width: innerWidth, height: top };
  const footer = { x: left, y: bottom, width: innerWidth, height: height - bottom };

  const uniqueX = Array.from(new Set(slots.map((slot) => Math.round(slot.x)))).sort(
    (a, b) => a - b,
  );
  const uniqueY = Array.from(new Set(slots.map((slot) => Math.round(slot.y)))).sort(
    (a, b) => a - b,
  );
  const first = slots[0];
  const columnGap =
    uniqueX.length > 1 && first ? Math.max(0, uniqueX[1] - (uniqueX[0] + first.width)) : 0;
  const rowGap =
    uniqueY.length > 1 && first ? Math.max(0, uniqueY[1] - (uniqueY[0] + first.height)) : 0;

  return {
    layoutId,
    isStrip,
    width,
    height,
    scale,
    left,
    right,
    top,
    bottom,
    header,
    footer,
    centerX: width / 2,
    slots,
    cols: Math.max(1, uniqueX.length),
    rows: Math.max(1, uniqueY.length),
    columnGap,
    rowGap,
  };
}

export function getCrushBannerRect(layout: FrameArtLayout): FrameBand {
  const header = layout.header;
  return {
    x: header.x,
    y: header.y + 6 * layout.scale,
    width: header.width,
    height: header.height * 0.42,
  };
}

export function getCrushCalloutRect(layout: FrameArtLayout): FrameBand {
  const footer = layout.footer;
  return {
    x: footer.x,
    y: footer.y + footer.height * 0.1,
    width: footer.width * 0.38,
    height: footer.height * 0.72,
  };
}

export function getNorthPoleWishlistRect(layout: FrameArtLayout): FrameBand {
  const footer = layout.footer;
  return {
    x: footer.x + footer.width * 0.68,
    y: footer.y + footer.height * 0.08,
    width: footer.width * 0.3,
    height: footer.height * 0.74,
  };
}

export function getPinkEnvelopeFlap(layout: FrameArtLayout) {
  const header = layout.header;
  return {
    sideY: header.height * 0.42,
    tipY: header.height * 0.68,
    sealX: layout.centerX,
    sealY: header.height * 0.58,
    sealRadius: Math.min(header.height * 0.26, header.width * 0.045),
  };
}

export function getGingerbreadBandRect(layout: FrameArtLayout): FrameBand {
  const bandHeight = Math.max(20 * layout.scale, layout.footer.height * 0.24);
  return {
    x: 0,
    y: layout.height - bandHeight,
    width: layout.width,
    height: bandHeight,
  };
}
