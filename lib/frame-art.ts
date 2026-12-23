import { GHOST_PATH, HEART_PATH, SPARKLE_PATH, circlePath } from "@/lib/art-paths";
import type { FrameOption } from "@/lib/frames";
import { PALETTE } from "@/lib/palette";

function strokeRing(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  inset: number,
  lineWidth: number,
  color: string,
  dash?: number[],
) {
  context.save();
  context.strokeStyle = color;
  context.lineWidth = lineWidth;
  if (dash) context.setLineDash(dash);
  context.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
  context.restore();
}

function drawShape(
  context: CanvasRenderingContext2D,
  pathData: string,
  centerX: number,
  centerY: number,
  size: number,
  fill: string,
  rotationDegrees = 0,
) {
  context.save();
  context.translate(centerX, centerY);
  context.rotate((rotationDegrees * Math.PI) / 180);
  context.scale(size / 100, size / 100);
  context.translate(-50, -50);
  context.fillStyle = fill;
  context.fill(new Path2D(pathData));
  context.restore();
}

function fillCircle(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  radius: number,
  color: string,
) {
  context.fillStyle = color;
  context.fill(new Path2D(circlePath(centerX, centerY, radius)));
}

function drawGrain(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  unit: number,
) {
  context.save();
  context.globalAlpha = 0.14;
  context.fillStyle = PALETTE.ink;
  const step = 29 * unit;
  for (let y = 0, row = 0; y < height; y += step, row++) {
    for (let x = 0, col = 0; x < width; x += step, col++) {
      const noiseX = Math.sin(col * 12.9898 + row * 78.233) * 43758.5453;
      const noiseY = Math.sin(col * 39.346 + row * 11.135) * 24634.6345;
      const nx = noiseX - Math.floor(noiseX);
      const ny = noiseY - Math.floor(noiseY);
      context.fillRect(x + nx * step, y + ny * step, 1.4 * unit, 1.4 * unit);
    }
  }
  context.restore();
}

function drawPixelBorder(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  cell: number,
  color: string,
) {
  context.save();
  context.fillStyle = color;
  const columns = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  for (let col = 0; col < columns; col++) {
    if (col % 2 === 0) {
      context.fillRect(col * cell, 0, cell, cell);
    } else {
      context.fillRect(col * cell, height - cell, cell, cell);
    }
  }
  for (let row = 1; row < rows - 1; row++) {
    if (row % 2 === 0) {
      context.fillRect(0, row * cell, cell, cell);
    } else {
      context.fillRect(width - cell, row * cell, cell, cell);
    }
  }
  context.restore();
}

function drawPixelStar(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  size: number,
  color: string,
) {
  const cell = size / 3;
  context.fillStyle = color;
  context.fillRect(centerX - cell / 2, centerY - cell * 1.5, cell, cell * 3);
  context.fillRect(centerX - cell * 1.5, centerY - cell / 2, cell * 3, cell);
}

function drawHeartRow(
  context: CanvasRenderingContext2D,
  positions: { x: number; y: number }[],
  size: number,
  fill: string,
) {
  for (const position of positions) {
    drawShape(context, HEART_PATH, position.x, position.y, size, fill);
  }
}

function drawGhost(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  size: number,
) {
  drawShape(context, GHOST_PATH, centerX, centerY, size, PALETTE.paperWarm);
  fillCircle(context, centerX - size * 0.12, centerY - size * 0.08, size * 0.055, PALETTE.ink);
  fillCircle(context, centerX + size * 0.12, centerY - size * 0.08, size * 0.055, PALETTE.ink);
}

function drawCornerWeb(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation: number,
  unit: number,
) {
  context.save();
  context.translate(x, y);
  context.rotate(rotation);
  context.strokeStyle = PALETTE.ink;
  context.lineWidth = 1.6 * unit;
  for (let step = 0; step <= 4; step++) {
    const angle = (step * Math.PI) / 8;
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    context.stroke();
  }
  for (const fraction of [0.45, 0.78]) {
    context.beginPath();
    context.arc(0, 0, radius * fraction, 0, Math.PI / 2);
    context.stroke();
  }
  context.restore();
}

function drawSnowflake(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  size: number,
  color: string,
  unit: number,
) {
  context.save();
  context.strokeStyle = color;
  context.lineWidth = 2.4 * unit;
  context.lineCap = "round";
  for (let arm = 0; arm < 6; arm++) {
    const angle = (Math.PI / 3) * arm;
    const endX = centerX + Math.cos(angle) * size;
    const endY = centerY + Math.sin(angle) * size;
    context.beginPath();
    context.moveTo(centerX, centerY);
    context.lineTo(endX, endY);
    context.stroke();
    const branchX = centerX + Math.cos(angle) * size * 0.62;
    const branchY = centerY + Math.sin(angle) * size * 0.62;
    for (const spread of [-Math.PI / 4, Math.PI / 4]) {
      context.beginPath();
      context.moveTo(branchX, branchY);
      context.lineTo(
        branchX + Math.cos(angle + spread) * size * 0.34,
        branchY + Math.sin(angle + spread) * size * 0.34,
      );
      context.stroke();
    }
  }
  context.restore();
}

function drawFrameArt(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  frame: FrameOption,
) {
  const unit = width / 600;

  switch (frame.id) {
    case "double-rule": {
      strokeRing(context, width, height, 8 * unit, 6 * unit, PALETTE.ink);
      strokeRing(context, width, height, 19 * unit, 2 * unit, PALETTE.ink);
      break;
    }
    case "newsprint": {
      drawGrain(context, width, height, unit);
      strokeRing(context, width, height, 14 * unit, 1.5 * unit, PALETTE.ink);
      for (const [x, y] of [
        [14 * unit, 14 * unit],
        [width - 14 * unit, 14 * unit],
        [14 * unit, height - 14 * unit],
        [width - 14 * unit, height - 14 * unit],
      ]) {
        context.fillStyle = PALETTE.ink;
        context.fillRect(x - 3 * unit, y - 3 * unit, 6 * unit, 6 * unit);
      }
      break;
    }
    case "film": {
      context.fillStyle = PALETTE.paper;
      for (let y = 26 * unit; y < height - 34 * unit; y += 42 * unit) {
        context.fillRect(12 * unit, y, 13 * unit, 22 * unit);
        context.fillRect(width - 25 * unit, y, 13 * unit, 22 * unit);
      }
      break;
    }
    case "ticket": {
      drawGrain(context, width, height, unit);
      strokeRing(context, width, height, 12 * unit, 2.5 * unit, PALETTE.ink, [
        12 * unit,
        8 * unit,
      ]);
      for (const [x, y] of [
        [30 * unit, 30 * unit],
        [width - 30 * unit, 30 * unit],
        [30 * unit, height - 30 * unit],
        [width - 30 * unit, height - 30 * unit],
      ]) {
        fillCircle(context, x, y, 4 * unit, PALETTE.accent);
      }
      break;
    }
    case "checker": {
      const cell = 12 * unit;
      for (let col = 0; col < Math.ceil(width / cell); col++) {
        for (let row = 0; row < 2; row++) {
          if ((col + row) % 2 === 0) {
            context.fillStyle = PALETTE.ink;
            context.fillRect(col * cell, row * cell, cell, cell);
            context.fillRect(col * cell, height - (row + 1) * cell, cell, cell);
          }
        }
      }
      for (let row = 2; row < Math.ceil(height / cell) - 2; row++) {
        for (let col = 0; col < 2; col++) {
          if ((row + col) % 2 === 0) {
            context.fillStyle = PALETTE.ink;
            context.fillRect(col * cell, row * cell, cell, cell);
            context.fillRect(width - (col + 1) * cell, row * cell, cell, cell);
          }
        }
      }
      break;
    }
    case "love-letter": {
      drawGrain(context, width, height, unit);
      strokeRing(context, width, height, 10 * unit, 4 * unit, PALETTE.accent);
      strokeRing(context, width, height, 20 * unit, 1.5 * unit, PALETTE.accent, [
        6 * unit,
        6 * unit,
      ]);
      const hearts: { x: number; y: number }[] = [];
      for (let y = 100 * unit; y <= height - 110 * unit; y += 140 * unit) {
        hearts.push({ x: 35 * unit, y }, { x: width - 35 * unit, y });
      }
      drawHeartRow(context, hearts, 14 * unit, PALETTE.accent);
      break;
    }
    case "heart-band": {
      strokeRing(context, width, height, 16 * unit, 18 * unit, PALETTE.accent);
      const hearts: { x: number; y: number }[] = [];
      for (let x = 16 * unit; x <= width - 16 * unit; x += 36 * unit) {
        hearts.push({ x, y: 16 * unit }, { x, y: height - 16 * unit });
      }
      for (let y = 52 * unit; y <= height - 52 * unit; y += 36 * unit) {
        hearts.push({ x: 16 * unit, y }, { x: width - 16 * unit, y });
      }
      drawHeartRow(context, hearts, 12 * unit, PALETTE.paper);
      break;
    }
    case "ghost": {
      strokeRing(context, width, height, 14 * unit, 2 * unit, PALETTE.paper);
      for (let y = 110 * unit, index = 0; y <= height - 130 * unit; y += 120 * unit, index++) {
        const color = index % 3 === 0 ? PALETTE.accent : PALETTE.paperWarm;
        drawShape(context, SPARKLE_PATH, 30 * unit, y, 14 * unit, color);
        drawShape(
          context,
          SPARKLE_PATH,
          width - 30 * unit,
          y + 60 * unit,
          11 * unit,
          PALETTE.paperWarm,
        );
      }
      drawGhost(context, 56 * unit, height - 40 * unit, 32 * unit);
      drawGhost(context, width - 56 * unit, height - 40 * unit, 32 * unit);
      break;
    }
    case "cobweb": {
      drawGrain(context, width, height, unit);
      strokeRing(context, width, height, 12 * unit, 3 * unit, PALETTE.ink);
      drawCornerWeb(context, 4 * unit, 4 * unit, 32 * unit, 0, unit);
      drawCornerWeb(context, width - 4 * unit, 4 * unit, 32 * unit, Math.PI / 2, unit);
      drawCornerWeb(context, width - 4 * unit, height - 4 * unit, 32 * unit, Math.PI, unit);
      drawCornerWeb(context, 4 * unit, height - 4 * unit, 32 * unit, -Math.PI / 2, unit);
      break;
    }
    case "candy-cane": {
      context.save();
      context.beginPath();
      context.rect(0, 0, width, height);
      context.rect(28 * unit, 28 * unit, width - 56 * unit, height - 56 * unit);
      context.clip("evenodd");
      context.strokeStyle = PALETTE.accent;
      context.lineWidth = 11 * unit;
      for (let x = -height; x < width + height; x += 26 * unit) {
        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x + height, height);
        context.stroke();
      }
      context.restore();
      strokeRing(context, width, height, 28 * unit, 2 * unit, PALETTE.ink);
      break;
    }
    case "snow-day": {
      drawGrain(context, width, height, unit);
      strokeRing(context, width, height, 12 * unit, 2.5 * unit, PALETTE.ink);
      for (let y = 100 * unit, index = 0; y <= height - 110 * unit; y += 150 * unit, index++) {
        const color = index % 2 === 0 ? PALETTE.accent : PALETTE.ink;
        drawSnowflake(context, 35 * unit, y, 13 * unit, color, unit);
        drawSnowflake(context, width - 35 * unit, y + 75 * unit, 13 * unit, color, unit);
      }
      break;
    }
    case "pixel": {
      drawPixelBorder(context, width, height, 20 * unit, PALETTE.accent);
      drawPixelStar(context, 56 * unit, height - 38 * unit, 24 * unit, PALETTE.accent);
      drawPixelStar(context, width - 56 * unit, height - 38 * unit, 24 * unit, PALETTE.accent);
      break;
    }
    case "high-score": {
      drawPixelBorder(context, width, height, 16 * unit, PALETTE.accent);
      strokeRing(context, width, height, 22 * unit, 2 * unit, PALETTE.ink);
      break;
    }
  }
}

export { drawFrameArt };
