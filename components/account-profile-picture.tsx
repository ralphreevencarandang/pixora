"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Avatar } from "@/components/avatar";
import { PrimaryButton } from "@/components/primary-button";
import { SECONDARY_BUTTON_CLASSES } from "@/components/secondary-button";
import {
  AVATAR_ACCEPT,
  isAvatarMimeType,
  MAX_AVATAR_BYTES,
} from "@/lib/profile-avatar";

type AccountProfilePictureProps = {
  displayName: string;
  initials: string;
  initialAvatarUrl: string | null;
};

type AvatarUploadResponse = {
  ok?: boolean;
  avatarUrl?: string | null;
  error?: string;
};

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  const kilobytes = bytes / 1024;
  return `${kilobytes < 10 ? kilobytes.toFixed(1) : Math.round(kilobytes)} KB`;
}

export function AccountProfilePicture({
  displayName,
  initials,
  initialAvatarUrl,
}: AccountProfilePictureProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(initialAvatarUrl);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  function clearPreview() {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setPreviewUrl(null);
    setSelectedFile(null);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!file) {
      clearPreview();
      return;
    }
    if (!isAvatarMimeType(file.type)) {
      setErrorMessage("Choose a JPEG, PNG, or WebP image.");
      clearPreview();
      event.target.value = "";
      return;
    }
    if (file.size === 0) {
      setErrorMessage("That photo is empty. Choose another image.");
      clearPreview();
      event.target.value = "";
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setErrorMessage("Your photo must be 2 MB or smaller.");
      clearPreview();
      event.target.value = "";
      return;
    }

    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    const nextPreviewUrl = URL.createObjectURL(file);
    previewUrlRef.current = nextPreviewUrl;
    setPreviewUrl(nextPreviewUrl);
    setSelectedFile(file);
  }

  async function handleSave() {
    if (!selectedFile || isUploading) return;
    setIsUploading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await fetch("/api/profile/avatar", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json().catch(() => null)) as AvatarUploadResponse | null;

      if (!response.ok || !data?.ok) {
        setErrorMessage(data?.error ?? "We could not save your photo. Please try again.");
        return;
      }

      setAvatarUrl(data.avatarUrl ?? null);
      clearPreview();
      if (inputRef.current) inputRef.current.value = "";
      setSuccessMessage("Profile picture updated.");
      router.refresh();
    } catch (error) {
      console.error("Could not upload profile picture.", error);
      setErrorMessage("We could not save your photo. Please try again.");
    } finally {
      setIsUploading(false);
    }
  }

  const displayedImageUrl = previewUrl ?? avatarUrl;
  const previewLabel = selectedFile
    ? "New profile picture preview"
    : avatarUrl
      ? "Current profile picture"
      : "Initials placeholder";

  return (
    <section
      aria-labelledby="profile-picture-heading"
      className="flex flex-col gap-4 border-t-2 border-ink pt-5"
    >
      <div className="flex flex-col gap-1">
        <p className="font-mono text-[11px] uppercase tracking-widest text-booth-green">
          02 / Picture
        </p>
        <h2 id="profile-picture-heading" className="text-2xl font-black leading-none">
          Profile Picture
        </h2>
      </div>

      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
        <div className="flex flex-col items-start gap-2">
          <Avatar
            imageUrl={displayedImageUrl}
            initials={initials}
            size="lg"
            label={`${displayName}: ${previewLabel}`}
          />
          <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
            {selectedFile ? "Live preview — not saved yet" : avatarUrl ? "Current photo" : "Initials fallback"}
          </p>
        </div>

        <div className="flex flex-1 flex-col gap-3">
          <p className="text-sm text-muted">
            Choose a JPEG, PNG, or WebP photo up to 2 MB. Otherwise your initials are shown.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              ref={inputRef}
              id="profile-picture-file"
              name="profile-picture"
              type="file"
              accept={AVATAR_ACCEPT}
              onChange={handleFileChange}
              disabled={isUploading}
              className="peer sr-only"
            />
            <label
              htmlFor="profile-picture-file"
              className={`${SECONDARY_BUTTON_CLASSES} w-full cursor-pointer justify-center peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink sm:w-auto ${
                isUploading ? "pointer-events-none opacity-50" : ""
              }`}
            >
              {selectedFile ? "Choose another photo" : "Choose photo"}
            </label>
            <PrimaryButton
              type="button"
              onClick={() => void handleSave()}
              isLoading={isUploading}
              loadingLabel="Saving…"
              disabled={!selectedFile}
              className="w-full sm:w-auto"
            >
              Save photo
            </PrimaryButton>
          </div>

          {selectedFile && (
            <p className="text-xs text-muted">
              Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})
            </p>
          )}
          {errorMessage && (
            <p
              role="alert"
              className="border border-line border-l-4 border-l-accent bg-paper-warm p-3 text-sm text-ink"
            >
              {errorMessage}
            </p>
          )}
          {successMessage && (
            <p
              role="status"
              className="border border-line border-l-4 border-l-booth-green bg-mint p-3 text-sm text-ink"
            >
              {successMessage}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
