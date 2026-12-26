import type { CanvasSize } from "@/lib/frame-templates/patterns";
import { drawPaperGrain, hexToRgba } from "@/lib/frame-templates/patterns";
import { createSeededRandom, drawHeart, drawSprig } from "@/lib/frame-templates/art-shared";

type ArtContext = {
  context: CanvasRenderingContext2D;
  size: CanvasSize;
  unit: number;
  background: string;
  secondary: string;
  colors: { border: string; ink: string; accent: string; paper?: string };
};

function drawCraftPaper({ context, size, unit, background, colors }: ArtContext) {
  context.fillStyle = background;
  context.fillRect(0, 0, size.width, size.height);

  const random = createSeededRandom(53);
  context.save();
  for (let index = 0; index < 180; index++) {
    const x = random() * size.width;
    const y = random() * size.height;
    const length = (4 + random() * 16) * unit;
    const angle = random() * Math.PI;
    context.strokeStyle = random() > 0.5 ? "rgba(255, 248, 232, 0.18)" : "rgba(70, 48, 30, 0.16)";
    context.lineWidth = (0.7 + random() * 0.8) * unit;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
    context.stroke();
  }
  context.restore();

  context.save();
  context.strokeStyle = hexToRgba(colors.ink, 0.18);
  context.lineWidth = 2 * unit;
  context.setLineDash([10 * unit, 5 * unit]);
  context.strokeRect(10 * unit, 10 * unit, size.width - 20 * unit, size.height - 20 * unit);
  context.restore();

  context.save();
  context.globalAlpha = 0.14;
  context.fillStyle = colors.ink;
  for (let y = size.height * 0.2; y < size.height * 0.86; y += 34 * unit) {
    context.fillRect(size.width * 0.06, y, size.width * 0.88, 1 * unit);
  }
  context.restore();

  drawPaperGrain(context, size.width, size.height, colors.ink, 0.16, unit);

  drawSprig(context, size.width * 0.84, size.height * 0.925, 72 * unit, hexToRgba(colors.ink, 0.28), -0.5);
  drawSprig(context, size.width * 0.1, size.height * 0.075, 56 * unit, hexToRgba(colors.ink, 0.22), 0.35);
}

function drawPinkEnvelope({ context, size, unit, colors }: ArtContext) {
  context.fillStyle = "#F6D9DE";
  context.fillRect(0, 0, size.width, size.height);

  context.save();
  context.globalAlpha = 0.35;
  const cell = 18 * unit;
  context.fillStyle = "#E9B5C1";
  for (let row = 0; row < Math.ceil(size.height / cell); row++) {
    for (let col = 0; col < Math.ceil(size.width / cell); col++) {
      if ((row + col) % 2 === 0) {
        context.fillRect(col * cell, row * cell, cell * 1.1, cell * 1.1);
      }
    }
  }
  context.restore();

  context.save();
  context.fillStyle = "#F9E4E8";
  context.beginPath();
  context.moveTo(0, 0);
  context.lineTo(size.width, 0);
  context.lineTo(size.width, size.height * 0.088);
  context.lineTo(size.width / 2, size.height * 0.108);
  context.lineTo(0, size.height * 0.088);
  context.closePath();
  context.fill();
  context.strokeStyle = "rgba(201, 75, 89, 0.28)";
  context.lineWidth = 1.6 * unit;
  context.stroke();
  context.restore();

  const sealX = size.width / 2;
  const sealY = size.height * 0.063;
  const sealRadius = size.width * 0.046;
  context.save();
  context.fillStyle = "rgba(120, 30, 42, 0.18)";
  context.beginPath();
  context.arc(sealX + 2 * unit, sealY + 3 * unit, sealRadius, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = colors.accent;
  context.beginPath();
  context.arc(sealX, sealY, sealRadius, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#F3B8BE";
  context.lineWidth = 1.6 * unit;
  context.beginPath();
  context.arc(sealX, sealY, sealRadius * 0.78, 0, Math.PI * 2);
  context.stroke();
  context.restore();
  drawHeart(context, sealX, sealY, sealRadius * 1.2, "#FFF3F4");

  context.save();
  context.globalAlpha = 0.24;
  const random = createSeededRandom(23);
  for (let index = 0; index < 14; index++) {
    drawHeart(
      context,
      random() * size.width,
      size.height * (0.14 + random() * 0.84),
      (8 + random() * 8) * unit,
      "#D98A9B",
      (random() - 0.5) * 50,
    );
  }
  context.restore();
  drawPaperGrain(context, size.width, size.height, "#9B4B5A", 0.1, unit);
}

export const SCRAPBOOK_BACKGROUNDS: Record<string, (art: ArtContext) => void> = {
  "craft-paper": drawCraftPaper,
  "pink-envelope": drawPinkEnvelope,
};
