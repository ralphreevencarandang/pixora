"use client";

import { useEffect, useSyncExternalStore } from "react";
import { SECONDARY_BUTTON_CLASSES } from "@/components/secondary-button";
import {
  getBoothSoundMuted,
  getBoothSoundMutedServerSnapshot,
  setBoothSoundMuted,
  subscribeBoothSound,
  unlockBoothAudio,
} from "@/lib/booth-sound";

function SpeakerIcon({ isMuted }: { isMuted: boolean }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="size-4 shrink-0">
      <path
        d="M3 8h3l4-3v10l-4-3H3z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {isMuted ? (
        <path
          d="M13 7l4 6M17 7l-4 6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M13 7.5a3.5 3.5 0 010 5M15.2 5.3a7 7 0 010 9.4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function SoundToggle() {
  const isMuted = useSyncExternalStore(
    subscribeBoothSound,
    getBoothSoundMuted,
    getBoothSoundMutedServerSnapshot,
  );

  useEffect(() => {
    function handleFirstInteraction() {
      unlockBoothAudio();
    }

    window.addEventListener("pointerdown", handleFirstInteraction, { capture: true, passive: true });
    window.addEventListener("keydown", handleFirstInteraction, { capture: true });
    return () => {
      window.removeEventListener("pointerdown", handleFirstInteraction, { capture: true });
      window.removeEventListener("keydown", handleFirstInteraction, { capture: true });
    };
  }, []);

  function handleToggle() {
    const nextIsMuted = !isMuted;
    setBoothSoundMuted(nextIsMuted);
    if (!nextIsMuted) {
      unlockBoothAudio();
    }
  }

  return (
    <button
      type="button"
      aria-pressed={!isMuted}
      onClick={handleToggle}
      className={SECONDARY_BUTTON_CLASSES}
    >
      <SpeakerIcon isMuted={isMuted} />
      <span>{isMuted ? "Muted" : "Sound On"}</span>
    </button>
  );
}
