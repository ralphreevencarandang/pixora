import type { FrameId } from "@/lib/frames";
import { renderStrip } from "@/lib/stitch-strip";
import type { PlacedSticker } from "@/lib/stickers";

export type DownloadStripOptions = {
  shots: string[];
  frameId: FrameId;
  stickers: PlacedSticker[];
};

function padNumber(value: number) {
  return String(value).padStart(2, "0");
}

export function buildStripFilename(date: Date) {
  const year = date.getFullYear();
  const month = padNumber(date.getMonth() + 1);
  const day = padNumber(date.getDate());
  const hours = padNumber(date.getHours());
  const minutes = padNumber(date.getMinutes());
  const seconds = padNumber(date.getSeconds());
  return `pixora-strip-${year}${month}${day}-${hours}${minutes}${seconds}.png`;
}

function canvasToPngBlob(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error("The browser could not create the strip image."));
      }
    }, "image/png");
  });
}

export async function downloadStrip(options: DownloadStripOptions) {
  const canvas = document.createElement("canvas");
  await renderStrip(canvas, {
    shots: options.shots,
    frameId: options.frameId,
    stickers: options.stickers,
    selectedStickerId: null,
  });

  const blob = await canvasToPngBlob(canvas);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = buildStripFilename(new Date());
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
