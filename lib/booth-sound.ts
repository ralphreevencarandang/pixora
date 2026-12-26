const STORAGE_KEY = "pixora.booth-sound-muted";

type AudioContextConstructor = typeof AudioContext;
type ScheduleSound = (context: AudioContext, now: number, output: GainNode) => void;

let isMuted = false;
let hasLoadedPreference = false;
let hasUnlocked = false;
let audioContext: AudioContext | null = null;
let masterGain: GainNode | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function readStoredMuted(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function storeMuted(muted: boolean) {
  try {
    window.localStorage.setItem(STORAGE_KEY, muted ? "1" : "0");
  } catch {
    // Storage can be blocked; the toggle still works for this visit.
  }
}

function loadPreferenceOnce() {
  if (hasLoadedPreference || typeof window === "undefined") return;
  hasLoadedPreference = true;
  isMuted = readStoredMuted();
}

export function getBoothSoundMuted(): boolean {
  loadPreferenceOnce();
  return isMuted;
}

export function getBoothSoundMutedServerSnapshot(): boolean {
  return false;
}

export function subscribeBoothSound(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (audioContext) return audioContext;

  const AudioContextClass: AudioContextConstructor | undefined =
    window.AudioContext ??
    (window as typeof window & { webkitAudioContext?: AudioContextConstructor }).webkitAudioContext;
  if (!AudioContextClass) return null;

  try {
    const context = new AudioContextClass();
    const gain = context.createGain();
    gain.gain.value = isMuted ? 0 : 1;
    gain.connect(context.destination);
    audioContext = context;
    masterGain = gain;
    return context;
  } catch {
    return null;
  }
}

export function unlockBoothAudio() {
  if (isMuted) return;
  const context = getAudioContext();
  if (!context || !masterGain) return;

  masterGain.gain.value = 1;
  if (context.state === "suspended") {
    void context.resume().catch(() => {});
  }
  if (hasUnlocked) return;
  hasUnlocked = true;

  // Play a one-sample silent buffer so mobile browsers allow later sounds.
  try {
    const buffer = context.createBuffer(1, 1, 22050);
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(context.destination);
    source.start(0);
  } catch {
    // Audio is a nice-to-have; ignore blocked playback.
  }
}

export function setBoothSoundMuted(muted: boolean) {
  loadPreferenceOnce();
  if (isMuted === muted) return;

  isMuted = muted;
  if (typeof window !== "undefined") storeMuted(muted);

  const context = audioContext;
  const gain = masterGain;
  if (context && gain) {
    try {
      gain.gain.cancelScheduledValues(context.currentTime);
      gain.gain.setValueAtTime(muted ? 0 : 1, context.currentTime);
      if (muted) {
        void context.suspend().catch(() => {});
      } else {
        void context.resume().catch(() => {});
      }
    } catch {
      // Ignore audio state failures.
    }
  }
  notifyListeners();
}

function playWithContext(schedule: ScheduleSound) {
  if (isMuted) return;
  const context = getAudioContext();
  if (!context || !masterGain) return;

  if (context.state === "running") {
    try {
      schedule(context, context.currentTime, masterGain);
    } catch {
      // Fail silently if the browser blocks or breaks audio.
    }
    return;
  }

  const requestedAt = Date.now();
  try {
    void context
      .resume()
      .then(() => {
        if (isMuted || !masterGain || context.state !== "running") return;
        if (Date.now() - requestedAt > 300) return;
        try {
          schedule(context, context.currentTime, masterGain);
        } catch {
          // Ignore playback errors.
        }
      })
      .catch(() => {});
  } catch {
    // Ignore blocked playback.
  }
}

function scheduleTick(context: AudioContext, now: number, output: GainNode) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(720, now);
  oscillator.frequency.exponentialRampToValueAtTime(560, now + 0.07);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.08, now + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
  oscillator.connect(gain);
  gain.connect(output);
  oscillator.start(now);
  oscillator.stop(now + 0.09);
  oscillator.onended = () => {
    oscillator.disconnect();
    gain.disconnect();
  };
}

function createNoiseBuffer(context: AudioContext) {
  const length = Math.max(1, Math.floor(context.sampleRate * 0.14));
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < length; index++) {
    data[index] = Math.random() * 2 - 1;
  }
  return buffer;
}

function scheduleShutter(context: AudioContext, now: number, output: GainNode) {
  const noise = context.createBufferSource();
  noise.buffer = createNoiseBuffer(context);

  const filter = context.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(2200, now);
  filter.Q.setValueAtTime(0.8, now);

  const clickGain = context.createGain();
  clickGain.gain.setValueAtTime(0.0001, now);
  clickGain.gain.exponentialRampToValueAtTime(0.24, now + 0.004);
  clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
  clickGain.gain.setValueAtTime(0.0001, now + 0.07);
  clickGain.gain.exponentialRampToValueAtTime(0.14, now + 0.074);
  clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

  noise.connect(filter);
  filter.connect(clickGain);
  clickGain.connect(output);
  noise.start(now);
  noise.stop(now + 0.13);
  noise.onended = () => {
    noise.disconnect();
    filter.disconnect();
    clickGain.disconnect();
  };

  const thump = context.createOscillator();
  const thumpGain = context.createGain();
  thump.type = "sine";
  thump.frequency.setValueAtTime(180, now);
  thump.frequency.exponentialRampToValueAtTime(90, now + 0.06);
  thumpGain.gain.setValueAtTime(0.0001, now);
  thumpGain.gain.exponentialRampToValueAtTime(0.12, now + 0.004);
  thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
  thump.connect(thumpGain);
  thumpGain.connect(output);
  thump.start(now);
  thump.stop(now + 0.075);
  thump.onended = () => {
    thump.disconnect();
    thumpGain.disconnect();
  };
}

export function playCountdownTick() {
  playWithContext(scheduleTick);
}

export function playShutterSound() {
  playWithContext(scheduleShutter);
}
