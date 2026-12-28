"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { CameraBlockedNotice } from "@/components/camera-blocked-notice";
import { CameraView } from "@/components/camera-view";
import { ConfirmModal } from "@/components/confirm-modal";
import { ErrorNotice } from "@/components/error-notice";
import { GHOST_BUTTON_CLASSES } from "@/components/ghost-button";
import { PrimaryButton } from "@/components/primary-button";
import { SecondaryButton } from "@/components/secondary-button";
import { SpaceCue } from "@/components/space-cue";
import { Spinner } from "@/components/spinner";
import { trackEvent } from "@/lib/analytics";
import { playCountdownTick, playShutterSound, unlockBoothAudio } from "@/lib/booth-sound";
import {
  captureVideoFrame,
  classifyCameraError,
  hasLiveVideoTrack,
  isFrontFacingStream,
  requestCameraStream,
  stopCameraStream,
} from "@/lib/camera";
import type { LayoutDefinition } from "@/lib/layouts";
import { saveSessionShots } from "@/lib/photo-session";

type BoothStatus =
  | "idle"
  | "starting"
  | "ready"
  | "counting"
  | "captured"
  | "blocked"
  | "unavailable"
  | "error";

type CameraBoothProps = {
  layout: LayoutDefinition;
  onChangeLayout: () => void;
};

const COUNTDOWN_SECONDS = 3;
const COUNTDOWN_STEP_MS = 1000;
const SHUTTER_FLASH_MS = 180;
const BETWEEN_SHOTS_MS = 400;

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}

function getCapturedCue(shotCount: number) {
  if (shotCount === 1) return "Your photo is ready";
  if (shotCount === 2) return "Both shots taken";
  return "All four shots taken";
}

type CaptureMethod = "countdown" | "manual";

function getCaptureMethod(methods: Set<CaptureMethod>): CaptureMethod | "mixed" {
  if (methods.size > 1) return "mixed";
  return methods.has("manual") ? "manual" : "countdown";
}

function getSpaceCue(
  status: BoothStatus,
  isPreviewReady: boolean,
  isManualShotBusy: boolean,
  shotCount: number,
) {
  if (status === "idle") return { isActive: false, label: "Start the booth to use Space" };
  if (status === "starting") return { isActive: false, label: "Camera starting — Space is paused" };
  if (status === "blocked") return { isActive: false, label: "Allow camera access to use Space" };
  if (status === "unavailable") return { isActive: false, label: "No camera — Space is off" };
  if (status === "error") return { isActive: false, label: "Camera error — Space is paused" };
  if (status === "captured") return { isActive: false, label: getCapturedCue(shotCount) };
  if (status === "counting") return { isActive: false, label: "Countdown running — Space is paused" };
  if (!isPreviewReady) return { isActive: false, label: "Getting ready — Space is paused" };
  if (isManualShotBusy) return { isActive: false, label: "Taking photo — Space is paused" };
  return { isActive: true, label: "Press Space to take a shot" };
}

export function CameraBooth({ layout, onChangeLayout }: CameraBoothProps) {
  const router = useRouter();
  const totalShots = layout.shotCount;
  const [status, setStatus] = useState<BoothStatus>("idle");
  const [shots, setShots] = useState<string[]>([]);
  const [countdownValue, setCountdownValue] = useState<number | null>(null);
  const [isFlashing, setIsFlashing] = useState(false);
  const [isPreviewReady, setIsPreviewReady] = useState(false);
  const [isPreviewMirrored, setIsPreviewMirrored] = useState(true);
  const [isManualShotBusy, setIsManualShotBusy] = useState(false);
  const [isChangeLayoutConfirmOpen, setIsChangeLayoutConfirmOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const spaceCue = getSpaceCue(status, isPreviewReady, isManualShotBusy, totalShots);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const trackEndedCleanupRef = useRef<(() => void) | null>(null);
  const shotsRef = useRef<string[]>([]);
  const captureMethodsRef = useRef<Set<CaptureMethod>>(new Set());
  const isManualBusyRef = useRef(false);
  const runIdRef = useRef(0);
  const isUnmountedRef = useRef(false);

  const releaseStream = useCallback(() => {
    trackEndedCleanupRef.current?.();
    trackEndedCleanupRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    stopCameraStream(streamRef.current);
    streamRef.current = null;
  }, []);

  const failCamera = useCallback(
    (message: string) => {
      runIdRef.current += 1;
      releaseStream();
      isManualBusyRef.current = false;
      setIsManualShotBusy(false);
      setCountdownValue(null);
      setIsFlashing(false);
      setIsPreviewReady(false);
      setErrorMessage(message);
      setStatus("error");
    },
    [releaseStream],
  );

  const handleStartCamera = useCallback(async () => {
    const runId = runIdRef.current + 1;
    runIdRef.current = runId;
    releaseStream();
    shotsRef.current = [];
    captureMethodsRef.current = new Set();
    isManualBusyRef.current = false;
    setShots([]);
    setIsManualShotBusy(false);
    setCountdownValue(null);
    setIsFlashing(false);
    setIsPreviewReady(false);
    setIsPreviewMirrored(true);
    setErrorMessage(null);
    setStatus("starting");

    try {
      const stream = await requestCameraStream();
      if (isUnmountedRef.current || runIdRef.current !== runId) {
        stopCameraStream(stream);
        return;
      }

      const videoTracks = stream.getVideoTracks();
      const handleTrackEnded = () => {
        if (isUnmountedRef.current || runIdRef.current !== runId) return;
        failCamera("The camera stopped. Check that it is still connected, then try again.");
      };
      videoTracks.forEach((track) => track.addEventListener("ended", handleTrackEnded));
      trackEndedCleanupRef.current = () => {
        videoTracks.forEach((track) => track.removeEventListener("ended", handleTrackEnded));
      };

      streamRef.current = stream;
      setIsPreviewMirrored(isFrontFacingStream(stream));
      setStatus("ready");
    } catch (error) {
      console.error("Could not start the camera.", error);
      if (isUnmountedRef.current || runIdRef.current !== runId) return;

      const kind = classifyCameraError(error);
      if (kind === "blocked") {
        setStatus("blocked");
        return;
      }
      if (kind === "unavailable") {
        setStatus("unavailable");
        return;
      }
      setErrorMessage("The camera did not start. Close other apps that may be using it, then try again.");
      setStatus("error");
    }
  }, [failCamera, releaseStream]);

  // Next.js Cache Components hides pages with Activity instead of unmounting them.
  // Reset the booth state before it hides so returning never shows a dead or stale camera box.
  useLayoutEffect(() => {
    return () => {
      runIdRef.current += 1;
      releaseStream();
      isManualBusyRef.current = false;
      shotsRef.current = [];
      captureMethodsRef.current = new Set();
      setStatus("idle");
      setShots([]);
      setIsManualShotBusy(false);
      setCountdownValue(null);
      setIsFlashing(false);
      setIsPreviewReady(false);
      setIsPreviewMirrored(true);
      setIsChangeLayoutConfirmOpen(false);
      setErrorMessage(null);
    };
  }, [releaseStream]);

  useEffect(() => {
    isUnmountedRef.current = false;

    function handlePageHide() {
      releaseStream();
    }

    function handlePageShow(event: PageTransitionEvent) {
      if (event.persisted) void handleStartCamera();
    }

    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("pageshow", handlePageShow);
    return () => {
      isUnmountedRef.current = true;
      runIdRef.current += 1;
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("pageshow", handlePageShow);
      releaseStream();
    };
  }, [handleStartCamera, releaseStream]);

  useEffect(() => {
    if (status !== "ready" && status !== "counting") return;
    const video = videoRef.current;
    const stream = streamRef.current;
    if (!video || !stream) return;
    if (!hasLiveVideoTrack(stream)) {
      void handleStartCamera();
      return;
    }
    const runId = runIdRef.current;
    if (video.srcObject !== stream) {
      video.srcObject = stream;
    }
    void video.play().catch((error) => {
      if (isUnmountedRef.current || runIdRef.current !== runId) return;
      if (streamRef.current !== stream) return;
      if (error instanceof DOMException && error.name === "AbortError") return;
      console.error("Camera preview could not play.", error);
      failCamera("We could not show the camera preview. Tap Try again to restart it.");
    });
  }, [status, handleStartCamera, failCamera]);

  // CameraBooth only mounts after the visitor chooses a layout and taps Start camera.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void handleStartCamera();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [handleStartCamera]);

  useEffect(() => {
    if (status !== "captured") return;
    router.push("/edit");
  }, [status, router]);

  async function handleStartCapture() {
    const video = videoRef.current;
    if (!video || status !== "ready" || isManualBusyRef.current) return;
    if (!hasLiveVideoTrack(streamRef.current)) {
      failCamera("The camera stopped. Check that it is still connected, then try again.");
      return;
    }
    const existingShots = shotsRef.current.slice(0, totalShots);
    const remainingShots = totalShots - existingShots.length;
    if (remainingShots <= 0) return;
    unlockBoothAudio();

    const runId = runIdRef.current + 1;
    runIdRef.current = runId;
    setErrorMessage(null);
    setStatus("counting");

    const captured = [...existingShots];
    const isMirrored = isFrontFacingStream(streamRef.current);

    try {
      for (let shotIndex = 0; shotIndex < remainingShots; shotIndex++) {
        for (let count = COUNTDOWN_SECONDS; count >= 1; count--) {
          if (runIdRef.current !== runId) return;
          setCountdownValue(count);
          playCountdownTick();
          await wait(COUNTDOWN_STEP_MS);
        }
        if (runIdRef.current !== runId) return;

        setCountdownValue(null);
        setIsFlashing(true);
        captured.push(captureVideoFrame(video, isMirrored, layout.previewAspect));
        captureMethodsRef.current.add("countdown");
        playShutterSound();
        shotsRef.current = [...captured];
        setShots([...captured]);
        await wait(SHUTTER_FLASH_MS);
        if (runIdRef.current !== runId) return;

        setIsFlashing(false);
        if (shotIndex < remainingShots - 1) {
          await wait(BETWEEN_SHOTS_MS);
        }
      }
      if (runIdRef.current !== runId) return;

      releaseStream();
      saveSessionShots(captured, layout.id);
      setShots(captured);
      setStatus("captured");
      trackEvent("strip_captured", {
        layout_id: layout.id,
        shot_count: totalShots,
        capture_method: getCaptureMethod(captureMethodsRef.current),
      });
    } catch (error) {
      console.error("Could not capture the photos.", error);
      if (runIdRef.current !== runId) return;

      releaseStream();
      setCountdownValue(null);
      setIsFlashing(false);
      setErrorMessage("We could not take your shots. Check the camera, then try again.");
      setStatus("error");
    }
  }

  const handleManualShot = useCallback(async () => {
    if (status !== "ready" || !isPreviewReady || isManualBusyRef.current) return;
    const video = videoRef.current;
    const stream = streamRef.current;
    if (!video || !stream) return;
    if (!hasLiveVideoTrack(stream)) {
      failCamera("The camera stopped. Check that it is still connected, then try again.");
      return;
    }
    unlockBoothAudio();

    isManualBusyRef.current = true;
    setIsManualShotBusy(true);
    setErrorMessage(null);
    const runId = runIdRef.current;

    try {
      const shot = captureVideoFrame(
        video,
        isFrontFacingStream(stream),
        layout.previewAspect,
      );
      if (isUnmountedRef.current || runIdRef.current !== runId) return;

      playShutterSound();
      captureMethodsRef.current.add("manual");
      const captured = [...shotsRef.current, shot];
      shotsRef.current = captured;
      setShots(captured);
      setIsFlashing(true);
      await wait(SHUTTER_FLASH_MS);
      if (isUnmountedRef.current || runIdRef.current !== runId) return;

      setIsFlashing(false);
      if (captured.length >= totalShots) {
        releaseStream();
        saveSessionShots(captured, layout.id);
        setStatus("captured");
        trackEvent("strip_captured", {
          layout_id: layout.id,
          shot_count: totalShots,
          capture_method: getCaptureMethod(captureMethodsRef.current),
        });
      }
    } catch (error) {
      console.error("Could not take the photo.", error);
      if (isUnmountedRef.current) return;
      releaseStream();
      setIsFlashing(false);
      setErrorMessage("We could not take your shot. Check the camera, then try again.");
      setStatus("error");
    } finally {
      isManualBusyRef.current = false;
      if (!isUnmountedRef.current) setIsManualShotBusy(false);
    }
  }, [
    status,
    isPreviewReady,
    failCamera,
    releaseStream,
    totalShots,
    layout.id,
    layout.previewAspect,
  ]);

  useEffect(() => {
    if (status !== "ready" || !isPreviewReady) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.code !== "Space" && event.key !== " ") return;
      if (event.repeat || event.defaultPrevented) return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;

      const target = event.target;
      if (target instanceof HTMLElement) {
        if (target.isContentEditable) return;
        if (
          target.closest(
            "input, textarea, select, button, a[href], dialog[open], [role='dialog'], [aria-modal='true']",
          )
        ) {
          return;
        }
      }
      if (document.querySelector("dialog[open], [role='dialog'], [aria-modal='true']")) return;

      event.preventDefault();
      void handleManualShot();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [status, isPreviewReady, handleManualShot]);

  function stopAndResetForLayoutChange() {
    runIdRef.current += 1;
    releaseStream();
    isManualBusyRef.current = false;
    shotsRef.current = [];
    captureMethodsRef.current = new Set();
    setShots([]);
    setIsManualShotBusy(false);
    setCountdownValue(null);
    setIsFlashing(false);
    setIsChangeLayoutConfirmOpen(false);
  }

  function handleChangeLayoutClick() {
    const isMidCountdown = status === "counting";
    if (isMidCountdown) {
      runIdRef.current += 1;
      setCountdownValue(null);
      setIsFlashing(false);
      setStatus("ready");
    }
    if (isManualBusyRef.current) {
      runIdRef.current += 1;
      isManualBusyRef.current = false;
      setIsManualShotBusy(false);
    }
    if (shotsRef.current.length > 0) {
      setIsChangeLayoutConfirmOpen(true);
      return;
    }
    stopAndResetForLayoutChange();
    onChangeLayout();
  }

  function handleConfirmChangeLayout() {
    stopAndResetForLayoutChange();
    onChangeLayout();
  }

  const changeLayoutDialog = isChangeLayoutConfirmOpen ? (
    <ConfirmModal
      title="Change layout?"
      description="Your shots from this layout will be discarded and the camera will turn off."
      cancelLabel="Keep shooting"
      confirmLabel="Change layout"
      onCancel={() => setIsChangeLayoutConfirmOpen(false)}
      onConfirm={handleConfirmChangeLayout}
    />
  ) : null;

  const changeLayoutControls = (
    <>
      <SecondaryButton onClick={handleChangeLayoutClick}>Change layout</SecondaryButton>
      {changeLayoutDialog}
    </>
  );

  if (status === "idle") {
    return (
      <div className="flex flex-col items-start gap-4 border border-ink bg-paper-warm p-4 shadow-[4px_4px_0_var(--cream)] sm:p-6">
        <p className="font-mono text-xs uppercase tracking-widest text-booth-green">
          {layout.name} · {layout.shotLabel}
        </p>
        <p className="font-display text-2xl font-black tracking-tight">Ready when you are.</p>
        <p className="text-muted">
          Pixora needs your laptop camera for{" "}
          {totalShots === 1 ? "one quick photo" : `${totalShots} quick shots`}. Your photos stay on
          this laptop until you choose to save or email them.
        </p>
        <p className="text-muted">
          Tap Start the booth and your browser will ask for camera permission.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <PrimaryButton onClick={() => void handleStartCamera()}>Start the booth</PrimaryButton>
          {changeLayoutControls}
          <Link href="/" className={GHOST_BUTTON_CLASSES}>
            Back to home
          </Link>
        </div>
        <SpaceCue {...spaceCue} />
      </div>
    );
  }

  if (status === "starting") {
    return (
      <div className="flex flex-col items-start gap-3">
        <div
          role="status"
          className="flex items-center gap-3 border border-line border-l-4 border-l-booth-green bg-paper-warm p-4 sm:p-6"
        >
          <Spinner />
          <p className="text-muted">Starting the camera… Your browser may ask for permission.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">{changeLayoutControls}</div>
        <SpaceCue {...spaceCue} />
      </div>
    );
  }

  if (status === "blocked") {
    return (
      <div className="flex flex-col items-start gap-3">
        <CameraBlockedNotice onRetry={() => void handleStartCamera()} />
        <div className="flex flex-wrap items-center gap-3">{changeLayoutControls}</div>
        <SpaceCue {...spaceCue} />
      </div>
    );
  }

  if (status === "unavailable") {
    return (
      <div className="flex flex-col items-start gap-4">
        <ErrorNotice message="No camera found on this laptop." />
        <div className="flex flex-wrap items-center gap-3">
          {changeLayoutControls}
          <Link href="/" className={GHOST_BUTTON_CLASSES}>
            Back to home
          </Link>
        </div>
        <SpaceCue {...spaceCue} />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex flex-col items-start gap-4">
        <ErrorNotice
          message={errorMessage ?? "Something went wrong with the camera. Please try again."}
          onRetry={() => void handleStartCamera()}
        />
        <div className="flex flex-wrap items-center gap-3">
          {changeLayoutControls}
          <Link href="/" className={GHOST_BUTTON_CLASSES}>
            Back to home
          </Link>
        </div>
        <SpaceCue {...spaceCue} />
      </div>
    );
  }

  if (status === "captured") {
    return (
      <div role="status" className="flex flex-col items-start gap-4">
        <div className="flex items-center gap-3">
          <Spinner />
          <p className="text-muted">
            {totalShots === 1
              ? "Your photo is ready. Opening the editor…"
              : totalShots === 2
                ? "Both shots are ready. Opening your photos…"
                : "All four shots are ready. Opening your strip…"}
          </p>
        </div>
        <Link href="/edit" className={GHOST_BUTTON_CLASSES}>
          Open your photos
        </Link>
        <SpaceCue {...spaceCue} />
      </div>
    );
  }

  const remainingShots = Math.max(0, totalShots - shots.length);
  const isCounting = status === "counting";
  const currentShotNumber = Math.min(shots.length + 1, totalShots);
  const primaryShotLabel =
    shots.length === 0
      ? totalShots === 1
        ? "Take photo"
        : `Take ${totalShots} shots`
      : remainingShots === 1
        ? totalShots === 1
          ? "Take photo"
          : "Take last shot"
        : `Take ${remainingShots} more shots`;
  const manualShotLabel = totalShots === 1 ? "Snap now" : "Take 1 shot";
  const captureHint =
    totalShots === 1
      ? "Take a photo with the 3…2…1 countdown, or use Snap now (or press Space) for an instant photo."
      : `Use the countdown button for a 3…2…1 timer, or ${manualShotLabel} (or press Space) for an instant photo. After ${totalShots} shots, your photos open in the editor.`;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-xs uppercase tracking-widest text-booth-green">
          {layout.name} · {layout.shotLabel}
        </p>
        <p className="text-sm text-muted">
          {shots.length} of {totalShots} taken
        </p>
      </div>
      <CameraView
        videoRef={videoRef}
        countdownValue={countdownValue}
        isFlashing={isFlashing}
        isMirrored={isPreviewMirrored}
        shotNumber={currentShotNumber}
        totalShots={totalShots}
        aspectRatio={layout.previewAspect}
        onPreviewReady={() => setIsPreviewReady(true)}
      />
      <div className="flex flex-wrap items-center gap-3">
        <PrimaryButton
          onClick={() => void handleStartCapture()}
          isLoading={isCounting || !isPreviewReady || isManualShotBusy}
          loadingLabel={
            isManualShotBusy ? "Taking photo…" : isCounting ? "Taking photos…" : "Starting preview…"
          }
        >
          {primaryShotLabel}
        </PrimaryButton>
        <SecondaryButton
          onClick={() => void handleManualShot()}
          disabled={isCounting || !isPreviewReady}
          isLoading={isManualShotBusy}
          loadingLabel="Taking photo…"
          aria-keyshortcuts="Space"
        >
          {manualShotLabel}
        </SecondaryButton>
        {changeLayoutControls}
        <Link href="/" className={GHOST_BUTTON_CLASSES}>
          Back to home
        </Link>
      </div>
      <SpaceCue {...spaceCue} />
      <p className="text-sm text-muted">{captureHint}</p>
    </div>
  );
}
