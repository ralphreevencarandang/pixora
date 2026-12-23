"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function PhotoUploadForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/photos", { method: "POST", body: formData });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        setErrorMessage(body?.error ?? "Upload failed. Please try again.");
        return;
      }
      form.reset();
      router.refresh();
    } catch {
      setErrorMessage("Upload failed. Please check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 border border-line p-4">
      <p className="font-mono text-xs uppercase tracking-widest text-muted">Save a photo</p>
      <label className="flex flex-col gap-1 text-sm font-medium">
        Image file
        <input
          name="file"
          type="file"
          accept="image/*"
          required
          className="border border-line bg-paper p-2 text-sm"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium">
        Caption (optional)
        <input
          name="caption"
          type="text"
          maxLength={120}
          className="h-11 border border-line bg-paper px-3 text-base outline-none focus:border-ink"
        />
      </label>
      {errorMessage && (
        <p role="alert" className="border border-accent p-3 text-sm">
          {errorMessage}
        </p>
      )}
      <button
        type="submit"
        disabled={isLoading}
        className="h-11 border border-accent bg-accent px-4 text-sm font-semibold text-accent-ink transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {isLoading ? "Uploading…" : "Save to gallery"}
      </button>
    </form>
  );
}
