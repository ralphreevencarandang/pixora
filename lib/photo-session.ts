import { DEFAULT_LAYOUT_ID, isLayoutId, type LayoutId } from "@/lib/layouts";

const SESSION_KEY = "pixora.shots";
const LAYOUT_KEY = "pixora.layout";
const EMPTY_SHOTS: string[] = [];

export type BoothSessionSnapshot = {
  shots: string[];
  layoutId: LayoutId;
};

const EMPTY_SESSION: BoothSessionSnapshot = {
  shots: EMPTY_SHOTS,
  layoutId: DEFAULT_LAYOUT_ID,
};

let cachedRawShots: string | null | undefined;
let cachedRawLayout: string | null | undefined;
let cachedShots: string[] = EMPTY_SHOTS;
let cachedLayoutId: LayoutId = DEFAULT_LAYOUT_ID;
let cachedSnapshot: BoothSessionSnapshot = EMPTY_SESSION;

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

export function saveSessionShots(shots: string[], layoutId: LayoutId = DEFAULT_LAYOUT_ID) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(shots));
    sessionStorage.setItem(LAYOUT_KEY, layoutId);
    cachedRawShots = undefined;
    cachedRawLayout = undefined;
    notifySessionChange();
  } catch (error) {
    console.error("Could not save shots for editing.", error);
  }
}

export function loadBoothSession(): BoothSessionSnapshot {
  if (typeof window === "undefined") return EMPTY_SESSION;
  try {
    const rawShots = sessionStorage.getItem(SESSION_KEY);
    const rawLayout = sessionStorage.getItem(LAYOUT_KEY);

    if (rawShots !== cachedRawShots) {
      cachedRawShots = rawShots;
      if (!rawShots) {
        cachedShots = EMPTY_SHOTS;
      } else {
        try {
          const parsed: unknown = JSON.parse(rawShots);
          cachedShots =
            Array.isArray(parsed) && parsed.every((shot) => typeof shot === "string")
              ? parsed
              : EMPTY_SHOTS;
        } catch {
          cachedShots = EMPTY_SHOTS;
        }
      }
    }

    if (rawLayout !== cachedRawLayout) {
      cachedRawLayout = rawLayout;
      cachedLayoutId = isLayoutId(rawLayout) ? rawLayout : DEFAULT_LAYOUT_ID;
    }

    if (cachedShots !== cachedSnapshot.shots || cachedLayoutId !== cachedSnapshot.layoutId) {
      cachedSnapshot = { shots: cachedShots, layoutId: cachedLayoutId };
    }
    return cachedSnapshot;
  } catch (error) {
    console.error("Could not load saved shots.", error);
    return EMPTY_SESSION;
  }
}

export function loadSessionShots(): string[] {
  return loadBoothSession().shots;
}

function resetSessionCache() {
  cachedRawShots = undefined;
  cachedRawLayout = undefined;
  cachedShots = EMPTY_SHOTS;
  cachedLayoutId = DEFAULT_LAYOUT_ID;
  cachedSnapshot = EMPTY_SESSION;
}

export function clearSessionShots() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(LAYOUT_KEY);
    resetSessionCache();
    notifySessionChange();
  } catch (error) {
    console.error("Could not clear saved shots.", error);
  }
}

export function clearBoothSession() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(LAYOUT_KEY);
    resetSessionCache();
    notifySessionChange();
  } catch (error) {
    console.error("Could not clear the booth session.", error);
  }
}
