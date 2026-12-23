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

export async function requestCameraStream(): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) {
    const error = new Error("Camera access is not supported in this browser.");
    error.name = "NotFoundError";
    throw error;
  }

  return navigator.mediaDevices.getUserMedia({
    video: {
      facingMode: "user",
      width: { ideal: 1280 },
      height: { ideal: 960 },
    },
    audio: false,
  });
}

export function captureVideoFrame(video: HTMLVideoElement): string {
  if (video.videoWidth === 0 || video.videoHeight === 0) {
    throw new Error("The camera preview is not ready yet.");
  }

  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("The browser could not create a canvas.");
  }

  // The live preview is mirrored with CSS; drawing the raw frame keeps the photo un-mirrored.
  context.drawImage(video, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.92);
}

export function stopCameraStream(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop());
}
