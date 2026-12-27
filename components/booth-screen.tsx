"use client";

import { useRouter } from "next/navigation";
import { BoothFlow } from "@/components/booth-flow";
import { SoundToggle } from "@/components/sound-toggle";

export function BoothScreen() {
  const { bfcacheId } = useRouter();
  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <SoundToggle />
      </div>
      <BoothFlow key={bfcacheId} />
    </div>
  );
}
