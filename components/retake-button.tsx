"use client";

import { useRouter } from "next/navigation";
import { SecondaryButton } from "@/components/secondary-button";
import { clearSessionShots, requestBoothRestart } from "@/lib/photo-session";

export function RetakeButton() {
  const router = useRouter();

  function handleRetake() {
    clearSessionShots();
    requestBoothRestart();
    router.push("/booth");
  }

  return <SecondaryButton onClick={handleRetake}>Retake</SecondaryButton>;
}
