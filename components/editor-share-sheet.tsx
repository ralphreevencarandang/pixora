"use client";

import Link from "next/link";
import { useEffect, useId, useRef, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { EmailStripForm } from "@/components/email-strip-form";
import { InstagramShareButton } from "@/components/instagram-share-button";
import { SECONDARY_BUTTON_CLASSES } from "@/components/secondary-button";
import type { FilterId } from "@/lib/filters";
import type { FrameId } from "@/lib/frames";
import type { LayoutId } from "@/lib/layouts";
import type { PlacedSticker } from "@/lib/stickers";
import type { PlacedTextOverlay } from "@/lib/text-overlays";

type EditorShareSheetProps = {
  isOpen: boolean;
  onClose: () => void;
  isSignedIn: boolean;
  shots: string[];
  frameId: FrameId;
  layoutId: LayoutId;
  stickers: PlacedSticker[];
  textOverlays: PlacedTextOverlay[];
  backgroundColor: string | null;
  borderColor: string | null;
  filterId: FilterId;
  borderText: string;
  showBorderDate: boolean;
};

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function EditorShareSheet({
  isOpen,
  onClose,
  isSignedIn,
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
}: EditorShareSheetProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog?.querySelector<HTMLButtonElement>("[data-share-close]")?.focus();

    function hasOtherOpenDialog() {
      const dialogs = Array.from(
        document.querySelectorAll<HTMLElement>(
          '[role="dialog"][aria-modal="true"], [role="alertdialog"][aria-modal="true"]',
        ),
      ).filter((element) => element.offsetParent !== null);
      return dialogs.length > 0 && dialogs[dialogs.length - 1] !== dialog;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (hasOtherOpenDialog()) return;
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;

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
  }, [isOpen]);

  function handleBackdropPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) onClose();
  }

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className={
        isOpen
          ? "safe-modal fixed inset-0 z-[90] flex items-end justify-center bg-ink/60 sm:items-center"
          : "hidden"
      }
      onPointerDown={isOpen ? handleBackdropPointerDown : undefined}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal={isOpen ? "true" : undefined}
        aria-labelledby={titleId}
        tabIndex={-1}
        className="flex max-h-full w-full max-w-md flex-col gap-4 overflow-y-auto rounded-[2px] border-2 border-ink bg-paper p-5 shadow-[4px_4px_0_var(--mint)] focus:outline-none sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="font-mono text-xs uppercase tracking-widest text-booth-green">
              Share &amp; send
            </p>
            <h2 id={titleId} className="text-2xl font-black tracking-tight">
              Share your strip
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close share options"
            data-share-close="true"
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

        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold">Share to Instagram</p>
          <InstagramShareButton
            shots={shots}
            frameId={frameId}
            layoutId={layoutId}
            stickers={stickers}
            textOverlays={textOverlays}
            backgroundColor={backgroundColor}
            borderColor={borderColor}
            filterId={filterId}
            borderText={borderText}
            showBorderDate={showBorderDate}
          />
        </div>

        <div className="flex flex-col gap-2 border-t border-line pt-4">
          <p className="text-sm font-semibold">Email a copy</p>
          {isSignedIn ? (
            <EmailStripForm
              shots={shots}
              frameId={frameId}
              layoutId={layoutId}
              stickers={stickers}
              textOverlays={textOverlays}
              backgroundColor={backgroundColor}
              borderColor={borderColor}
              filterId={filterId}
              borderText={borderText}
              showBorderDate={showBorderDate}
            />
          ) : (
            <div className="flex flex-col gap-2">
              <Link href="/login?next=/edit" className={`${SECONDARY_BUTTON_CLASSES} w-full`}>
                Log in to email
              </Link>
              <p className="text-sm text-muted">
                Logging in only unlocks the gallery and email. Downloading stays free.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
