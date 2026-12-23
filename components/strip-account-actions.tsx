import Link from "next/link";
import { EmailStripForm } from "@/components/email-strip-form";
import { SaveToGalleryButton } from "@/components/save-to-gallery-button";
import { SECONDARY_BUTTON_CLASSES } from "@/components/secondary-button";
import type { FrameId } from "@/lib/frames";
import type { PlacedSticker } from "@/lib/stickers";

type StripAccountActionsProps = {
  isSignedIn: boolean;
  shots: string[];
  frameId: FrameId;
  stickers: PlacedSticker[];
};

export function StripAccountActions({
  isSignedIn,
  shots,
  frameId,
  stickers,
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
      <SaveToGalleryButton shots={shots} frameId={frameId} stickers={stickers} />
      <EmailStripForm shots={shots} frameId={frameId} stickers={stickers} />
    </div>
  );
}
