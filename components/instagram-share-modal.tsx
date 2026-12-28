"use client";

import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { PrimaryButton } from "@/components/primary-button";
import { SecondaryButton } from "@/components/secondary-button";
import { trackEvent } from "@/lib/analytics";
import { downloadBlobAsFile } from "@/lib/download-strip";
import {
  INSTAGRAM_CAPTION,
  INSTAGRAM_SHARE_STEPS,
  copyTextToClipboard,
} from "@/lib/instagram-share";
import type { LayoutId } from "@/lib/layouts";

type InstagramShareModalProps = {
  blob: Blob;
  filename: string;
  layoutId: LayoutId;
  notice?: string | null;
  onClose: () => void;
};

type Feedback = {
  kind: "status" | "error";
  message: string;
};

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function InstagramShareModal({
  blob,
  filename,
  layoutId,
  notice = null,
  onClose,
}: InstagramShareModalProps) {
  const [previewUrl] = useState(() => URL.createObjectURL(blob));
  const [isCopying, setIsCopying] = useState(false);
  const [downloadFeedback, setDownloadFeedback] = useState<Feedback | null>(null);
  const [copyFeedback, setCopyFeedback] = useState<Feedback | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (!dialog.contains(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (active === dialog) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [onClose]);

  function handleBackdropPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) {
      onClose();
    }
  }

  function handleDownload() {
    setDownloadFeedback(null);
    try {
      downloadBlobAsFile(blob, filename);
      setDownloadFeedback({ kind: "status", message: "Saved to your device." });
      trackEvent("strip_downloaded", { layout_id: layoutId, source: "share_helper" });
    } catch (error) {
      console.error("Could not download the strip from the share helper.", error);
      setDownloadFeedback({
        kind: "error",
        message: "We could not save your strip. Please try again.",
      });
    }
  }

  async function handleCopyCaption() {
    if (isCopying) return;
    setIsCopying(true);
    setCopyFeedback(null);
    try {
      await copyTextToClipboard(INSTAGRAM_CAPTION);
      setCopyFeedback({ kind: "status", message: "Caption copied." });
    } catch (error) {
      console.error("Could not copy the Instagram caption.", error);
      setCopyFeedback({
        kind: "error",
        message: "We could not copy the caption. Select the caption text and copy it manually.",
      });
    } finally {
      setIsCopying(false);
      window.requestAnimationFrame(() => {
        dialogRef.current?.querySelector<HTMLButtonElement>("[data-copy-caption]")?.focus();
      });
    }
  }

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="safe-modal fixed inset-0 z-[100] flex items-center justify-center bg-ink/60"
      onPointerDown={handleBackdropPointerDown}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        className="flex max-h-full w-full max-w-md flex-col gap-4 overflow-y-auto rounded-[2px] border-2 border-ink bg-paper p-5 shadow-[4px_4px_0_var(--mint)] focus:outline-none sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="font-mono text-xs uppercase tracking-widest text-booth-green">
              Instagram
            </p>
            <h2 id={titleId} className="text-2xl font-black tracking-tight">
              Share to Instagram
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close share helper"
            onClick={onClose}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-[2px] border border-ink bg-paper text-ink transition-colors duration-150 hover:bg-mint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4">
              <path
                d="M3 3 L13 13 M13 3 L3 13"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {notice && (
          <p className="border-l-4 border-booth-green bg-mint px-3 py-2 text-sm text-ink" role="status">
            {notice}
          </p>
        )}

        <p id={descriptionId} className="text-sm text-muted">
          Instagram does not let websites post for you. Download your strip, then upload it in the
          Instagram app.
        </p>

        <div className="flex items-start gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview, not a remote image */}
          <img
            src={previewUrl}
            alt="Preview of your finished photo strip"
            className="w-16 shrink-0 rounded-[2px] border border-ink bg-paper-warm p-1"
          />
          <ol className="flex flex-col gap-2 text-sm text-ink">
            {INSTAGRAM_SHARE_STEPS.map((step, index) => (
              <li key={step} className="flex gap-2">
                <span className="pt-0.5 font-mono text-xs font-semibold text-booth-green">
                  0{index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-col gap-3 border-t border-line pt-4">
          <div className="flex flex-col gap-2">
            <PrimaryButton onClick={handleDownload} className="w-full">
              Download strip
            </PrimaryButton>
            {downloadFeedback && (
              <p
                role={downloadFeedback.kind === "error" ? "alert" : "status"}
                className="text-sm text-muted"
              >
                {downloadFeedback.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <SecondaryButton
              onClick={() => void handleCopyCaption()}
              isLoading={isCopying}
              loadingLabel="Copying…"
              className="w-full"
              data-copy-caption="true"
            >
              Copy caption
            </SecondaryButton>
            <p className="select-all rounded-[2px] border border-line bg-paper-warm px-3 py-2 text-sm text-ink">
              {INSTAGRAM_CAPTION}
            </p>
            {copyFeedback && (
              <p
                role={copyFeedback.kind === "error" ? "alert" : "status"}
                className="text-sm text-muted"
              >
                {copyFeedback.message}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
