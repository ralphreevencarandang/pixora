"use client";

import { FRAME_BORDER_TEXT_MAX_LENGTH } from "@/lib/frame-templates/types";

type FrameTextControlsProps = {
  showBorderDate: boolean;
  borderText: string;
  onChangeShowDate: (show: boolean) => void;
  onChangeBorderText: (text: string) => void;
};

export function FrameTextControls({
  showBorderDate,
  borderText,
  onChangeShowDate,
  onChangeBorderText,
}: FrameTextControlsProps) {
  return (
    <div className="flex flex-col gap-3">
      <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-[2px] border border-ink bg-paper px-3 text-sm font-semibold focus-within:bg-paper-warm">
        <input
          type="checkbox"
          checked={showBorderDate}
          onChange={(event) => onChangeShowDate(event.target.checked)}
          className="size-5 accent-[var(--booth-green)]"
        />
        <span>Show date on border</span>
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold">
        Border text
        <input
          type="text"
          value={borderText}
          maxLength={FRAME_BORDER_TEXT_MAX_LENGTH}
          onChange={(event) => onChangeBorderText(event.target.value)}
          placeholder="Leave blank for the frame's own wording"
          className="h-11 w-full rounded-[2px] border border-ink bg-paper px-3 text-base font-normal focus:bg-paper-warm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        />
      </label>
      <p className="text-xs text-muted">
        Changes the frame&apos;s edge wording or date caption (up to {FRAME_BORDER_TEXT_MAX_LENGTH}{" "}
        characters). Leave blank to keep the original wording.
      </p>
    </div>
  );
}
