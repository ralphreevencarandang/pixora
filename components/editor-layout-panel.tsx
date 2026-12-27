"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConfirmModal } from "@/components/confirm-modal";
import { GHOST_BUTTON_CLASSES } from "@/components/ghost-button";
import { LayoutThumbnail } from "@/components/layout-thumbnail";
import { SecondaryButton } from "@/components/secondary-button";
import { getLayout, type LayoutId } from "@/lib/layouts";
import { clearSessionShots } from "@/lib/photo-session";

type EditorLayoutPanelProps = {
  layoutId: LayoutId;
};

export function EditorLayoutPanel({ layoutId }: EditorLayoutPanelProps) {
  const router = useRouter();
  const layout = getLayout(layoutId);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  function handleChangeLayout() {
    setIsConfirmOpen(false);
    clearSessionShots();
    router.push("/booth");
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4 rounded-[2px] border border-ink bg-paper-warm p-4">
        <span className="flex h-28 w-24 shrink-0 items-center justify-center rounded-[2px] border border-line bg-paper p-2">
          <LayoutThumbnail layout={layout} className="block h-full w-full" />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <p className="font-mono text-[11px] uppercase tracking-widest text-booth-green">
            {layout.shotLabel} · {layout.width} × {layout.height} PNG
          </p>
          <p className="font-display text-lg font-black leading-tight tracking-tight">
            {layout.name}
          </p>
          <p className="text-sm text-muted">{layout.description}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <SecondaryButton onClick={() => setIsConfirmOpen(true)}>Change layout</SecondaryButton>
        <Link href="/" className={GHOST_BUTTON_CLASSES}>
          Back to home
        </Link>
      </div>
      <p className="text-sm text-muted">
        Changing the layout starts a fresh booth session and clears this strip.
      </p>
      {isConfirmOpen && (
        <ConfirmModal
          title="Change layout?"
          description={`This clears your ${layout.name} strip and all edits, then takes you back to the layout picker.`}
          cancelLabel="Keep this strip"
          confirmLabel="Change layout"
          onCancel={() => setIsConfirmOpen(false)}
          onConfirm={handleChangeLayout}
        />
      )}
    </div>
  );
}
