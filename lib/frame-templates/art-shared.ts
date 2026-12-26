import { HEART_PATH } from "@/lib/art-paths";

export function createSeededRandom(seed: number) {
  let value = seed % 2147483647;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

export function drawStar(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  outerRadius: number,
  innerRadius: number,
  points: number,
  color: string,
  rotation = -Math.PI / 2,
) {
  context.save();
  context.beginPath();
  for (let index = 0; index < points * 2; index++) {
    const radius = index % 2 === 0 ? outerRadius : innerRadius;
    const angle = rotation + (index * Math.PI) / points;
    const x = centerX + Math.cos(angle) * radius;
    const y = centerY + Math.sin(angle) * radius;
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.closePath();
  context.fillStyle = color;
  context.fill();
  context.restore();
}

export function drawHeart(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  size: number,
  color: string,
  rotationDegrees = 0,
) {
  context.save();
  context.translate(centerX, centerY);
  context.rotate((rotationDegrees * Math.PI) / 180);
  context.scale(size / 100, size / 100);
  context.translate(-50, -50);
  context.fillStyle = color;
  context.fill(new Path2D(HEART_PATH));
  context.restore();
}

export function drawHeartStroke(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  size: number,
  color: string,
  lineWidth: number,
  rotationDegrees = 0,
) {
  context.save();
  context.translate(centerX, centerY);
  context.rotate((rotationDegrees * Math.PI) / 180);
  context.scale(size / 100, size / 100);
  context.translate(-50, -50);
  context.strokeStyle = color;
  context.lineWidth = (lineWidth * 100) / size;
  context.stroke(new Path2D(HEART_PATH));
  context.restore();
}

export function drawPineTree(
  context: CanvasRenderingContext2D,
  centerX: number,
  baseY: number,
  height: number,
  color: string,
  snowColor?: string,
) {
  const width = height * 0.52;
  context.save();
  context.fillStyle = color;
  for (let tier = 0; tier < 3; tier++) {
    const topY = baseY - height + tier * height * 0.22;
    const tierWidth = width * (0.62 + tier * 0.19);
    const tierBottom = topY + height * 0.42;
    context.beginPath();
    context.moveTo(centerX, topY);
    context.lineTo(centerX - tierWidth / 2, tierBottom);
    context.lineTo(centerX + tierWidth / 2, tierBottom);
    context.closePath();
    context.fill();
    if (snowColor) {
      context.fillStyle = snowColor;
      context.beginPath();
      context.moveTo(centerX, topY);
      context.lineTo(centerX - tierWidth * 0.22, topY + height * 0.18);
      context.quadraticCurveTo(centerX, topY + height * 0.14, centerX + tierWidth * 0.18, topY + height * 0.16);
      context.closePath();
      context.fill();
      context.fillStyle = color;
    }
  }
  context.fillStyle = color;
  context.fillRect(centerX - width * 0.045, baseY - height * 0.08, width * 0.09, height * 0.1);
  context.restore();
}

export function drawSnowflake(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  size: number,
  color: string,
  lineWidth: number,
) {
  context.save();
  context.strokeStyle = color;
  context.lineWidth = lineWidth;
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

export function drawCloud(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  width: number,
  color: string,
) {
  context.save();
  context.fillStyle = color;
  const height = width * 0.34;
  context.beginPath();
  context.ellipse(centerX - width * 0.24, centerY + height * 0.1, width * 0.24, height * 0.55, 0, 0, Math.PI * 2);
  context.ellipse(centerX, centerY - height * 0.18, width * 0.3, height * 0.8, 0, 0, Math.PI * 2);
  context.ellipse(centerX + width * 0.26, centerY + height * 0.08, width * 0.23, height * 0.58, 0, 0, Math.PI * 2);
  context.fill();
  context.fillRect(centerX - width * 0.44, centerY, width * 0.9, height * 0.58);
  context.restore();
}

export function drawTulip(
  context: CanvasRenderingContext2D,
  centerX: number,
  baseY: number,
  height: number,
  stemColor: string,
  petalColor: string,
) {
  context.save();
  context.strokeStyle = stemColor;
  context.lineWidth = Math.max(1.2, height * 0.055);
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(centerX, baseY);
  context.quadraticCurveTo(centerX + height * 0.08, baseY - height * 0.55, centerX, baseY - height);
  context.stroke();
  context.fillStyle = stemColor;
  context.beginPath();
  context.ellipse(centerX + height * 0.16, baseY - height * 0.4, height * 0.2, height * 0.055, -0.5, 0, Math.PI * 2);
  context.ellipse(centerX - height * 0.16, baseY - height * 0.3, height * 0.2, height * 0.055, 0.5, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = petalColor;
  context.beginPath();
  context.ellipse(centerX - height * 0.11, baseY - height, height * 0.12, height * 0.21, -0.32, 0, Math.PI * 2);
  context.ellipse(centerX + height * 0.11, baseY - height, height * 0.12, height * 0.21, 0.32, 0, Math.PI * 2);
  context.ellipse(centerX, baseY - height * 1.08, height * 0.14, height * 0.24, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

export function drawLeaf(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  angle: number,
  color: string,
) {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(0, 0);
  context.quadraticCurveTo(length * 0.5, -length * 0.3, length, 0);
  context.quadraticCurveTo(length * 0.5, length * 0.3, 0, 0);
  context.fill();
  context.restore();
}

export function drawSprig(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  angle = 0,
) {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.strokeStyle = color;
  context.lineWidth = Math.max(1, size * 0.045);
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(0, 0);
  context.quadraticCurveTo(size * 0.35, -size * 0.12, size, 0);
  context.stroke();
  for (let index = 1; index <= 4; index++) {
    const t = index / 5;
    const px = size * t;
    const py = -size * 0.1 * Math.sin(t * Math.PI);
    drawLeaf(context, px, py, size * 0.28, -0.85 + t * 0.5, color);
    drawLeaf(context, px, py, size * 0.28, 0.85 - t * 0.5, color);
  }
  context.restore();
}
