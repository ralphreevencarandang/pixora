import {
  buildStripFilename,
  renderStripBlob,
  type StripImageOptions,
} from "@/lib/strip-image";

export type DownloadStripOptions = StripImageOptions;

export function downloadBlobAsFile(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadStrip(options: DownloadStripOptions) {
  const blob = await renderStripBlob(options);
  downloadBlobAsFile(blob, buildStripFilename(new Date()));
}
