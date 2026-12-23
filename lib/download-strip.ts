import {
  buildStripFilename,
  renderStripBlob,
  type StripImageOptions,
} from "@/lib/strip-image";

export type DownloadStripOptions = StripImageOptions;

export async function downloadStrip(options: DownloadStripOptions) {
  const blob = await renderStripBlob(options);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = buildStripFilename(new Date());
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
