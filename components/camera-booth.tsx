"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { CameraBlockedNotice } from "@/components/camera-blocked-notice";
import { CameraView } from "@/components/camera-view";
import { ErrorNotice } from "@/components/error-notice";
import { GHOST_BUTTON_CLASSES } from "@/components/ghost-button";
import { PrimaryButton } from "@/components/primary-button";
import { SecondaryButton } from "@/components/secondary-button";
import { SpaceCue } from "@/components/space-cue";
import { Spinner } from "@/components/spinner";
import { playCountdownTick, playShutterSound, unlockBoothAudio } from "@/lib/booth-sound";
import {
  captureVideoFrame,
  classifyCameraError,
  hasLiveVideoTrack,
  isFrontFacingStream,
  requestCameraStream,
  stopCameraStream,
} from "@/lib/camera";
import { SHOTS_PER_STRIP, consumeBoothRestart, saveSessionShots } from "@/lib/photo-session";

type BoothStatus =
  | "idle"
  | "starting"
  | "ready"
  | "counting"
  | "captured"
  | "blocked"
  | "unavailable"
  | "error";

const COUNTDOWN_SECONDS = 3;
const COUNTDOWN_STEP_MS = 1000;
const SHUTTER_FLASH_MS = 180;
const BETWEEN_SHOTS_MS = 400;

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}

function getSpaceCue(status: BoothStatus, isPreviewReady: boolean, isManualShotBusy: boolean) {
  if (status === "idle") return { isActive: false, label: "Start the booth to use Space" };
  if (status === "starting") return { isActive: false, label: "Camera starting — Space is paused" };
  if (status === "blocked") return { isActive: false, label: "Allow camera access to use Space" };
  if (status === "unavailable") return { isActive: false, label: "No camera — Space is off" };
  if (status === "error") return { isActive: false, label: "Camera error — Space is paused" };
  if (status === "captured") return { isActive: false, label: "All four shots taken" };
  if (status === "counting") return { isActive: false, label: "Countdown running — Space is paused" };
  if (!isPreviewReady) return { isActive: false, label: "Getting ready — Space is paused" };
  if (isManualShotBusy) return { isActive: false, label: "Taking photo — Space is paused" };
  return { isActive: true, label: "Press Space to take a shot" };
}

export function CameraBooth() {
  const router = useRouter();
  const [status, setStatus] = useState<BoothStatus>("idle");
  const [shots, setShots] = useState<string[]>([]);
  const [countdownValue, setCountdownValue] = useState<number | null>(null);
  const [isFlashing, setIsFlashing] = useState(false);
  const [isPreviewReady, setIsPreviewReady] = useState(false);
  const [isPreviewMirrored, setIsPreviewMirrored] = useState(true);
  const [isManualShotBusy, setIsManualShotBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const spaceCue = getSpaceCue(status, isPreviewReady, isManualShotBusy);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const trackEndedCleanupRef = useRef<(() => void) | null>(null);
  const shotsRef = useRef<string[]>([]);
  const isManualBusyRef = useRef(false);
  const runIdRef = useRef(0);
  const isUnmountedRef = useRef(false);
  const hasAutoStartedRef = useRef(false);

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
      setStatus("idle");
      setShots([]);
      setIsManualShotBusy(false);
      setCountdownValue(null);
      setIsFlashing(false);
      setIsPreviewReady(false);
      setIsPreviewMirrored(true);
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

  useEffect(() => {
    if (!hasAutoStartedRef.current) {
      if (!consumeBoothRestart()) return;
      hasAutoStartedRef.current = true;
    }
    void handleStartCamera();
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
    unlockBoothAudio();

    const runId = runIdRef.current + 1;
    runIdRef.current = runId;
    setErrorMessage(null);
    shotsRef.current = [];
    setShots([]);
    setStatus("counting");

    const captured: string[] = [];
    const isMirrored = isFrontFacingStream(streamRef.current);

    try {
      for (let shotIndex = 0; shotIndex < SHOTS_PER_STRIP; shotIndex++) {
        for (let count = COUNTDOWN_SECONDS; count >= 1; count--) {
          if (runIdRef.current !== runId) return;
          setCountdownValue(count);
          playCountdownTick();
          await wait(COUNTDOWN_STEP_MS);
        }
        if (runIdRef.current !== runId) return;

        setCountdownValue(null);
        setIsFlashing(true);
        captured.push(captureVideoFrame(video, isMirrored));
        playShutterSound();
        shotsRef.current = [...captured];
        setShots([...captured]);
        await wait(SHUTTER_FLASH_MS);
        if (runIdRef.current !== runId) return;

        setIsFlashing(false);
        if (shotIndex < SHOTS_PER_STRIP - 1) {
          await wait(BETWEEN_SHOTS_MS);
        }
      }
      if (runIdRef.current !== runId) return;

      releaseStream();
      saveSessionShots(captured);
      setShots(captured);
      setStatus("captured");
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
      const shot = captureVideoFrame(video, isFrontFacingStream(stream));
      if (isUnmountedRef.current || runIdRef.current !== runId) return;

      playShutterSound();
      const captured = [...shotsRef.current, shot];
      shotsRef.current = captured;
      setShots(captured);
      setIsFlashing(true);
      await wait(SHUTTER_FLASH_MS);
      if (isUnmountedRef.current || runIdRef.current !== runId) return;

      setIsFlashing(false);
      if (captured.length >= SHOTS_PER_STRIP) {
        releaseStream();
        saveSessionShots(captured);
        setStatus("captured");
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
  }, [status, isPreviewReady, failCamera, releaseStream]);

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

  if (status === "idle") {
    return (
      <div className="flex flex-col items-start gap-4 border border-ink bg-paper-warm p-6 shadow-[4px_4px_0_var(--cream)]">
        <p className="font-display text-2xl font-black tracking-tight">Ready when you are.</p>
        <p className="text-muted">
          Pixora needs your laptop camera for four quick shots. Your photos stay on this laptop
          until you choose to save or email them.
        </p>
        <p className="text-muted">
          Tap Start the booth and your browser will ask for camera permission.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <PrimaryButton onClick={() => void handleStartCamera()}>Start the booth</PrimaryButton>
          <Link
            href="/"
            className={GHOST_BUTTON_CLASSES}
          >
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
          className="flex items-center gap-3 border border-line border-l-4 border-l-booth-green bg-paper-warm p-6"
        >
          <Spinner />
          <p className="text-muted">Starting the camera… Your browser may ask for permission.</p>
        </div>
        <SpaceCue {...spaceCue} />
      </div>
    );
  }

  if (status === "blocked") {
    return (
      <div className="flex flex-col items-start gap-3">
        <CameraBlockedNotice onRetry={() => void handleStartCamera()} />
        <SpaceCue {...spaceCue} />
      </div>
    );
  }

  if (status === "unavailable") {
    return (
      <div className="flex flex-col items-start gap-4">
        <ErrorNotice message="No camera found on this laptop." />
        <Link
          href="/"
          className={GHOST_BUTTON_CLASSES}
        >
          Back to home
        </Link>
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
        <Link
          href="/"
          className={GHOST_BUTTON_CLASSES}
        >
          Back to home
        </Link>
        <SpaceCue {...spaceCue} />
      </div>
    );
  }

  if (status === "captured") {
    return (
      <div role="status" className="flex flex-col items-start gap-4">
        <div className="flex items-center gap-3">
          <Spinner />
          <p className="text-muted">All four shots are ready. Opening your strip…</p>
        </div>
        <Link href="/edit" className={GHOST_BUTTON_CLASSES}>
          Open your strip
        </Link>
        <SpaceCue {...spaceCue} />
      </div>
    );
  }

  const currentShotNumber = Math.min(shots.length + 1, SHOTS_PER_STRIP);
  const isCounting = status === "counting";

  return (
    <div className="flex flex-col gap-4">
      <CameraView
        videoRef={videoRef}
        countdownValue={countdownValue}
        isFlashing={isFlashing}
        isMirrored={isPreviewMirrored}
        shotNumber={currentShotNumber}
        totalShots={SHOTS_PER_STRIP}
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
          Take 4 shots
        </PrimaryButton>
        <SecondaryButton
          onClick={() => void handleManualShot()}
          disabled={isCounting || !isPreviewReady}
          isLoading={isManualShotBusy}
          loadingLabel="Taking photo…"
          aria-keyshortcuts="Space"
        >
          Take 1 shot
        </SecondaryButton>
        <Link
          href="/"
          className={GHOST_BUTTON_CLASSES}
        >
          Back to home
        </Link>
      </div>
      <SpaceCue {...spaceCue} />
      <p className="text-sm text-muted">
        Take 4 shots for the countdown, or use Take 1 shot (or press Space) for an instant photo.
        After four shots, your strip opens.
      </p>
    </div>
  );
}
