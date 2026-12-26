"use client";

import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { GalleryPhotoCard, type GalleryPhoto } from "@/components/gallery-photo-card";
import { PRIMARY_BUTTON_CLASSES } from "@/components/primary-button";

type GalleryPhotoListProps = {
  photos: GalleryPhoto[];
};

export function GalleryPhotoList({ photos }: GalleryPhotoListProps) {
  const [photoList, setPhotoList] = useState(photos);

  function handleDeleted(photoId: string) {
    setPhotoList((current) => current.filter((photo) => photo.id !== photoId));
  }

  if (photoList.length === 0) {
    return (
      <EmptyState
        title="No photos yet."
        message="Take four quick shots in the booth, then choose Save to gallery."
        action={
          <Link href="/booth" className={PRIMARY_BUTTON_CLASSES}>
            Open the booth
          </Link>
        }
      />
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {photoList.map((photo) => (
        <GalleryPhotoCard key={photo.id} photo={photo} onDeleted={handleDeleted} />
      ))}
    </ul>
  );
}
