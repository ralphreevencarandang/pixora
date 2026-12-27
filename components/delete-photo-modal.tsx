"use client";

import { useEffect, useId, useRef, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { PrimaryButton } from "@/components/primary-button";
import { SecondaryButton } from "@/components/secondary-button";

type DeletePhotoModalProps = {
  isDeleting: boolean;
  errorMessage: string | null;
  onCancel: () => void;
  onConfirm: () => void;
};

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function DeletePhotoModal({
  isDeleting,
  errorMessage,
  onCancel,
  onConfirm,
}: DeletePhotoModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCancelRef = useRef(onCancel);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    onCancelRef.current = onCancel;
  });

  useEffect(() => {
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.querySelector<HTMLButtonElement>("[data-keep-photo]")?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onCancelRef.current();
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
  }, []);

  function handleBackdropPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) {
      onCancel();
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
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        className="flex max-h-full w-full max-w-sm flex-col gap-4 overflow-y-auto rounded-[2px] border-2 border-ink bg-paper p-5 shadow-[4px_4px_0_var(--mint)] focus:outline-none sm:p-6"
      >
        <div className="flex flex-col gap-1">
          <h2 id={titleId} className="font-display text-2xl font-black tracking-tight">
            Delete this photo?
          </h2>
          <p id={descriptionId} className="text-sm text-muted">
            This removes it from your gallery for good.
          </p>
        </div>

        {errorMessage && (
          <p role="alert" className="border-l-4 border-accent bg-paper-warm px-3 py-2 text-sm text-ink">
            {errorMessage}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <SecondaryButton
            onClick={onCancel}
            disabled={isDeleting}
            data-keep-photo="true"
            className="w-full sm:w-auto"
          >
            Keep photo
          </SecondaryButton>
          <PrimaryButton
            onClick={onConfirm}
            isLoading={isDeleting}
            loadingLabel="Deleting…"
            className="w-full sm:w-auto"
          >
            Delete
          </PrimaryButton>
        </div>
      </div>
    </div>,
    document.body,
  );
}
