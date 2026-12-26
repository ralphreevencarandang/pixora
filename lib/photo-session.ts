export const SHOTS_PER_STRIP = 4;

const SESSION_KEY = "pixora.shots";
const RESTART_KEY = "pixora.booth-restart";
const EMPTY_SHOTS: string[] = [];

let cachedRaw: string | null | undefined;
let cachedShots: string[] = EMPTY_SHOTS;
const sessionListeners = new Set<() => void>();

function notifySessionChange() {
  sessionListeners.forEach((listener) => listener());
}

export function subscribeSessionShots(listener: () => void) {
  sessionListeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    sessionListeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function saveSessionShots(shots: string[]) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(shots));
    cachedRaw = undefined;
    notifySessionChange();
  } catch (error) {
    console.error("Could not save shots for editing.", error);
  }
}

export function loadSessionShots(): string[] {
  if (typeof window === "undefined") return EMPTY_SHOTS;
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (raw === cachedRaw) return cachedShots;
    if (!raw) {
      cachedRaw = raw;
      cachedShots = EMPTY_SHOTS;
      return cachedShots;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.every((shot) => typeof shot === "string")) {
      cachedRaw = raw;
      cachedShots = EMPTY_SHOTS;
      return cachedShots;
    }
    cachedRaw = raw;
    cachedShots = parsed;
    return cachedShots;
  } catch (error) {
    console.error("Could not load saved shots.", error);
    return EMPTY_SHOTS;
  }
}

export function clearSessionShots() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
    cachedRaw = undefined;
    cachedShots = EMPTY_SHOTS;
    notifySessionChange();
  } catch (error) {
    console.error("Could not clear saved shots.", error);
  }
}

export function clearBoothSession() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(RESTART_KEY);
    cachedRaw = undefined;
    cachedShots = EMPTY_SHOTS;
    notifySessionChange();
  } catch (error) {
    console.error("Could not clear the booth session.", error);
  }
}

export function requestBoothRestart() {
  try {
    sessionStorage.setItem(RESTART_KEY, "1");
  } catch (error) {
    console.error("Could not request a booth restart.", error);
  }
}

export function consumeBoothRestart(): boolean {
  try {
    const shouldRestart = sessionStorage.getItem(RESTART_KEY) === "1";
    sessionStorage.removeItem(RESTART_KEY);
    return shouldRestart;
  } catch (error) {
    console.error("Could not read the booth restart request.", error);
    return false;
  }
}
