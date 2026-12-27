export function clampNumber(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function normalizeRotation(degrees: number) {
  if (!Number.isFinite(degrees)) return 0;
  const wrapped = (((degrees + 180) % 360) + 360) % 360 - 180;
  return wrapped === -180 ? 180 : wrapped;
}

export function getDistance(ax: number, ay: number, bx: number, by: number) {
  return Math.hypot(bx - ax, by - ay);
}

export function getAngleDegrees(centerX: number, centerY: number, pointX: number, pointY: number) {
  return (Math.atan2(pointY - centerY, pointX - centerX) * 180) / Math.PI;
}
