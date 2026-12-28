"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { GhostButton } from "@/components/ghost-button";
import { SecondaryButton } from "@/components/secondary-button";
import { getAnalyticsHeaders } from "@/lib/analytics";
import type { FilterId } from "@/lib/filters";
import type { FrameId } from "@/lib/frames";
import type { LayoutId } from "@/lib/layouts";
import type { PlacedSticker } from "@/lib/stickers";
import type { PlacedTextOverlay } from "@/lib/text-overlays";
import { buildStripFilename, renderStripBlob } from "@/lib/strip-image";

type EmailStripFormProps = {
  shots: string[];
  frameId: FrameId;
  layoutId?: LayoutId;
  stickers: PlacedSticker[];
  textOverlays?: PlacedTextOverlay[];
  backgroundColor?: string | null;
  borderColor?: string | null;
  filterId?: FilterId;
  borderText?: string | null;
  showBorderDate?: boolean;
};

export function EmailStripForm({
  shots,
  frameId,
  layoutId,
  stickers,
  textOverlays = [],
  backgroundColor = null,
  borderColor = null,
  filterId = "original",
  borderText = null,
  showBorderDate = true,
}: EmailStripFormProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();

    setIsSending(true);
    setErrorMessage(null);
    setSentTo(null);

    try {
      const blob = await renderStripBlob({
        shots,
        frameId,
        layoutId,
        stickers,
        textOverlays,
        backgroundColor,
        borderColor,
        filterId,
        borderText,
        showBorderDate,
      });
      const formData = new FormData();
      formData.append("email", email);
      formData.append(
        "file",
        new File([blob], buildStripFilename(new Date()), { type: "image/png" }),
      );

      const response = await fetch("/api/email", {
        method: "POST",
        body: formData,
        headers: getAnalyticsHeaders(),
      });
      if (response.status === 401) {
        router.push("/login?next=/edit");
        return;
      }

      const body = await response.json().catch(() => null);
      if (!response.ok) {
        setErrorMessage(body?.error ?? "We could not send your email. Please try again.");
        return;
      }

      setSentTo(email);
      setIsOpen(false);
    } catch (error) {
      console.error("Could not email the photo strip.", error);
      setErrorMessage("We could not send your email. Please try again.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {isOpen ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
          <label className="flex flex-col gap-1 text-sm font-medium">
            Email address
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              className="h-11 w-full rounded-[2px] border border-line bg-paper px-3 text-base focus:border-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            />
          </label>
          <div className="flex items-center gap-2">
            <SecondaryButton
              type="submit"
              isLoading={isSending}
              loadingLabel="Sending…"
              className="flex-1"
            >
              Send strip
            </SecondaryButton>
            <GhostButton onClick={() => setIsOpen(false)} disabled={isSending}>
              Cancel
            </GhostButton>
          </div>
        </form>
      ) : (
        <SecondaryButton onClick={() => setIsOpen(true)} className="w-full">
          Email strip
        </SecondaryButton>
      )}
      {errorMessage && (
        <p role="alert" className="text-sm text-muted">
          {errorMessage}
        </p>
      )}
      {sentTo && (
        <p role="status" className="text-sm text-muted">
          Sent to {sentTo}. Check your inbox for the strip.
        </p>
      )}
    </div>
  );
}
