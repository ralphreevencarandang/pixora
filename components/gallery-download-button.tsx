"use client";

import { useState } from "react";
import { SecondaryButton } from "@/components/secondary-button";
import { buildStripFilename } from "@/lib/strip-image";

type GalleryDownloadButtonProps = {
  photoId: string;
  createdAt: string;
};

function isIosDevice() {
  return (
    /iP(hone|ad|od)/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

export function GalleryDownloadButton({ photoId, createdAt }: GalleryDownloadButtonProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleDownload() {
    if (isDownloading) return;
    setIsDownloading(true);
    setErrorMessage(null);

    try {
      const response = await fetch(`/api/photos/${photoId}/download`);
      if (!response.ok) {
        throw new Error("The server could not download the photo.");
      }
      const blob = await response.blob();
      const filename = buildStripFilename(new Date(createdAt));
      const file = new File([blob], filename, { type: blob.type || "image/png" });

      if (
        isIosDevice() &&
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({ files: [file], title: filename });
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      console.error("Could not download the saved photo.", error);
      setErrorMessage("We could not download this photo. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <SecondaryButton
        onClick={() => void handleDownload()}
        isLoading={isDownloading}
        loadingLabel="Downloading…"
      >
        Download
      </SecondaryButton>
      {errorMessage && (
        <p role="alert" className="text-sm text-muted">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
