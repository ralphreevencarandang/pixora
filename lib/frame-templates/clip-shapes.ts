import { HEART_PATH } from "@/lib/art-paths";
import type { ClipShapeId } from "@/lib/frame-templates/types";

function addHeartPath(path: Path2D, x: number, y: number, width: number, height: number) {
  const heart = new Path2D(HEART_PATH);
  const matrix = new DOMMatrix()
    .translate(x, y)
    .scale(width / 100, height / 100);
  path.addPath(heart, matrix);
}

function addEllipsePath(
  path: Path2D,
  centerX: number,
  centerY: number,
  radiusX: number,
  radiusY: number,
) {
  path.moveTo(centerX + radiusX, centerY);
  path.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
  path.closePath();
}

function addScallopedPath(path: Path2D, x: number, y: number, width: number, height: number) {
  const radius = Math.min(width, height) * 0.055;
  const inset = radius * 0.9;
  path.rect(x + inset, y + inset, width - inset * 2, height - inset * 2);

  const horizontalCount = Math.max(4, Math.round((width - inset * 2) / (radius * 2.1)));
  const verticalCount = Math.max(4, Math.round((height - inset * 2) / (radius * 2.1)));
  for (let index = 0; index <= horizontalCount; index++) {
    const cx = x + inset + ((width - inset * 2) * index) / horizontalCount;
    addEllipsePath(path, cx, y + inset, radius, radius);
    addEllipsePath(path, cx, y + height - inset, radius, radius);
  }
  for (let index = 1; index < verticalCount; index++) {
    const cy = y + inset + ((height - inset * 2) * index) / verticalCount;
    addEllipsePath(path, x + inset, cy, radius, radius);
    addEllipsePath(path, x + width - inset, cy, radius, radius);
  }
}

function addTornEdgePath(path: Path2D, x: number, y: number, width: number, height: number) {
  const jitterX = width * 0.016;
  const jitterY = height * 0.035;
  const stepsHorizontal = 18;
  const stepsVertical = 10;
  const points: [number, number][] = [];
  let seed = 7;
  const nextNoise = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280 - 0.5;
  };
  for (let index = 0; index < stepsHorizontal; index++) {
    points.push([x + (width * index) / stepsHorizontal, y + nextNoise() * jitterY * 2]);
  }
  for (let index = 0; index < stepsVertical; index++) {
    points.push([x + width + nextNoise() * jitterX * 2, y + (height * index) / stepsVertical]);
  }
  for (let index = 0; index < stepsHorizontal; index++) {
    points.push([x + width - (width * index) / stepsHorizontal, y + height + nextNoise() * jitterY * 2]);
  }
  for (let index = 0; index < stepsVertical; index++) {
    points.push([x + nextNoise() * jitterX * 2, y + height - (height * index) / stepsVertical]);
  }
  path.moveTo(points[0][0], points[0][1]);
  for (let index = 1; index < points.length; index++) {
    path.lineTo(points[index][0], points[index][1]);
  }
  path.closePath();
}

export function createClipPath(
  shape: ClipShapeId,
  x: number,
  y: number,
  width: number,
  height: number,
): Path2D {
  const path = new Path2D();
  switch (shape) {
    case "rect": {
      path.rect(x, y, width, height);
      break;
    }
    case "arch": {
      const shoulder = height * 0.44;
      path.moveTo(x, y + height);
      path.lineTo(x, y + shoulder);
      path.bezierCurveTo(
        x,
        y + shoulder * 0.28,
        x + width * 0.28,
        y,
        x + width / 2,
        y,
      );
      path.bezierCurveTo(
        x + width * 0.72,
        y,
        x + width,
        y + shoulder * 0.28,
        x + width,
        y + shoulder,
      );
      path.lineTo(x + width, y + height);
      path.closePath();
      break;
    }
    case "oval": {
      addEllipsePath(path, x + width / 2, y + height / 2, width / 2, height / 2);
      break;
    }
    case "circle": {
      const radius = Math.min(width, height) / 2;
      addEllipsePath(path, x + width / 2, y + height / 2, radius, radius);
      break;
    }
    case "heart": {
      addHeartPath(path, x, y, width, height);
      break;
    }
    case "scalloped": {
      addScallopedPath(path, x, y, width, height);
      break;
    }
    case "torn-edge": {
      addTornEdgePath(path, x, y, width, height);
      break;
    }
  }
  return path;
}
