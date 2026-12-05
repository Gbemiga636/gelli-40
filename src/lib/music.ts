import { event } from "./event";

let audio: HTMLAudioElement | null = null;
let ctx: AudioContext | null = null;
let gain: GainNode | null = null;
let muted = false;
let started = false;
const listeners = new Set<(m: boolean) => void>();

const ensure = () => {
  if (audio) return audio;
  audio = new Audio(event.music.src);
  audio.loop = true;
  audio.preload = "metadata";
  audio.crossOrigin = "anonymous";
  return audio;
};

export const preloadMusic = () => {
  try {
    ensure();
  } catch {
    /* ignore */
  }
};

const wire = async () => {
  const a = ensure();
  if (!ctx) {
    ctx = new AudioContext();
    gain = ctx.createGain();
    gain.gain.value = 0;
    const src = ctx.createMediaElementSource(a);
    src.connect(gain);
    gain.connect(ctx.destination);
  }
  if (ctx.state === "suspended") await ctx.resume();
};

/** Fade in over `seconds` after the visitor's first tap. */
export const startMusic = async (seconds = 3.2) => {
  if (started) return;
  started = true;
  try {
    await wire();
    const a = ensure();
    // Start just into the call-in so the beat meets the door pulse
    a.currentTime = 2.4;
    await a.play();
    if (!gain || !ctx) return;
    const now = ctx.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(muted ? 0 : 0.0001, now);
    gain.gain.exponentialRampToValueAtTime(muted ? 0.0001 : 0.8, now + seconds);
  } catch {
    started = false;
  }
};

/** Soften volume once the invitation is revealed. */
export const settleMusic = (seconds = 2.2) => {
  if (!gain || !ctx || muted) return;
  const now = ctx.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now);
  gain.gain.exponentialRampToValueAtTime(0.46, now + seconds);
};

export const toggleMute = () => {
  muted = !muted;
  if (gain && ctx) {
    const now = ctx.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now);
    gain.gain.exponentialRampToValueAtTime(muted ? 0.0001 : 0.46, now + 0.35);
  }
  listeners.forEach((fn) => fn(muted));
  return muted;
};

export const isMuted = () => muted;
export const hasStarted = () => started;

export const onMuteChange = (fn: (m: boolean) => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};
