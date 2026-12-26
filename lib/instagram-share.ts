export const INSTAGRAM_CAPTION =
  "Fresh from the Pixora photo booth. #photobooth #photostrip";

export const INSTAGRAM_SHARE_STEPS = [
  "Download the strip to this device.",
  "Open Instagram on your phone or at instagram.com and start a new post.",
  "Pick the downloaded image, add your caption, and post.",
] as const;

export function isMobileShareDevice() {
  if (typeof navigator === "undefined") return false;
  const userAgent = navigator.userAgent;
  const isIosDevice =
    /iPad|iPhone|iPod/.test(userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isAndroidDevice = /Android/i.test(userAgent);
  const isOtherPhone = /Mobile/i.test(userAgent);
  return isIosDevice || isAndroidDevice || isOtherPhone;
}

export function canUseNativeFileShare(file: File) {
  if (typeof navigator === "undefined") return false;
  return (
    isMobileShareDevice() &&
    typeof navigator.share === "function" &&
    typeof navigator.canShare === "function" &&
    navigator.canShare({ files: [file] })
  );
}

export function shareFileNatively(file: File) {
  return navigator.share({ files: [file], title: "Pixora photo strip" });
}

export function isShareAbortError(error: unknown) {
  return error instanceof DOMException && error.name === "AbortError";
}

export async function copyTextToClipboard(text: string) {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fall through to the older textarea copy method.
    }
  }

  if (typeof document === "undefined") {
    throw new Error("Clipboard is not available.");
  }

  const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.focus({ preventScroll: true });
  textarea.select();

  let didCopy = false;
  try {
    didCopy = document.execCommand("copy");
  } finally {
    textarea.remove();
    previousFocus?.focus({ preventScroll: true });
  }
  if (!didCopy) {
    throw new Error("The browser could not copy the caption.");
  }
}
