"use client";

import { useLayoutEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { CameraBooth } from "@/components/camera-booth";
import { ConfirmModal } from "@/components/confirm-modal";
import { LayoutPicker } from "@/components/layout-picker";
import { SoundToggle } from "@/components/sound-toggle";
import { trackEvent } from "@/lib/analytics";
import { DEFAULT_LAYOUT_ID, getLayout, type LayoutId } from "@/lib/layouts";
import {
  clearSessionShots,
  loadBoothSession,
  subscribeSessionShots,
  type BoothSessionSnapshot,
} from "@/lib/photo-session";

type BoothStep = "pick" | "camera";

type BoothFlowProps = {
  intro: ReactNode;
};

export function BoothFlow({ intro }: BoothFlowProps) {
  const session = useSyncExternalStore<BoothSessionSnapshot | null>(
    subscribeSessionShots,
    loadBoothSession,
    () => null,
  );
  const [step, setStep] = useState<BoothStep>("pick");
  const [selectedLayoutId, setSelectedLayoutId] = useState<LayoutId>(DEFAULT_LAYOUT_ID);
  const [pendingLayoutId, setPendingLayoutId] = useState<LayoutId | null>(null);

  // Resetting in the layout-effect cleanup mirrors CameraBooth so a hidden
  // page comes back on the layout picker with the camera off.
  useLayoutEffect(() => {
    return () => {
      setStep("pick");
      setSelectedLayoutId(DEFAULT_LAYOUT_ID);
      setPendingLayoutId(null);
    };
  }, []);

  const selectedLayout = getLayout(selectedLayoutId);
  const savedLayout =
    session && session.shots.length > 0 ? getLayout(session.layoutId) : null;
  const hasDifferentSavedLayout = Boolean(savedLayout && savedLayout.id !== selectedLayoutId);

  function trackLayoutSelected(layoutId: LayoutId) {
    const layout = getLayout(layoutId);
    trackEvent("layout_selected", { layout_id: layout.id, shot_count: layout.shotCount });
  }

  function handleContinue() {
    if (hasDifferentSavedLayout && savedLayout) {
      setPendingLayoutId(selectedLayoutId);
      return;
    }
    trackLayoutSelected(selectedLayoutId);
    setStep("camera");
  }

  function handleCancelLayoutChange() {
    setPendingLayoutId(null);
  }

  function handleConfirmLayoutChange() {
    clearSessionShots();
    const nextLayoutId = pendingLayoutId ?? selectedLayoutId;
    if (pendingLayoutId) setSelectedLayoutId(pendingLayoutId);
    trackLayoutSelected(nextLayoutId);
    setPendingLayoutId(null);
    setStep("camera");
  }

  if (step === "pick") {
    const pendingLayout = pendingLayoutId ? getLayout(pendingLayoutId) : null;
    return (
      <div className="flex flex-col gap-6">
        {intro}
        <div className="flex justify-end">
          <SoundToggle />
        </div>
        <LayoutPicker
          selectedLayoutId={selectedLayoutId}
          onSelect={setSelectedLayoutId}
          onContinue={handleContinue}
          savedLayoutNotice={
            hasDifferentSavedLayout && savedLayout
              ? `You already have a ${savedLayout.name} session with photos. Continuing with a different layout will discard them.`
              : null
          }
        />
        {pendingLayout && savedLayout && (
          <ConfirmModal
            title="Change layout?"
            description={`Starting ${pendingLayout.name} will discard your saved ${savedLayout.name} photos.`}
            cancelLabel="Keep current layout"
            confirmLabel="Discard and change"
            onCancel={handleCancelLayoutChange}
            onConfirm={handleConfirmLayoutChange}
          />
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="sr-only">{intro}</div>
      <div className="flex justify-end">
        <SoundToggle />
      </div>
      <CameraBooth
        key={selectedLayout.id}
        layout={selectedLayout}
        onChangeLayout={() => setStep("pick")}
      />
    </div>
  );
}
