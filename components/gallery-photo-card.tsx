"use client";

import { useState } from "react";
import { GalleryDownloadButton } from "@/components/gallery-download-button";
import { PrimaryButton } from "@/components/primary-button";
import { SecondaryButton } from "@/components/secondary-button";

export type GalleryPhoto = {
  id: string;
  caption: string | null;
  createdAt: string;
  url: string;
};

type GalleryPhotoCardProps = {
  photo: GalleryPhoto;
  onDeleted: (photoId: string) => void;
};

export function GalleryPhotoCard({ photo, onDeleted }: GalleryPhotoCardProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const deleteTriggerId = `delete-photo-trigger-${photo.id}`;
  const confirmTitleId = `delete-photo-title-${photo.id}`;

  function handleOpenConfirm() {
    setErrorMessage(null);
    setIsConfirming(true);
  }

  function handleCancel() {
    if (isDeleting) return;
    setIsConfirming(false);
    setErrorMessage(null);
    window.requestAnimationFrame(() =>
      document.getElementById(deleteTriggerId)?.focus(),
    );
  }

  async function handleDelete() {
    if (isDeleting) return;
    setIsDeleting(true);
    setErrorMessage(null);

    try {
      const response = await fetch(`/api/photos/${photo.id}`, { method: "DELETE" });
      if (response.status === 401) {
        setErrorMessage("Your session ended. Log in again to delete photos.");
        setIsDeleting(false);
        setIsConfirming(false);
        return;
      }
      if (!response.ok) {
        throw new Error("The server could not delete the photo.");
      }
      onDeleted(photo.id);
    } catch (error) {
      console.error("Could not delete the saved photo.", error);
      setErrorMessage("We could not delete this photo. Please try again.");
      setIsDeleting(false);
    }
  }

  return (
    <li className="flex flex-col gap-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo.url}
        alt={photo.caption ? `Saved photo strip: ${photo.caption}` : "Saved photo strip"}
        className="w-full border border-ink bg-paper-warm shadow-[4px_4px_0_var(--cream)]"
      />
      {photo.caption && (
        <p className="font-display text-base font-black tracking-tight">{photo.caption}</p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-xs text-muted">
          {new Date(photo.createdAt).toLocaleString()}
        </p>
        <div className="flex items-start gap-2">
          <GalleryDownloadButton photoId={photo.id} createdAt={photo.createdAt} />
          {!isConfirming && (
            <SecondaryButton
              id={deleteTriggerId}
              onClick={handleOpenConfirm}
              disabled={isDeleting}
            >
              Delete
            </SecondaryButton>
          )}
        </div>
      </div>

      {isConfirming && (
        <div
          role="alertdialog"
          aria-labelledby={confirmTitleId}
          onKeyDown={(event) => {
            if (event.key === "Escape") handleCancel();
          }}
          className="flex flex-col gap-3 border border-ink bg-paper-warm p-3"
        >
          <div className="flex flex-col gap-1">
            <p id={confirmTitleId} className="text-sm font-semibold text-ink">
              Delete this photo?
            </p>
            <p className="text-sm text-muted">
              This removes it from your gallery for good.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <SecondaryButton onClick={handleCancel} disabled={isDeleting} autoFocus>
              Keep photo
            </SecondaryButton>
            <PrimaryButton
              onClick={() => void handleDelete()}
              isLoading={isDeleting}
              loadingLabel="Deleting…"
            >
              Delete
            </PrimaryButton>
          </div>
        </div>
      )}

      {errorMessage && (
        <p role="alert" className="text-sm text-muted">
          {errorMessage}
        </p>
      )}
    </li>
  );
}
