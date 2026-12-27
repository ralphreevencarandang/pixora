import type { CanvasSize } from "@/lib/frame-templates/patterns";
import { drawPaperGrain } from "@/lib/frame-templates/patterns";
import {
  getCrushBannerRect,
  getCrushCalloutRect,
  getNorthPoleWishlistRect,
  type FrameArtLayout,
} from "@/lib/frame-templates/frame-layout";

type ArtContext = {
  context: CanvasRenderingContext2D;
  size: CanvasSize;
  unit: number;
  background: string;
  secondary: string;
  colors: { border: string; ink: string; accent: string; paper?: string };
  layout: FrameArtLayout;
};

function drawFillerLines(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  rows: number,
  lineHeight: number,
  color: string,
  unit: number,
) {
  context.save();
  context.fillStyle = color;
  context.globalAlpha = 0.42;
  for (let row = 0; row < rows; row++) {
    const rowWidth = width * (row === rows - 1 ? 0.62 : 0.9 + ((row * 37) % 10) / 100);
    context.fillRect(x, y + row * lineHeight, rowWidth, Math.max(1.2, 1.4 * unit));
  }
  context.restore();
}

function drawDailyUs({ context, size, unit, colors, layout }: ArtContext) {
  drawPaperGrain(context, size.width, size.height, colors.ink, 0.18, unit);
  if (!layout.isStrip) {
    context.save();
    context.globalAlpha = 0.08;
    context.fillStyle = colors.ink;
    for (let x = 0; x < size.width; x += 4 * unit) {
      if ((x / (4 * unit)) % 3 === 0) context.fillRect(x, 0, unit, size.height);
    }
    context.restore();
    context.save();
    context.globalAlpha = 0.45;
    context.fillStyle = colors.ink;
    context.fillRect(
      layout.header.x,
      layout.header.height - 6 * unit,
      layout.header.width,
      1.4 * unit,
    );
    context.restore();
    return;
  }
  context.save();
  context.globalAlpha = 0.08;
  context.fillStyle = colors.ink;
  context.fillRect(0, size.height * 0.497, size.width, 1.2 * unit);
  context.restore();

  const columnX = size.width * 0.745;
  const columnWidth = size.width * 0.225;
  context.save();
  context.strokeStyle = colors.ink;
  context.globalAlpha = 0.55;
  context.lineWidth = 1.2 * unit;
  context.beginPath();
  context.moveTo(columnX - 10 * unit, size.height * 0.16);
  context.lineTo(columnX - 10 * unit, size.height * 0.83);
  context.stroke();
  context.restore();

  drawFillerLines(context, columnX, size.height * 0.385, columnWidth, 4, 9 * unit, colors.ink, unit);
  drawFillerLines(context, columnX, size.height * 0.735, columnWidth, 4, 9 * unit, colors.ink, unit);
  drawFillerLines(context, columnX, size.height * 0.465, columnWidth, 2, 9 * unit, colors.ink, unit);
  context.save();
  context.globalAlpha = 0.09;
  context.fillStyle = colors.ink;
  for (let x = 0; x < size.width; x += 4 * unit) {
    if ((x / (4 * unit)) % 3 === 0) context.fillRect(x, 0, unit, size.height);
  }
  context.restore();
}

function drawDailyCrush({ context, size, unit, colors, layout }: ArtContext) {
  drawPaperGrain(context, size.width, size.height, colors.ink, 0.1, unit);

  if (!layout.isStrip) {
    const banner = getCrushBannerRect(layout);
    context.save();
    context.fillStyle = colors.accent;
    context.fillRect(banner.x, banner.y, banner.width, banner.height);
    context.fillStyle = "#B81C1C";
    context.fillRect(
      banner.x,
      banner.y + banner.height - 4 * unit,
      banner.width,
      4 * unit,
    );
    context.fillStyle = colors.accent;
    context.fillRect(
      layout.header.x,
      layout.header.height - 6 * unit,
      layout.header.width,
      2.6 * unit,
    );
    context.restore();

    const callout = getCrushCalloutRect(layout);
    context.save();
    context.fillStyle = colors.accent;
    context.fillRect(callout.x, callout.y, callout.width, callout.height);
    context.fillStyle = "#FFFDF8";
    context.fillRect(
      callout.x + 6 * unit,
      callout.y + 6 * unit,
      callout.width - 12 * unit,
      callout.height - 12 * unit,
    );
    context.fillStyle = colors.accent;
    context.fillRect(
      callout.x + 12 * unit,
      callout.y + 12 * unit,
      callout.width - 24 * unit,
      callout.height - 24 * unit,
    );
    context.restore();
    return;
  }

  context.save();
  context.fillStyle = colors.accent;
  context.fillRect(size.width * 0.025, size.height * 0.03, size.width * 0.95, size.height * 0.064);
  context.fillStyle = "#B81C1C";
  context.fillRect(size.width * 0.025, size.height * 0.03 + size.height * 0.064 - 4 * unit, size.width * 0.95, 4 * unit);
  context.restore();

  context.save();
  context.fillStyle = colors.ink;
  context.fillRect(size.width * 0.07, size.height * 0.146, size.width * 0.84, 1.4 * unit);
  context.fillStyle = colors.accent;
  context.fillRect(size.width * 0.07, size.height * 0.151, size.width * 0.84, 2.6 * unit);
  context.restore();

  context.save();
  context.fillStyle = colors.accent;
  context.fillRect(size.width * 0.06, size.height * 0.875, size.width * 0.4, size.height * 0.1);
  context.fillStyle = "#FFFDF8";
  context.fillRect(size.width * 0.066, size.height * 0.879, size.width * 0.388, size.height * 0.09);
  context.fillStyle = colors.accent;
  context.fillRect(size.width * 0.072, size.height * 0.883, size.width * 0.376, size.height * 0.082);
  context.restore();
}

function drawAngieTimes({ context, size, unit, colors, layout }: ArtContext) {
  drawPaperGrain(context, size.width, size.height, colors.ink, 0.12, unit);
  if (!layout.isStrip) {
    const header = layout.header;
    const footer = layout.footer;
    context.save();
    context.strokeStyle = colors.ink;
    context.lineWidth = 1.2 * unit;
    context.globalAlpha = 0.5;
    context.beginPath();
    context.moveTo(header.x, header.height - 6 * unit);
    context.lineTo(header.x + header.width, header.height - 6 * unit);
    context.moveTo(footer.x, footer.y + footer.height * 0.1);
    context.lineTo(footer.x + footer.width, footer.y + footer.height * 0.1);
    context.stroke();
    context.globalAlpha = 0.28;
    for (const column of [0.335, 0.665]) {
      const lineX = footer.x + footer.width * column;
      context.beginPath();
      context.moveTo(lineX, footer.y + footer.height * 0.14);
      context.lineTo(lineX, footer.y + footer.height * 0.86);
      context.stroke();
    }
    context.restore();
    return;
  }
  context.save();
  context.strokeStyle = colors.ink;
  context.lineWidth = 1.2 * unit;
  context.globalAlpha = 0.6;

  context.strokeRect(
    size.width * 0.04,
    size.height * 0.16,
    size.width * 0.23,
    size.height * 0.17,
  );
  context.setLineDash([5 * unit, 4 * unit]);
  context.strokeStyle = colors.accent;
  context.strokeRect(
    size.width * 0.05,
    size.height * 0.17,
    size.width * 0.21,
    size.height * 0.15,
  );
  context.setLineDash([]);
  context.strokeStyle = colors.ink;

  const gridX = size.width * 0.05;
  const gridY = size.height * 0.42;
  const gridSize = size.width * 0.21;
  const cell = gridSize / 5;
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 5; col++) {
      const isBlock = (row === 0 && col === 1) || (row === 2 && col === 2) || (row === 4 && col === 3) || (row === 1 && col === 4);
      context.globalAlpha = isBlock ? 0.78 : 0.28;
      context.fillStyle = colors.ink;
      context.fillRect(gridX + col * cell, gridY + row * cell, cell, cell);
      context.globalAlpha = 0.7;
      context.strokeRect(gridX + col * cell, gridY + row * cell, cell, cell);
    }
  }

  context.globalAlpha = 0.45;
  context.beginPath();
  context.moveTo(size.width * 0.05, size.height * 0.82);
  context.lineTo(size.width * 0.95, size.height * 0.82);
  context.stroke();
  context.globalAlpha = 0.3;
  for (const column of [0.345, 0.65]) {
    context.beginPath();
    context.moveTo(size.width * column, size.height * 0.84);
    context.lineTo(size.width * column, size.height * 0.96);
    context.stroke();
  }
  context.restore();
}

function drawNorthPolePost({ context, size, unit, colors, layout }: ArtContext) {
  drawPaperGrain(context, size.width, size.height, colors.ink, 0.16, unit);
  context.save();
  context.lineWidth = 3.2 * unit;
  context.strokeStyle = "#A62B2B";
  context.strokeRect(size.width * 0.022, size.height * 0.009, size.width * 0.956, size.height * 0.982);
  context.lineWidth = 1.8 * unit;
  context.strokeStyle = colors.accent;
  context.strokeRect(size.width * 0.03, size.height * 0.012, size.width * 0.94, size.height * 0.976);

  if (!layout.isStrip) {
    const footer = layout.footer;
    context.strokeStyle = colors.ink;
    context.globalAlpha = 0.45;
    context.lineWidth = 1.2 * unit;
    context.beginPath();
    context.moveTo(footer.x, footer.y + footer.height * 0.08);
    context.lineTo(footer.x + footer.width, footer.y + footer.height * 0.08);
    context.stroke();
    context.beginPath();
    const dividerX = footer.x + footer.width * 0.335;
    context.moveTo(dividerX, footer.y + footer.height * 0.12);
    context.lineTo(dividerX, footer.y + footer.height * 0.9);
    context.stroke();
    context.globalAlpha = 1;
    context.strokeStyle = colors.accent;
    const wishlist = getNorthPoleWishlistRect(layout);
    context.lineWidth = 2.4 * unit;
    context.strokeRect(wishlist.x, wishlist.y, wishlist.width, wishlist.height);
    context.lineWidth = 1 * unit;
    context.strokeRect(
      wishlist.x + 8 * unit,
      wishlist.y + 6 * unit,
      wishlist.width - 16 * unit,
      wishlist.height - 12 * unit,
    );
    context.restore();
    return;
  }

  context.strokeStyle = colors.ink;
  context.globalAlpha = 0.45;
  context.lineWidth = 1.2 * unit;
  context.beginPath();
  context.moveTo(size.width * 0.055, size.height * 0.832);
  context.lineTo(size.width * 0.945, size.height * 0.832);
  context.stroke();
  context.beginPath();
  context.moveTo(size.width * 0.34, size.height * 0.845);
  context.lineTo(size.width * 0.34, size.height * 0.958);
  context.stroke();

  context.globalAlpha = 1;
  context.strokeStyle = colors.accent;
  context.lineWidth = 2.4 * unit;
  context.strokeRect(size.width * 0.675, size.height * 0.845, size.width * 0.272, size.height * 0.12);
  context.lineWidth = 1 * unit;
  context.strokeRect(size.width * 0.685, size.height * 0.852, size.width * 0.252, size.height * 0.106);
  context.restore();
}

export const NEWSPAPER_BACKGROUNDS: Record<string, (art: ArtContext) => void> = {
  "daily-us": drawDailyUs,
  "daily-crush": drawDailyCrush,
  "angie-times": drawAngieTimes,
  "north-pole-post": drawNorthPolePost,
};
