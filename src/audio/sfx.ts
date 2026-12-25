/**
 * Original sound effects, synthesised live with the Web Audio API. No recordings,
 * no downloads. Everything is soft, short, and fades in and out.
 */
import type { SoundName } from '../content/types';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
let volume = 0.7;
let muted = false;

type Ctor = typeof AudioContext;

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AC: Ctor | undefined =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: Ctor }).webkitAudioContext;
  if (!AC) return null;
  if (!ctx) {
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : volume;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function setSfxVolume(v: number, isMuted: boolean): void {
  volume = Math.min(1, Math.max(0, v));
  muted = isMuted;
  if (ctx && master) master.gain.setTargetAtTime(muted ? 0 : volume, ctx.currentTime, 0.05);
}

/** Call from the first tap so the audio system is ready (browsers require a gesture). */
export function unlockAudio(): void {
  audio();
}

function noiseBuffer(c: AudioContext): AudioBuffer {
  if (noise) return noise;
  const len = c.sampleRate * 2;
  noise = c.createBuffer(1, len, c.sampleRate);
  const data = noise.getChannelData(0);
  // Brown-ish noise: softer and warmer than white noise.
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.04 * white) / 1.04;
    data[i] = last * 3.2;
  }
  return noise;
}

/** Gain envelope: fade in, hold, fade out. */
function envelope(
  c: AudioContext,
  peak: number,
  attack: number,
  hold: number,
  release: number,
): GainNode {
  const g = c.createGain();
  const t = c.currentTime;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.setValueAtTime(peak, t + attack + hold);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + release);
  return g;
}

function noiseSource(c: AudioContext): AudioBufferSourceNode {
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c);
  src.loop = true;
  return src;
}

function tone(c: AudioContext, freq: number, type: OscillatorType = 'sine'): OscillatorNode {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.value = freq;
  return o;
}

const players: Record<
  Exclude<SoundName, 'none'>,
  (c: AudioContext, out: AudioNode, seconds: number) => number
> = {
  /** Ceiling-fan whir: filtered noise gently pulsing at blade speed. */
  whir(c, out, seconds) {
    const src = noiseSource(c);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 520;
    bp.Q.value = 0.8;
    const pulse = c.createGain();
    pulse.gain.value = 0.7;
    const lfo = tone(c, 7);
    const depth = c.createGain();
    depth.gain.value = 0.25;
    lfo.connect(depth).connect(pulse.gain);
    const env = envelope(c, 0.22, 0.5, Math.max(0.1, seconds - 1.3), 0.8);
    src.connect(bp).connect(pulse).connect(env).connect(out);
    const t = c.currentTime;
    src.start(t);
    lfo.start(t);
    src.stop(t + seconds + 0.1);
    lfo.stop(t + seconds + 0.1);
    return seconds;
  },
  /** Washing-machine hum: low tone plus a slow slosh. */
  hum(c, out, seconds) {
    const o = tone(c, 70, 'triangle');
    const o2 = tone(c, 140);
    const src = noiseSource(c);
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 380;
    const slosh = c.createGain();
    slosh.gain.value = 0.5;
    const lfo = tone(c, 0.7);
    const depth = c.createGain();
    depth.gain.value = 0.45;
    lfo.connect(depth).connect(slosh.gain);
    const mix = c.createGain();
    mix.gain.value = 0.6;
    const env = envelope(c, 0.2, 0.6, Math.max(0.1, seconds - 1.5), 0.9);
    o.connect(mix);
    o2.connect(mix);
    src.connect(lp).connect(slosh).connect(mix);
    mix.connect(env).connect(out);
    const t = c.currentTime;
    [o, o2, src, lfo].forEach((n) => {
      n.start(t);
      n.stop(t + seconds + 0.1);
    });
    return seconds;
  },
  /** Wheel roll: a soft rumble that drifts left to right. */
  roll(c, out, seconds) {
    const src = noiseSource(c);
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 260;
    const bump = c.createGain();
    bump.gain.value = 0.7;
    const lfo = tone(c, 3.2);
    const depth = c.createGain();
    depth.gain.value = 0.3;
    lfo.connect(depth).connect(bump.gain);
    const env = envelope(c, 0.35, 0.3, Math.max(0.1, seconds - 0.9), 0.6);
    let node: AudioNode = src.connect(lp).connect(bump).connect(env);
    if ('createStereoPanner' in c) {
      const pan = c.createStereoPanner();
      pan.pan.setValueAtTime(-0.6, c.currentTime);
      pan.pan.linearRampToValueAtTime(0.6, c.currentTime + seconds);
      node = node.connect(pan);
    }
    node.connect(out);
    const t = c.currentTime;
    src.start(t);
    lfo.start(t);
    src.stop(t + seconds + 0.1);
    lfo.stop(t + seconds + 0.1);
    return seconds;
  },
  /** Bubble pops: three tiny rising blips. */
  pop(c, out) {
    [0, 0.18, 0.4].forEach((delay, i) => {
      const o = tone(c, 520 + i * 90);
      const g = c.createGain();
      const t = c.currentTime + delay;
      o.frequency.setValueAtTime(420 + i * 90, t);
      o.frequency.exponentialRampToValueAtTime(820 + i * 120, t + 0.09);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + 0.16);
    });
    return 0.6;
  },
  /** Soft two-note chime. */
  chime(c, out) {
    [
      [659.25, 0],
      [987.77, 0.16],
    ].forEach(([f, delay]) => {
      const t = c.currentTime + (delay ?? 0);
      const o = tone(c, f ?? 660);
      const o2 = tone(c, (f ?? 660) * 2);
      const g = c.createGain();
      const g2 = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.14, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      g2.gain.value = 0.18;
      o.connect(g);
      o2.connect(g2).connect(g);
      g.connect(out);
      o.start(t);
      o2.start(t);
      o.stop(t + 1.5);
      o2.stop(t + 1.5);
    });
    return 1.6;
  },
  /** Switch click: very short and quiet. */
  click(c, out) {
    const o = tone(c, 1400, 'triangle');
    const g = c.createGain();
    const t = c.currentTime;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.09, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.06);
    return 0.1;
  },
  /** Wind whoosh: a filter sweeping up and down. */
  whoosh(c, out, seconds) {
    const src = noiseSource(c);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.2;
    const t = c.currentTime;
    bp.frequency.setValueAtTime(300, t);
    bp.frequency.exponentialRampToValueAtTime(1400, t + seconds * 0.5);
    bp.frequency.exponentialRampToValueAtTime(300, t + seconds);
    const env = envelope(c, 0.2, seconds * 0.4, 0.05, seconds * 0.5);
    src.connect(bp).connect(env).connect(out);
    src.start(t);
    src.stop(t + seconds + 0.1);
    return seconds;
  },
  /** A piece clicks into place: a soft wooden knock. */
  snap(c, out) {
    [
      [330, 0],
      [494, 0.05],
    ].forEach(([f, d]) => {
      const t = c.currentTime + (d ?? 0);
      const o = tone(c, f ?? 330, 'triangle');
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.17, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + 0.2);
    });
    return 0.25;
  },
  /** Toy-train whistle: two breathy notes, never shrill. */
  toot(c, out) {
    const env = envelope(c, 0.1, 0.12, 0.42, 0.35);
    [392, 494].forEach((f) => {
      const o = tone(c, f, 'triangle');
      o.connect(env);
      o.start();
      o.stop(c.currentTime + 1);
    });
    env.connect(out);
    return 0.9;
  },
  /** Steam engine: soft puffs that speed up a little. */
  chug(c, out, seconds) {
    let t = c.currentTime;
    const end = t + seconds;
    let gap = 0.34;
    while (t < end) {
      const src = noiseSource(c);
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 620;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.2, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      src.connect(lp).connect(g).connect(out);
      src.start(t);
      src.stop(t + 0.2);
      t += gap;
      gap = Math.max(0.17, gap * 0.93);
    }
    return seconds;
  },
};

/** Play a sound effect. Returns its length in seconds (0 when audio is unavailable or muted). */
export function playSfx(name: SoundName | undefined, seconds = 2.2): number {
  if (!name || name === 'none' || muted || volume === 0) return 0;
  const c = audio();
  if (!c || !master) return 0;
  try {
    return players[name](c, master, seconds);
  } catch {
    return 0;
  }
}

/** Five notes that climb as his wheel fills, so he can HEAR how far he is. */
const SPOKE_NOTES = [523.25, 587.33, 659.25, 783.99, 880];
export function playSpoke(n: number, full: boolean): void {
  if (muted || volume === 0) return;
  const c = audio();
  if (!c || !master) return;
  const notes = full
    ? [523.25, 659.25, 783.99, 1046.5]
    : [SPOKE_NOTES[Math.min(4, Math.max(0, n - 1))]!];
  notes.forEach((f, i) => {
    const t = c.currentTime + i * 0.13;
    [1, 2].forEach((h) => {
      const o = tone(c, f * h);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(h === 1 ? 0.15 : 0.03, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
      o.connect(g).connect(master!);
      o.start(t);
      o.stop(t + 1.4);
    });
  });
}
