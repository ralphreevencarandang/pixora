import type { CanvasSize } from "@/lib/frame-templates/patterns";
import { drawPaperGrain } from "@/lib/frame-templates/patterns";
import {
  createSeededRandom,
  drawPineTree,
  drawSnowflake,
  drawSprig,
} from "@/lib/frame-templates/art-shared";
import {
  getGingerbreadBandRect,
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

function drawCabin(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  roofColor: string,
) {
  context.save();
  context.fillStyle = "#8A5A3C";
  context.fillRect(x, y, width, height);
  context.fillStyle = "#6D452D";
  for (let row = 1; row < 4; row++) {
    context.fillRect(x, y + (height * row) / 4, width, Math.max(1, height * 0.025));
  }
  context.fillStyle = roofColor;
  context.beginPath();
  context.moveTo(x - width * 0.12, y);
  context.lineTo(x + width / 2, y - height * 0.7);
  context.lineTo(x + width * 1.12, y);
  context.closePath();
  context.fill();
  context.fillStyle = "#FBF8F0";
  context.beginPath();
  context.moveTo(x - width * 0.08, y - height * 0.02);
  context.lineTo(x + width / 2, y - height * 0.68);
  context.lineTo(x + width * 1.08, y - height * 0.02);
  context.lineTo(x + width * 0.88, y - height * 0.02);
  context.lineTo(x + width / 2, y - height * 0.5);
  context.lineTo(x + width * 0.12, y - height * 0.02);
  context.closePath();
  context.fill();
  context.fillStyle = "#F5D27A";
  context.fillRect(x + width * 0.18, y + height * 0.2, width * 0.24, height * 0.26);
  context.fillRect(x + width * 0.58, y + height * 0.2, width * 0.24, height * 0.26);
  context.fillStyle = "#4E3221";
  context.fillRect(x + width * 0.38, y + height * 0.58, width * 0.24, height * 0.42);
  context.fillStyle = "#8A5A3C";
  context.fillRect(x + width * 0.42, y - height * 0.78, width * 0.16, height * 0.42);
  context.restore();
}

function drawSnowyVillage({ context, size, unit, layout }: ArtContext) {
  context.fillStyle = "#EEF2F0";
  context.fillRect(0, 0, size.width, size.height);

  const gradient = context.createLinearGradient(0, 0, 0, size.height);
  gradient.addColorStop(0, "rgba(205, 225, 233, 0.7)");
  gradient.addColorStop(0.55, "rgba(243, 239, 228, 0.2)");
  gradient.addColorStop(1, "rgba(225, 231, 225, 0.85)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, size.width, size.height);

  if (!layout.isStrip) {
    const header = layout.header;
    const footer = layout.footer;
    context.save();
    context.fillStyle = "#FBF9F4";
    context.beginPath();
    context.moveTo(0, footer.y + footer.height * 0.35);
    context.quadraticCurveTo(size.width * 0.22, footer.y + footer.height * 0.12, size.width * 0.46, footer.y + footer.height * 0.32);
    context.quadraticCurveTo(size.width * 0.74, footer.y + footer.height * 0.48, size.width, footer.y + footer.height * 0.28);
    context.lineTo(size.width, size.height);
    context.lineTo(0, size.height);
    context.closePath();
    context.fill();
    context.restore();

    context.save();
    const random = createSeededRandom(71);
    for (let index = 0; index < 26; index++) {
      drawSnowflake(
        context,
        random() * size.width,
        size.height * (0.02 + random() * 0.97),
        (4 + random() * 6) * unit,
        "rgba(255, 255, 255, 0.85)",
        1.4 * unit,
      );
    }
    context.restore();

    context.save();
    context.globalAlpha = 0.92;
    const topMargin = 0.032 * layout.width + 8 * unit;
    const treeBase = header.height - 4 * unit;
    const treeHeight = Math.max(24 * unit, treeBase - topMargin);
    drawPineTree(
      context,
      header.x + header.width * 0.05,
      treeBase,
      treeHeight,
      "#3F6654",
      "#FBF9F4",
    );
    drawPineTree(
      context,
      header.x + header.width * 0.95,
      treeBase,
      treeHeight * 1.04,
      "#2F5746",
      "#FBF9F4",
    );
    const bottomMargin = 0.032 * layout.width + 4 * unit;
    const cabinBottom = size.height - bottomMargin;
    const leftCabinHeight = footer.height * 0.4;
    const leftCabinWidth = leftCabinHeight * 1.45;
    drawCabin(
      context,
      footer.x + footer.width * 0.015,
      cabinBottom - leftCabinHeight,
      leftCabinWidth,
      leftCabinHeight,
      "#B45A4A",
    );
    const rightCabinHeight = footer.height * 0.34;
    const rightCabinWidth = rightCabinHeight * 1.4;
    drawCabin(
      context,
      footer.x + footer.width * 0.9,
      cabinBottom - rightCabinHeight,
      rightCabinWidth,
      rightCabinHeight,
      "#4F6E63",
    );
    context.restore();
    drawPaperGrain(context, size.width, size.height, "#3A4A44", 0.1, unit);
    return;
  }

  context.save();
  context.fillStyle = "#FBF9F4";
  context.beginPath();
  context.moveTo(0, size.height * 0.3);
  context.quadraticCurveTo(size.width * 0.2, size.height * 0.22, size.width * 0.4, size.height * 0.3);
  context.quadraticCurveTo(size.width * 0.65, size.height * 0.35, size.width, size.height * 0.27);
  context.lineTo(size.width, size.height);
  context.lineTo(0, size.height);
  context.closePath();
  context.fill();
  context.beginPath();
  context.moveTo(0, size.height * 0.88);
  context.quadraticCurveTo(size.width * 0.3, size.height * 0.82, size.width * 0.58, size.height * 0.9);
  context.quadraticCurveTo(size.width * 0.8, size.height * 0.95, size.width, size.height * 0.88);
  context.lineTo(size.width, size.height);
  context.lineTo(0, size.height);
  context.closePath();
  context.fill();
  context.restore();

  context.save();
  const random = createSeededRandom(71);
  for (let index = 0; index < 26; index++) {
    drawSnowflake(
      context,
      random() * size.width,
      size.height * (0.02 + random() * 0.97),
      (4 + random() * 7) * unit,
      "rgba(255, 255, 255, 0.85)",
      1.4 * unit,
    );
  }
  context.restore();

  context.save();
  context.globalAlpha = 0.9;
  drawPineTree(context, size.width * 0.12, size.height * 0.36, 78 * unit, "#3F6654", "#FBF9F4");
  drawPineTree(context, size.width * 0.88, size.height * 0.4, 90 * unit, "#2F5746", "#FBF9F4");
  drawPineTree(context, size.width * 0.07, size.height * 0.95, 100 * unit, "#345C4A", "#FBF9F4");
  drawPineTree(context, size.width * 0.93, size.height * 0.96, 108 * unit, "#3F6654", "#FBF9F4");
  drawCabin(context, size.width * 0.34, size.height * 0.095, 46 * unit, 34 * unit, "#B45A4A");
  drawCabin(context, size.width * 0.64, size.height * 0.105, 40 * unit, 30 * unit, "#4F6E63");
  drawCabin(context, size.width * 0.43, size.height * 0.94, 52 * unit, 38 * unit, "#B45A4A");
  drawCabin(context, size.width * 0.7, size.height * 0.945, 42 * unit, 32 * unit, "#8C4C3D");
  context.restore();

  context.save();
  context.strokeStyle = "#6E7F86";
  context.fillStyle = "#6E7F86";
  context.lineWidth = 1.3 * unit;
  for (const offset of [0, 16]) {
    const x = size.width * 0.53 + offset * unit;
    const y = size.height * 0.955;
    context.beginPath();
    context.arc(x, y - 9 * unit, 3 * unit, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.moveTo(x, y - 5 * unit);
    context.lineTo(x, y + 3 * unit);
    context.moveTo(x - 4 * unit, y - 1 * unit);
    context.lineTo(x + 5 * unit, y - 5 * unit);
    context.moveTo(x, y + 3 * unit);
    context.lineTo(x - 4 * unit, y + 9 * unit);
    context.moveTo(x, y + 3 * unit);
    context.lineTo(x + 4 * unit, y + 9 * unit);
    context.stroke();
  }
  context.restore();
  drawPaperGrain(context, size.width, size.height, "#3A4A44", 0.1, unit);
}

function drawGingerbreadGingham({ context, size, unit, layout }: ArtContext) {
  const split = layout.isStrip ? size.width * 0.58 : layout.centerX;
  context.fillStyle = "#7B1E26";
  context.fillRect(0, 0, size.width, size.height);
  context.fillStyle = "#F3E6D3";
  context.fillRect(0, 0, split, size.height);

  const cell = 22 * unit;
  context.save();
  context.beginPath();
  context.rect(0, 0, split, size.height);
  context.clip();
  context.globalAlpha = 0.5;
  context.fillStyle = "#8E2630";
  for (let row = 0; row < Math.ceil(size.height / cell); row++) {
    if (row % 2 === 0) context.fillRect(0, row * cell, split, cell);
  }
  context.globalAlpha = 0.4;
  for (let col = 0; col < Math.ceil(split / cell); col++) {
    if (col % 2 === 0) context.fillRect(col * cell, 0, cell, size.height);
  }
  context.globalAlpha = 0.9;
  context.fillStyle = "#7B1E26";
  for (let row = 0; row < Math.ceil(size.height / cell); row++) {
    for (let col = 0; col < Math.ceil(split / cell); col++) {
      if (row % 2 === 0 && col % 2 === 0) context.fillRect(col * cell, row * cell, cell, cell);
    }
  }
  context.restore();

  context.save();
  context.fillStyle = "rgba(123, 30, 38, 0.35)";
  context.beginPath();
  context.moveTo(split, 0);
  context.lineTo(size.width, 0);
  context.lineTo(size.width, size.height);
  context.lineTo(split, size.height);
  context.closePath();
  context.fill();
  context.restore();

  if (!layout.isStrip) {
    const band = getGingerbreadBandRect(layout);
    context.save();
    context.fillStyle = "rgba(48, 8, 12, 0.46)";
    context.fillRect(0, 0, size.width, layout.header.height);
    context.fillRect(0, layout.footer.y, size.width, Math.max(0, band.y - layout.footer.y));
    context.restore();

    context.save();
    context.fillStyle = "#6B161E";
    context.fillRect(band.x, band.y, band.width, band.height);
    context.fillStyle = "#F3E6D3";
    context.fillRect(band.x, band.y, band.width, 4 * unit);
    context.fillRect(band.x, band.y + 7 * unit, band.width, 1.6 * unit);
    const flakeSize = Math.min(16 * unit, band.height * 0.32);
    const flakeY = band.y + band.height * 0.56;
    for (let x = 26 * unit; x < size.width; x += 54 * unit) {
      drawSnowflake(context, x, flakeY, flakeSize, "#F3E6D3", Math.max(1.2, flakeSize * 0.14));
    }
    context.restore();
    drawPaperGrain(context, size.width, size.height, "#2B0B0E", 0.14, unit);
    return;
  }

  const bandTop = size.height * 0.905;
  context.save();
  context.fillStyle = "#6B161E";
  context.fillRect(0, bandTop, size.width, size.height - bandTop);
  context.fillStyle = "#F3E6D3";
  context.fillRect(0, bandTop, size.width, 5 * unit);
  context.fillRect(0, bandTop + 9 * unit, size.width, 2 * unit);
  for (let x = 26 * unit; x < size.width; x += 54 * unit) {
    drawSnowflake(context, x, bandTop + 40 * unit, 15 * unit, "#F3E6D3", 2.2 * unit);
  }
  context.restore();

  context.save();
  context.globalAlpha = 0.9;
  drawSprig(context, -6 * unit, size.height * 0.86, 100 * unit, "#2F5746", -0.25);
  drawSprig(context, size.width + 6 * unit, size.height * 0.865, 96 * unit, "#3F6654", Math.PI + 0.25);
  context.restore();
  drawPaperGrain(context, size.width, size.height, "#2B0B0E", 0.14, unit);
}

function drawFawn(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  color: string,
) {
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  context.fillStyle = color;
  context.beginPath();
  context.ellipse(-16, 0, 34, 20, 0, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.ellipse(14, -24, 12, 26, -0.28, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.ellipse(28, -46, 13, 10, 0.15, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.ellipse(42, -42, 8, 6, 0.3, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.moveTo(18, -52);
  context.quadraticCurveTo(8, -72, 0, -80);
  context.quadraticCurveTo(10, -74, 22, -58);
  context.fill();
  context.beginPath();
  context.moveTo(28, -54);
  context.quadraticCurveTo(24, -76, 16, -86);
  context.quadraticCurveTo(30, -78, 34, -56);
  context.fill();
  context.beginPath();
  context.moveTo(6, -70);
  context.lineTo(-4, -82);
  context.lineTo(2, -78);
  context.lineTo(4, -90);
  context.lineTo(10, -76);
  context.closePath();
  context.fill();
  context.beginPath();
  context.moveTo(20, -76);
  context.lineTo(16, -90);
  context.lineTo(22, -84);
  context.lineTo(26, -96);
  context.lineTo(27, -78);
  context.closePath();
  context.fill();
  context.beginPath();
  for (const legX of [-38, -18, 10, -4]) {
    context.moveTo(legX, 10);
    context.lineTo(legX - 3, 52);
    context.lineTo(legX + 5, 52);
    context.lineTo(legX + 6, 10);
  }
  context.fill();
  context.fillStyle = "rgba(255, 248, 236, 0.7)";
  for (const [spotX, spotY] of [[-28, -8], [-12, 4], [-30, 6], [0, -10], [8, 2]]) {
    context.beginPath();
    context.arc(spotX, spotY, 2.4, 0, Math.PI * 2);
    context.fill();
  }
  context.fillStyle = "#3F3428";
  context.beginPath();
  context.arc(36, -48, 1.8, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawFawnToile({ context, size, unit, layout }: ArtContext) {
  context.fillStyle = "#E9E1D2";
  context.fillRect(0, 0, size.width, size.height);

  const random = createSeededRandom(83);
  context.save();
  context.globalAlpha = 0.14;
  for (let index = 0; index < 46; index++) {
    const x = random() * size.width;
    const y = random() * size.height;
    const angle = random() * Math.PI * 2;
    drawSprig(context, x, y, (26 + random() * 22) * unit, "#8E7A5F", angle);
  }
  context.restore();

  if (!layout.isStrip) {
    const header = layout.header;
    const footer = layout.footer;
    context.save();
    context.globalAlpha = 0.75;
    drawSprig(
      context,
      header.x - 4 * unit,
      header.y + header.height * 0.18,
      54 * unit,
      "#6F7F6D",
      0.4,
    );
    drawSprig(
      context,
      header.x + header.width + 4 * unit,
      header.y + header.height * 0.22,
      56 * unit,
      "#6F7F6D",
      Math.PI - 0.35,
    );
    context.restore();

    const bottomMargin = 0.032 * layout.width + 4 * unit;
    const footerBottom = size.height - bottomMargin;
    context.save();
    context.globalAlpha = 0.18;
    for (let index = 0; index < 6; index++) {
      drawSprig(
        context,
        footer.x + footer.width * (0.02 + index * 0.12),
        footerBottom - 2 * unit,
        (28 + (index % 3) * 8) * unit,
        "#7E917F",
        -0.2 + (index % 3) * 0.2,
      );
    }
    context.restore();

    const fawnScale = 0.55 * unit;
    const fawnX = footer.x + footer.width * 0.85;
    const fawnY = footerBottom - 52 * fawnScale;
    drawFawn(context, fawnX, fawnY, fawnScale, "#B08A63");
    context.save();
    context.fillStyle = "rgba(250, 246, 238, 0.75)";
    context.beginPath();
    context.ellipse(
      fawnX,
      footerBottom - 2 * unit,
      32 * unit,
      6 * unit,
      0,
      0,
      Math.PI * 2,
    );
    context.fill();
    context.restore();
    drawPaperGrain(context, size.width, size.height, "#4A3B2A", 0.13, unit);
    return;
  }

  context.save();
  context.globalAlpha = 0.75;
  drawSprig(context, -8 * unit, 22 * unit, 92 * unit, "#6F7F6D", 0.4);
  drawSprig(context, size.width + 8 * unit, 28 * unit, 96 * unit, "#6F7F6D", Math.PI - 0.35);
  context.restore();

  context.save();
  context.globalAlpha = 0.14;
  for (let index = 0; index < 8; index++) {
    drawSprig(
      context,
      size.width * (0.04 + index * 0.13),
      size.height * 0.965,
      (42 + (index % 3) * 10) * unit,
      "#7E917F",
      -0.2 + (index % 3) * 0.2,
    );
  }
  context.restore();

  drawFawn(context, size.width * 0.81, size.height * 0.895, 1.15 * unit, "#B08A63");
  context.save();
  context.fillStyle = "rgba(250, 246, 238, 0.75)";
  context.beginPath();
  context.ellipse(size.width * 0.81, size.height * 0.965, 58 * unit, 12 * unit, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();

  drawPaperGrain(context, size.width, size.height, "#4A3B2A", 0.13, unit);
}

export const CHRISTMAS_BACKGROUNDS: Record<string, (art: ArtContext) => void> = {
  "snowy-village": drawSnowyVillage,
  "gingerbread-gingham": drawGingerbreadGingham,
  "fawn-toile": drawFawnToile,
};
