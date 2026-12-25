"use client";

import { useRouter } from "next/navigation";
import { CameraBooth } from "@/components/camera-booth";

export function BoothScreen() {
  const { bfcacheId } = useRouter();
  return <CameraBooth key={bfcacheId} />;
}
