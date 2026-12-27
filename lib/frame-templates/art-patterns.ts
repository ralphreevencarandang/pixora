import type { CanvasSize } from "@/lib/frame-templates/patterns";
import { drawPaperGrain } from "@/lib/frame-templates/patterns";
import {
  createSeededRandom,
  drawCloud,
  drawStar,
  drawTulip,
} from "@/lib/frame-templates/art-shared";
import type { FrameArtLayout } from "@/lib/frame-templates/frame-layout";

type ArtContext = {
  context: CanvasRenderingContext2D;
  size: CanvasSize;
  unit: number;
  background: string;
  secondary: string;
  colors: { border: string; ink: string; accent: string; paper?: string };
  layout: FrameArtLayout;
};

function drawDenimStars({ context, size, unit, colors }: ArtContext) {
  drawPaperGrain(context, size.width, size.height, "#0D1730", 0.22, unit);
  context.save();
  context.lineWidth = 1 * unit;
  const step = 12 * unit;
  for (let index = 0; index < 3; index++) {
    context.strokeStyle = index % 2 === 0 ? "rgba(160, 184, 220, 0.12)" : "rgba(8, 14, 30, 0.22)";
    context.beginPath();
    for (let x = -size.height; x < size.width + size.height; x += step) {
      context.moveTo(x + index * step * 0.33, 0);
      context.lineTo(x + index * step * 0.33 + size.height, size.height);
    }
    context.stroke();
  }
  context.restore();

  const random = createSeededRandom(41);
  context.save();
  for (let index = 0; index < 18; index++) {
    const x = size.width * (0.05 + random() * 0.9);
    const y = size.height * (0.03 + random() * 0.94);
    const radius = (9 + random() * 13) * unit;
    const rotation = (random() - 0.5) * 0.7;
    drawStar(context, x, y, radius, radius * 0.46, 5, "#8FA8CC", -Math.PI / 2 + rotation);
    context.strokeStyle = "#DCE8F7";
    context.lineWidth = 1.3 * unit;
    context.setLineDash([3 * unit, 2.6 * unit]);
    context.beginPath();
    context.arc(x, y, radius * 1.12, 0, Math.PI * 2);
    context.stroke();
    context.setLineDash([]);
    context.fillStyle = "rgba(234, 242, 252, 0.35)";
    context.beginPath();
    context.arc(x - radius * 0.2, y - radius * 0.18, radius * 0.18, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
  void colors;
}

function drawPainterlyMeadow({ context, size, unit, colors, layout }: ArtContext) {
  const gradient = context.createLinearGradient(0, 0, 0, size.height);
  gradient.addColorStop(0, "#BFDDED");
  gradient.addColorStop(0.52, "#E6F0E8");
  gradient.addColorStop(1, "#F7E9D8");
  context.fillStyle = gradient;
  context.fillRect(0, 0, size.width, size.height);

  drawCloud(context, size.width * 0.22, size.height * 0.115, size.width * 0.38, "rgba(255, 253, 247, 0.86)");
  drawCloud(context, size.width * 0.78, size.height * 0.16, size.width * 0.3, "rgba(255, 253, 247, 0.7)");
  drawCloud(context, size.width * 0.5, size.height * 0.86, size.width * 0.46, "rgba(255, 253, 247, 0.55)");

  context.save();
  context.fillStyle = "#A9C2B3";
  context.beginPath();
  context.moveTo(0, size.height * 0.34);
  context.quadraticCurveTo(size.width * 0.22, size.height * 0.27, size.width * 0.46, size.height * 0.34);
  context.quadraticCurveTo(size.width * 0.72, size.height * 0.25, size.width, size.height * 0.33);
  context.lineTo(size.width, size.height);
  context.lineTo(0, size.height);
  context.closePath();
  context.fill();

  context.fillStyle = "#86A98F";
  context.beginPath();
  context.moveTo(0, size.height * 0.45);
  context.quadraticCurveTo(size.width * 0.3, size.height * 0.38, size.width * 0.58, size.height * 0.45);
  context.quadraticCurveTo(size.width * 0.82, size.height * 0.4, size.width, size.height * 0.44);
  context.lineTo(size.width, size.height);
  context.lineTo(0, size.height);
  context.closePath();
  context.fill();

  context.fillStyle = "#6F947B";
  context.beginPath();
  context.moveTo(0, size.height * 0.865);
  context.quadraticCurveTo(size.width * 0.28, size.height * 0.82, size.width * 0.55, size.height * 0.87);
  context.quadraticCurveTo(size.width * 0.8, size.height * 0.83, size.width, size.height * 0.86);
  context.lineTo(size.width, size.height);
  context.lineTo(0, size.height);
  context.closePath();
  context.fill();
  context.restore();

  drawPaperGrain(context, size.width, size.height, "#35513F", 0.09, unit);

  const random = createSeededRandom(17);
  const tulipColors = ["#FFFDF7", "#FFF6F1", "#FFFDF7", "#F8E9EB"];
  for (let index = 0; index < 9; index++) {
    const x = size.width * (0.06 + index * 0.11 + (random() - 0.5) * 0.03);
    const baseY = layout.isStrip
      ? size.height * (0.965 + random() * 0.03)
      : size.height - 2 * unit;
    const height = layout.isStrip ? (38 + random() * 26) * unit : (24 + random() * 14) * unit;
    drawTulip(context, x, baseY, height, "#4F7A5F", tulipColors[index % tulipColors.length]);
  }
  context.save();
  context.globalAlpha = 0.5;
  drawCloud(context, size.width * 0.5, size.height * 0.962, size.width * 0.9, "rgba(255, 253, 247, 0.38)");
  context.restore();
  void colors;
}

function drawWatercolorChecker({ context, size, unit, background, secondary }: ArtContext) {
  context.fillStyle = background;
  context.fillRect(0, 0, size.width, size.height);

  const random = createSeededRandom(29);
  const columns = 6;
  const cell = size.width / columns;
  const rows = Math.ceil(size.height / cell);
  context.save();
  context.globalAlpha = 0.72;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      if ((row + col) % 2 !== 0) continue;
      context.fillStyle = secondary;
      const jitter = () => (random() - 0.5) * cell * 0.06;
      context.beginPath();
      context.moveTo(col * cell + jitter(), row * cell + jitter());
      context.lineTo((col + 1) * cell + jitter(), row * cell + jitter());
      context.lineTo((col + 1) * cell + jitter(), (row + 1) * cell + jitter());
      context.lineTo(col * cell + jitter(), (row + 1) * cell + jitter());
      context.closePath();
      context.fill();
    }
  }
  context.restore();

  context.save();
  for (let index = 0; index < 26; index++) {
    const x = random() * size.width;
    const y = random() * size.height;
    const radius = (10 + random() * 30) * unit;
    const wash = context.createRadialGradient(x, y, 0, x, y, radius);
    wash.addColorStop(0, "rgba(255, 255, 255, 0.18)");
    wash.addColorStop(1, "rgba(255, 255, 255, 0)");
    context.fillStyle = wash;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();

  drawPaperGrain(context, size.width, size.height, "#FFFFFF", 0.14, unit);
}

export const PATTERN_BACKGROUNDS: Record<string, (art: ArtContext) => void> = {
  "denim-stars": drawDenimStars,
  "painterly-meadow": drawPainterlyMeadow,
  "watercolor-checker": drawWatercolorChecker,
};
