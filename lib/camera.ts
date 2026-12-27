export type CameraFailureKind = "blocked" | "unavailable" | "error";

export function classifyCameraError(error: unknown): CameraFailureKind {
  const errorName =
    typeof error === "object" && error !== null && "name" in error ? String(error.name) : "";

  if (errorName === "NotAllowedError" || errorName === "SecurityError") {
    return "blocked";
  }
  if (
    errorName === "NotFoundError" ||
    errorName === "DevicesNotFoundError" ||
    errorName === "OverconstrainedError"
  ) {
    return "unavailable";
  }
  return "error";
}

const activeStreams = new Set<MediaStream>();

export async function requestCameraStream(): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) {
    const error = new Error("Camera access is not supported in this browser.");
    error.name = "NotFoundError";
    throw error;
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    video: {
      facingMode: "user",
      width: { ideal: 1280 },
      height: { ideal: 960 },
    },
    audio: false,
  });
  activeStreams.add(stream);
  return stream;
}

export function isFrontFacingStream(stream: MediaStream | null): boolean {
  const track = stream?.getVideoTracks()[0];
  const facingMode = track?.getSettings().facingMode;
  return facingMode !== "environment";
}

export function hasLiveVideoTrack(stream: MediaStream | null): boolean {
  return Boolean(stream?.getVideoTracks().some((track) => track.readyState === "live"));
}

export function getCenterCropRect(
  sourceWidth: number,
  sourceHeight: number,
  targetAspectRatio: number,
) {
  const naturalRatio = sourceWidth / sourceHeight;
  const safeAspect =
    Number.isFinite(targetAspectRatio) && targetAspectRatio > 0
      ? targetAspectRatio
      : naturalRatio;

  let sourceX = 0;
  let sourceY = 0;
  let sourceWidthOut = sourceWidth;
  let sourceHeightOut = sourceHeight;

  if (naturalRatio > safeAspect) {
    sourceWidthOut = sourceHeight * safeAspect;
    sourceX = (sourceWidth - sourceWidthOut) / 2;
  } else if (naturalRatio < safeAspect) {
    sourceHeightOut = sourceWidth / safeAspect;
    sourceY = (sourceHeight - sourceHeightOut) / 2;
  }

  return { sourceX, sourceY, sourceWidth: sourceWidthOut, sourceHeight: sourceHeightOut };
}

export function captureVideoFrame(
  video: HTMLVideoElement,
  isMirrored = true,
  targetAspectRatio?: number,
): string {
  const videoWidth = video.videoWidth;
  const videoHeight = video.videoHeight;
  if (videoWidth === 0 || videoHeight === 0) {
    throw new Error("The camera preview is not ready yet.");
  }

  // Center-crop from the real camera frame (never CSS display size) so phone
  // portrait/landscape streams keep a natural aspect ratio inside every layout slot.
  const crop = getCenterCropRect(
    videoWidth,
    videoHeight,
    targetAspectRatio ?? videoWidth / videoHeight,
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(crop.sourceWidth));
  canvas.height = Math.max(1, Math.round(crop.sourceHeight));

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("The browser could not create a canvas.");
  }

  // Mirror only the camera photo layer so front-camera shots match the live preview.
  // Frames, stickers, and footer text are drawn later on the strip and stay un-mirrored.
  if (isMirrored) {
    context.translate(canvas.width, 0);
    context.scale(-1, 1);
  }
  context.drawImage(
    video,
    crop.sourceX,
    crop.sourceY,
    crop.sourceWidth,
    crop.sourceHeight,
    0,
    0,
    canvas.width,
    canvas.height,
  );
  return canvas.toDataURL("image/jpeg", 0.92);
}

export function stopCameraStream(stream: MediaStream | null) {
  if (!stream) return;
  activeStreams.delete(stream);
  stream.getTracks().forEach((track) => track.stop());
}

export function stopAllCameraStreams() {
  [...activeStreams].forEach((stream) => stopCameraStream(stream));
}
