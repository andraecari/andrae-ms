import openMenuClick from "../assets/sound-effects/open-menu-click.mp3";
import inventoryOpen from "../assets/sound-effects/inventory.mp3";
import closeMenu from "../assets/sound-effects/close-menu.mp3";

const SOURCES = {
  openMenu: openMenuClick,
  inventory: inventoryOpen,
  closeMenu: closeMenu,
} as const;

export type SoundName = keyof typeof SOURCES;

// Sounds play through Web Audio: files are fetched and decoded as soon as the
// page loads and started from memory, so the first click is as quick as the
// rest. (Plain <audio> elements only start loading on first play and are slow
// to start, especially on iPhones.)

type AudioContextClass = typeof AudioContext;
const AudioCtx: AudioContextClass | undefined =
  typeof window !== "undefined"
    ? window.AudioContext ??
      (window as unknown as { webkitAudioContext?: AudioContextClass }).webkitAudioContext
    : undefined;

// Fetch and decode every sound as soon as the page loads. Decoding uses an
// offline context, which needs no user gesture, so the buffers are ready
// before the first click. They're tiny (a few KB each).
type Sound = { buffer: AudioBuffer; start: number };
const sounds = new Map<SoundName, Promise<Sound | null>>();

// MP3s begin with a few ms of encoder silence; start just before the sound.
function firstSound(buffer: AudioBuffer) {
  const data = buffer.getChannelData(0);
  let i = 0;
  while (i < data.length && Math.abs(data[i]) < 0.01) i++;
  return Math.max(0, i / buffer.sampleRate - 0.002);
}

if (AudioCtx && typeof OfflineAudioContext !== "undefined") {
  let decoder: OfflineAudioContext | null;
  try {
    decoder = new OfflineAudioContext(1, 1, 44100);
  } catch {
    decoder = null;
  }
  if (decoder) {
    const ctx = decoder;
    for (const name of Object.keys(SOURCES) as SoundName[]) {
      sounds.set(
        name,
        fetch(SOURCES[name])
          .then((r) => r.arrayBuffer())
          .then((bytes) => ctx.decodeAudioData(bytes))
          .then((buffer) => ({ buffer, start: firstSound(buffer) }))
          .catch(() => null),
      );
    }
  }
}

// Browsers only let audio start from a user gesture, and iPhones only count
// the end of a tap. On the first press, tap or key anywhere, start the audio
// engine and play a moment of silence so the speaker is awake before the first
// real sound.
let context: AudioContext | null = null;
function unlock() {
  if (!AudioCtx) return;
  if (!context) {
    try {
      context = new AudioCtx();
    } catch {
      return;
    }
    const silence = context.createBuffer(1, 1, context.sampleRate);
    const source = context.createBufferSource();
    source.buffer = silence;
    source.connect(context.destination);
    source.start(0);
  }
  if (context.state !== "running") void context.resume();
}

// iPhones mute Web Audio when the ring/silent switch is on. Mark these as
// playback sounds (Safari 16.4+) so they play on silent too, like before.
if (typeof navigator !== "undefined") {
  const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
  if (session) {
    try {
      session.type = "playback";
    } catch {
      // Older browsers: nothing to set.
    }
  }
}

if (typeof window !== "undefined" && AudioCtx) {
  const events = ["pointerdown", "touchstart", "touchend", "mousedown", "keydown", "click"] as const;
  const onGesture = () => {
    unlock();
    if (context?.state === "running") {
      for (const e of events) window.removeEventListener(e, onGesture, true);
    }
  };
  for (const e of events) window.addEventListener(e, onGesture, { capture: true, passive: true });
}

// Fallback for browsers without Web Audio: one element per sound, rewound on
// each call so rapid taps retrigger instead of being ignored.
const elements = new Map<SoundName, HTMLAudioElement>();
function playElement(name: SoundName) {
  let audio = elements.get(name);
  if (!audio) {
    audio = new Audio(SOURCES[name]);
    audio.preload = "auto";
    elements.set(name, audio);
  }
  audio.currentTime = 0;
  // Browsers reject playback until the first user gesture; nothing to recover from.
  void audio.play().catch(() => {});
}

export function playSound(name: SoundName) {
  unlock();
  const ctx = context;
  const job = sounds.get(name);
  if (!ctx || !job) {
    playElement(name);
    return;
  }
  void job.then((sound) => {
    if (!sound) {
      playElement(name);
      return;
    }
    // A fresh source per play, so quick repeats overlap instead of cutting off.
    const source = ctx.createBufferSource();
    source.buffer = sound.buffer;
    source.connect(ctx.destination);
    source.start(0, sound.start);
  });
}
