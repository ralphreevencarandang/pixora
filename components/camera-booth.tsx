"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { CameraBlockedNotice } from "@/components/camera-blocked-notice";
import { CameraView } from "@/components/camera-view";
import { ErrorNotice } from "@/components/error-notice";
import { GHOST_BUTTON_CLASSES } from "@/components/ghost-button";
import { PrimaryButton } from "@/components/primary-button";
import { Spinner } from "@/components/spinner";
import {
  captureVideoFrame,
  classifyCameraError,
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

export function CameraBooth() {
  const router = useRouter();
  const [status, setStatus] = useState<BoothStatus>("idle");
  const [shots, setShots] = useState<string[]>([]);
  const [countdownValue, setCountdownValue] = useState<number | null>(null);
  const [isFlashing, setIsFlashing] = useState(false);
  const [isPreviewReady, setIsPreviewReady] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const runIdRef = useRef(0);
  const isUnmountedRef = useRef(false);
  const hasAutoStartedRef = useRef(false);

  useEffect(() => {
    isUnmountedRef.current = false;
    return () => {
      isUnmountedRef.current = true;
      runIdRef.current += 1;
      stopCameraStream(streamRef.current);
      streamRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (status !== "ready" && status !== "counting") return;
    const video = videoRef.current;
    const stream = streamRef.current;
    if (!video || !stream) return;
    if (video.srcObject !== stream) {
      video.srcObject = stream;
    }
    void video.play().catch((error) => {
      console.error("Camera preview could not play.", error);
    });
  }, [status]);

  const handleStartCamera = useCallback(async () => {
    runIdRef.current += 1;
    stopCameraStream(streamRef.current);
    streamRef.current = null;
    setShots([]);
    setCountdownValue(null);
    setIsFlashing(false);
    setIsPreviewReady(false);
    setErrorMessage(null);
    setStatus("starting");

    try {
      const stream = await requestCameraStream();
      if (isUnmountedRef.current) {
        stopCameraStream(stream);
        return;
      }
      streamRef.current = stream;
      setStatus("ready");
    } catch (error) {
      console.error("Could not start the camera.", error);
      if (isUnmountedRef.current) return;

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
  }, []);

  useEffect(() => {
    if (hasAutoStartedRef.current || !consumeBoothRestart()) return;
    hasAutoStartedRef.current = true;
    void handleStartCamera();
  }, [handleStartCamera]);

  useEffect(() => {
    if (status !== "captured") return;
    router.push("/edit");
  }, [status, router]);

  async function handleStartCapture() {
    const video = videoRef.current;
    if (!video || status !== "ready") return;

    const runId = runIdRef.current + 1;
    runIdRef.current = runId;
    setErrorMessage(null);
    setShots([]);
    setStatus("counting");

    const captured: string[] = [];

    try {
      for (let shotIndex = 0; shotIndex < SHOTS_PER_STRIP; shotIndex++) {
        for (let count = COUNTDOWN_SECONDS; count >= 1; count--) {
          if (runIdRef.current !== runId) return;
          setCountdownValue(count);
          await wait(COUNTDOWN_STEP_MS);
        }
        if (runIdRef.current !== runId) return;

        setCountdownValue(null);
        setIsFlashing(true);
        captured.push(captureVideoFrame(video));
        setShots([...captured]);
        await wait(SHUTTER_FLASH_MS);
        if (runIdRef.current !== runId) return;

        setIsFlashing(false);
        if (shotIndex < SHOTS_PER_STRIP - 1) {
          await wait(BETWEEN_SHOTS_MS);
        }
      }
      if (runIdRef.current !== runId) return;

      stopCameraStream(streamRef.current);
      streamRef.current = null;
      saveSessionShots(captured);
      setShots(captured);
      setStatus("captured");
    } catch (error) {
      console.error("Could not capture the photos.", error);
      if (runIdRef.current !== runId) return;

      stopCameraStream(streamRef.current);
      streamRef.current = null;
      setCountdownValue(null);
      setIsFlashing(false);
      setErrorMessage("We could not take your shots. Check the camera, then try again.");
      setStatus("error");
    }
  }

  if (status === "idle") {
    return (
      <div className="flex flex-col items-start gap-4 border border-line bg-paper-warm p-6">
        <p className="text-lg font-semibold">Ready when you are.</p>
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
            className="inline-flex h-11 items-center px-2 text-sm font-semibold underline underline-offset-4 hover:text-muted"
          >
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  if (status === "starting") {
    return (
      <div
        role="status"
        className="flex items-center gap-3 border border-line bg-paper-warm p-6"
      >
        <Spinner />
        <p className="text-muted">Starting the camera… Your browser may ask for permission.</p>
      </div>
    );
  }

  if (status === "blocked") {
    return <CameraBlockedNotice onRetry={() => void handleStartCamera()} />;
  }

  if (status === "unavailable") {
    return (
      <div className="flex flex-col items-start gap-4">
        <ErrorNotice message="No camera found on this laptop." />
        <Link
          href="/"
          className="inline-flex h-11 items-center px-2 text-sm font-semibold underline underline-offset-4 hover:text-muted"
        >
          Back to home
        </Link>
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
          className="inline-flex h-11 items-center px-2 text-sm font-semibold underline underline-offset-4 hover:text-muted"
        >
          Back to home
        </Link>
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
        shotNumber={currentShotNumber}
        totalShots={SHOTS_PER_STRIP}
        onPreviewReady={() => setIsPreviewReady(true)}
      />
      <div className="flex flex-wrap items-center gap-3">
        <PrimaryButton
          onClick={() => void handleStartCapture()}
          isLoading={isCounting || !isPreviewReady}
          loadingLabel={isCounting ? "Taking photos…" : "Starting preview…"}
        >
          Take 4 shots
        </PrimaryButton>
        <Link
          href="/"
          className="inline-flex h-11 items-center px-2 text-sm font-semibold underline underline-offset-4 hover:text-muted"
        >
          Back to home
        </Link>
      </div>
      <p className="text-sm text-muted">
        Hold still through each countdown. We take four photos, one after another.
      </p>
    </div>
  );
}
