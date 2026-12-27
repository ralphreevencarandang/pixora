import type { FilterId } from "@/lib/filters";
import type { FrameId } from "@/lib/frames";
import type { LayoutId } from "@/lib/layouts";
import { renderStrip } from "@/lib/stitch-strip";
import type { PlacedSticker } from "@/lib/stickers";
import type { PlacedTextOverlay } from "@/lib/text-overlays";

export type StripImageOptions = {
  shots: string[];
  frameId: FrameId;
  stickers: PlacedSticker[];
  textOverlays?: PlacedTextOverlay[];
  backgroundColor?: string | null;
  borderColor?: string | null;
  filterId?: FilterId;
  borderText?: string | null;
  showBorderDate?: boolean;
  layoutId?: LayoutId;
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

export async function renderStripBlob(options: StripImageOptions) {
  const canvas = document.createElement("canvas");
  await renderStrip(canvas, {
    shots: options.shots,
    frameId: options.frameId,
    stickers: options.stickers,
    textOverlays: options.textOverlays,
    backgroundColor: options.backgroundColor,
    borderColor: options.borderColor,
    filterId: options.filterId,
    borderText: options.borderText,
    showBorderDate: options.showBorderDate,
    layoutId: options.layoutId,
    selectedStickerId: null,
    selectedTextId: null,
  });
  return canvasToPngBlob(canvas);
}
