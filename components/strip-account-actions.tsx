import Link from "next/link";
import { EmailStripForm } from "@/components/email-strip-form";
import { SaveToGalleryButton } from "@/components/save-to-gallery-button";
import { SECONDARY_BUTTON_CLASSES } from "@/components/secondary-button";
import type { FilterId } from "@/lib/filters";
import type { CanvasFormat } from "@/lib/frame-templates/types";
import type { FrameId } from "@/lib/frames";
import type { PlacedSticker } from "@/lib/stickers";
import type { PlacedTextOverlay } from "@/lib/text-overlays";

type StripAccountActionsProps = {
  isSignedIn: boolean;
  shots: string[];
  frameId: FrameId;
  stickers: PlacedSticker[];
  textOverlays?: PlacedTextOverlay[];
  backgroundColor?: string | null;
  borderColor?: string | null;
  filterId?: FilterId;
  canvasFormat?: CanvasFormat;
  borderText?: string | null;
  showBorderDate?: boolean;
};

export function StripAccountActions({
  isSignedIn,
  shots,
  frameId,
  stickers,
  textOverlays = [],
  backgroundColor = null,
  borderColor = null,
  filterId = "original",
  canvasFormat = "strip",
  borderText = null,
  showBorderDate = true,
}: StripAccountActionsProps) {
  if (!isSignedIn) {
    return (
      <div className="flex flex-col gap-2">
        <Link href="/login?next=/edit" className={`${SECONDARY_BUTTON_CLASSES} w-full`}>
          Log in to save or email
        </Link>
        <p className="text-sm text-muted">
          Logging in only unlocks the gallery and email. Downloading stays free.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <SaveToGalleryButton
        shots={shots}
        frameId={frameId}
        stickers={stickers}
        textOverlays={textOverlays}
        backgroundColor={backgroundColor}
        borderColor={borderColor}
        filterId={filterId}
        canvasFormat={canvasFormat}
        borderText={borderText}
        showBorderDate={showBorderDate}
      />
      <EmailStripForm
        shots={shots}
        frameId={frameId}
        stickers={stickers}
        textOverlays={textOverlays}
        backgroundColor={backgroundColor}
        borderColor={borderColor}
        filterId={filterId}
        canvasFormat={canvasFormat}
        borderText={borderText}
        showBorderDate={showBorderDate}
      />
    </div>
  );
}
