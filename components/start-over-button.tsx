"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { SecondaryButton } from "@/components/secondary-button";
import { clearSessionShots, requestBoothRestart } from "@/lib/photo-session";

export function StartOverButton() {
  const router = useRouter();
  const isResettingRef = useRef(false);
  const [isResetting, setIsResetting] = useState(false);

  function handleStartOver() {
    if (isResettingRef.current) return;
    isResettingRef.current = true;
    setIsResetting(true);
    clearSessionShots();
    requestBoothRestart();
    router.push("/booth");
  }

  return (
    <SecondaryButton
      onClick={handleStartOver}
      isLoading={isResetting}
      loadingLabel="Starting over…"
    >
      Start Over
    </SecondaryButton>
  );
}
