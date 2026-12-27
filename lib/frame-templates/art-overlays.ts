import type { CanvasSize } from "@/lib/frame-templates/patterns";
import type { FrameArtLayout } from "@/lib/frame-templates/frame-layout";
import {
  drawHeart,
  drawHeartStroke,
  drawLeaf,
  drawSprig,
  drawStar,
  drawSnowflake,
} from "@/lib/frame-templates/art-shared";

export type RectSlot = {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
};

type OverlayContext = {
  context: CanvasRenderingContext2D;
  size: CanvasSize;
  unit: number;
  slots: RectSlot[];
  colors: { border: string; ink: string; accent: string; paper?: string };
  layout?: FrameArtLayout;
};

function withSlotTransform(
  context: CanvasRenderingContext2D,
  slot: RectSlot,
  draw: () => void,
) {
  context.save();
  context.translate(slot.x + slot.width / 2, slot.y + slot.height / 2);
  context.rotate((slot.rotation * Math.PI) / 180);
  draw();
  context.restore();
}

function drawTapeStrip(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  rotationDegrees: number,
  color: string,
  stripeColor: string,
  unit: number,
) {
  context.save();
  context.translate(x, y);
  context.rotate((rotationDegrees * Math.PI) / 180);
  context.globalAlpha = 0.86;
  context.fillStyle = color;
  context.beginPath();
  const teeth = 4;
  context.moveTo(-width / 2, -height / 2);
  context.lineTo(width / 2, -height / 2);
  for (let index = 0; index < teeth; index++) {
    const yEdge = -height / 2 + (height * (index + 0.5)) / teeth;
    context.lineTo(width / 2 + (index % 2 === 0 ? 4 * unit : 0), yEdge);
    context.lineTo(width / 2, -height / 2 + (height * (index + 1)) / teeth);
  }
  context.lineTo(-width / 2, height / 2);
  for (let index = teeth - 1; index >= 0; index--) {
    const yEdge = -height / 2 + (height * (index + 0.5)) / teeth;
    context.lineTo(-width / 2 - (index % 2 === 0 ? 4 * unit : 0), yEdge);
    context.lineTo(-width / 2, -height / 2 + (height * index) / teeth);
  }
  context.closePath();
  context.fill();
  context.clip();
  context.globalAlpha = 0.65;
  context.strokeStyle = stripeColor;
  context.lineWidth = 4 * unit;
  for (let stripeX = -width / 2 - height; stripeX < width / 2 + height; stripeX += 14 * unit) {
    context.beginPath();
    context.moveTo(stripeX, -height / 2);
    context.lineTo(stripeX + height, height / 2);
    context.stroke();
  }
  context.restore();
}

function drawWashiTape({ context, unit, slots, colors }: OverlayContext) {
  const tapeColors = [
    ["#F3B6C4", "#FFF4F6"],
    ["#AFC8E6", "#F5F9FF"],
    ["#F4D58F", "#FFFBF0"],
    ["#B8D8C2", "#F4FBF6"],
  ] as const;
  slots.forEach((slot, index) => {
    const palette = tapeColors[index % tapeColors.length];
    const isLeft = index % 2 === 0;
    const localX = isLeft ? -slot.width * 0.36 : slot.width * 0.36;
    const localY = -slot.height * 0.46;
    const localWidth = 82 * unit;
    const localHeight = 23 * unit;
    const tapeRotation = (isLeft ? 1 : -1) * 24 + slot.rotation;
    withSlotTransform(context, slot, () => {
      drawTapeStrip(
        context,
        localX,
        localY,
        localWidth,
        localHeight,
        tapeRotation,
        palette[0],
        palette[1],
        unit,
      );
    });
  });

  const clipSlot = slots[1];
  if (clipSlot) {
    withSlotTransform(context, clipSlot, () => {
      context.save();
      context.strokeStyle = colors.border;
      context.globalAlpha = 0.85;
      context.lineWidth = 3 * unit;
      context.lineCap = "round";
      const x = clipSlot.width * 0.42;
      const y = -clipSlot.height * 0.15;
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x - 3 * unit, y + 28 * unit);
      context.quadraticCurveTo(x + 2 * unit, y + 52 * unit, x + 13 * unit, y + 44 * unit);
      context.quadraticCurveTo(x + 22 * unit, y + 36 * unit, x + 16 * unit, y + 8 * unit);
      context.stroke();
      context.beginPath();
      context.moveTo(x + 16 * unit, y + 8 * unit);
      context.lineTo(x + 20 * unit, y - 4 * unit);
      context.stroke();
      context.restore();
    });
  }

  const lastSlot = slots[slots.length - 1];
  if (lastSlot) {
    withSlotTransform(context, lastSlot, () => {
      const x = -lastSlot.width * 0.38;
      const y = lastSlot.height * 0.48;
      drawHeart(context, x, y, 24 * unit, colors.accent, -10);
      drawHeartStroke(context, x + 14 * unit, y + 22 * unit, 14 * unit, colors.border, 1.6 * unit, 15);
    });
  }
}

function drawDenimStarsOverlay({ context, unit, slots }: OverlayContext) {
  if (!slots.length) return;
  const first = slots[0];
  withSlotTransform(context, first, () => {
    const x = first.width * 0.45;
    const y = -first.height * 0.18;
    drawStar(context, x, y, 28 * unit, 13 * unit, 5, "#9EB8D8", -Math.PI / 2 + 0.2);
    context.save();
    context.strokeStyle = "#EAF1FA";
    context.lineWidth = 1.4 * unit;
    context.setLineDash([4 * unit, 3 * unit]);
    context.beginPath();
    context.arc(x, y, 31 * unit, 0, Math.PI * 2);
    context.stroke();
    context.restore();
  });
  const last = slots[slots.length - 1];
  withSlotTransform(context, last, () => {
    const x = -last.width * 0.42;
    const y = last.height * 0.45;
    drawStar(context, x, y, 22 * unit, 10 * unit, 5, "#7F9CC4", -Math.PI / 2 - 0.25);
  });
}

function drawMeadowOverlay({ context, unit, slots }: OverlayContext) {
  const first = slots[0];
  if (first) {
    withSlotTransform(context, first, () => {
      drawSprig(context, -first.width * 0.5, -first.height * 0.32, 52 * unit, "#4F7A5F", 0.5);
      drawSprig(context, first.width * 0.5, -first.height * 0.35, 46 * unit, "#4F7A5F", Math.PI - 0.5);
    });
  }
  const last = slots[slots.length - 1];
  if (last) {
    withSlotTransform(context, last, () => {
      drawLeaf(context, -last.width * 0.46, last.height * 0.5, 34 * unit, -0.9, "#4F7A5F");
      drawLeaf(context, -last.width * 0.44, last.height * 0.48, 30 * unit, -0.2, "#6F947B");
      drawLeaf(context, last.width * 0.46, last.height * 0.5, 34 * unit, Math.PI + 0.9, "#4F7A5F");
      drawLeaf(context, last.width * 0.44, last.height * 0.48, 30 * unit, Math.PI + 0.2, "#6F947B");
    });
  }
}

function drawSnowyVillageOverlay({ context, unit, slots }: OverlayContext) {
  slots.forEach((slot, index) => {
    withSlotTransform(context, slot, () => {
      context.save();
      context.fillStyle = "rgba(255, 253, 248, 0.92)";
      context.beginPath();
      context.ellipse(
        -slot.width * 0.24,
        slot.height * 0.47,
        slot.width * 0.28,
        slot.height * 0.09,
        0,
        0,
        Math.PI * 2,
      );
      context.ellipse(
        slot.width * 0.24,
        slot.height * 0.48,
        slot.width * 0.26,
        slot.height * 0.07,
        0,
        0,
        Math.PI * 2,
      );
      context.fill();
      context.restore();
    });
    if (index === 0) {
      withSlotTransform(context, slot, () => {
        drawSnowflake(context, slot.width * 0.43, -slot.height * 0.15, 13 * unit, "#FFFFFF", 2 * unit);
      });
    }
  });
}

function drawGingerbreadOverlay({ context, unit, size }: OverlayContext) {
  drawSprig(context, -8 * unit, size.height * 0.028, 108 * unit, "#2F5746", 0.35);
  drawSprig(context, size.width + 8 * unit, size.height * 0.03, 104 * unit, "#3F6654", Math.PI - 0.35);
}

function drawFawnOverlay({ context, unit, slots }: OverlayContext) {
  const first = slots[0];
  if (!first) return;
  withSlotTransform(context, first, () => {
    drawSnowflake(context, first.width * 0.44, -first.height * 0.17, 11 * unit, "rgba(250, 246, 238, 0.9)", 1.8 * unit);
    drawStar(context, -first.width * 0.46, -first.height * 0.12, 7 * unit, 3 * unit, 4, "rgba(250, 246, 238, 0.9)");
  });
}

function drawPinkEnvelopeOverlay({ context, size, unit, colors, layout }: OverlayContext) {
  if (layout && !layout.isStrip) {
    const footer = layout.footer;
    drawHeart(
      context,
      footer.x + 18 * unit,
      footer.y + footer.height * 0.52,
      14 * unit,
      "rgba(217, 58, 43, 0.42)",
      -18,
    );
    drawHeart(
      context,
      footer.x + footer.width - 18 * unit,
      footer.y + footer.height * 0.52,
      16 * unit,
      "rgba(217, 58, 43, 0.38)",
      14,
    );
    return;
  }
  drawHeart(context, size.width * 0.12, size.height * 0.17, 16 * unit, "rgba(217, 58, 43, 0.45)", -18);
  drawHeart(context, size.width * 0.88, size.height * 0.86, 20 * unit, "rgba(217, 58, 43, 0.4)", 14);
  context.save();
  context.globalAlpha = 0.55;
  drawHeartStroke(context, size.width * 0.5, size.height * 0.965, 16 * unit, colors.border, 1.4 * unit, 0);
  context.restore();
}

export function drawForegroundOverlay(
  artStyle: string | undefined,
  art: OverlayContext,
) {
  if (!artStyle || artStyle === "none") return;
  if (artStyle === "washi-tape") drawWashiTape(art);
  else if (artStyle === "denim-stars") drawDenimStarsOverlay(art);
  else if (artStyle === "painterly-meadow") drawMeadowOverlay(art);
  else if (artStyle === "snowy-village") drawSnowyVillageOverlay(art);
  else if (artStyle === "gingerbread-gingham") drawGingerbreadOverlay(art);
  else if (artStyle === "fawn-toile") drawFawnOverlay(art);
  else if (artStyle === "pink-envelope") drawPinkEnvelopeOverlay(art);
}
