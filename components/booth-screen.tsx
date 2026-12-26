"use client";

import { useRouter } from "next/navigation";
import { CameraBooth } from "@/components/camera-booth";
import { SoundToggle } from "@/components/sound-toggle";

export function BoothScreen() {
  const { bfcacheId } = useRouter();
  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <SoundToggle />
      </div>
      <CameraBooth key={bfcacheId} />
    </div>
  );
}
