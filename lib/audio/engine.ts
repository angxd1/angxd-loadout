/**
 * UI sound engine (DESIGN.md §8). Every cue is synthesized with the Web Audio
 * API at play time — there are no audio files. Nothing here throws: if audio
 * is unsupported, locked or disabled, play() is a no-op.
 */

export type Cue = "tick" | "confirm" | "back" | "boot" | "stamp" | "unlock" | "fail";

type Voice = { stop: () => void };

const MASTER_GAIN = 0.12; // ≈ −18 dBFS peaks
const TICK_THROTTLE_MS = 45;
const MAX_VOICES = 2;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
let enabled = true;
let lastTick = 0;
const voices: Voice[] = [];

function AudioCtor(): typeof AudioContext | undefined {
  if (typeof window === "undefined") return undefined;
  return window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
}

export function isSupported(): boolean {
  return AudioCtor() !== undefined;
}

/** Create/resume the context. Call only from a user gesture. */
export function unlock(): void {
  try {
    const Ctor = AudioCtor();
    if (!Ctor) return;
    if (!ctx) {
      ctx = new Ctor();
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -24;
      compressor.ratio.value = 4;
      master = ctx.createGain();
      master.gain.value = MASTER_GAIN;
      master.connect(compressor).connect(ctx.destination);
      noise = makeNoise(ctx);
    }
    if (ctx.state === "suspended") void ctx.resume().then(syncAmbient, () => undefined);
    syncAmbient();
  } catch {
    ctx = null;
  }
}

export function isUnlocked(): boolean {
  return ctx !== null && ctx.state === "running";
}

export function setEnabled(value: boolean): void {
  enabled = value;
  syncAmbient();
}

/* ── Ambient bed (OPTIONS › AMBIENT) ───────────────────────────────────
 * Two detuned sines at 55 / 55.4 Hz plus low-passed brown noise, about
 * −34 dBFS, 1.5s fades. Plays only while wanted, sound is on and audio is
 * unlocked; the caller turns it off on hidden tabs and when leaving Loadout. */

const AMBIENT_FADE = 1.5;
const AMBIENT_LEVEL = 0.17; // × MASTER_GAIN ≈ −34 dBFS
let ambientWanted = false;
let ambient: { gain: GainNode; sources: AudioScheduledSourceNode[] } | null = null;

function brownNoise(c: AudioContext): AudioBuffer {
  const buffer = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    data[i] = last * 3.5;
  }
  return buffer;
}

function startAmbientNow(c: AudioContext): void {
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, c.currentTime);
  gain.gain.linearRampToValueAtTime(AMBIENT_LEVEL, c.currentTime + AMBIENT_FADE);
  gain.connect(master!);
  const sources: AudioScheduledSourceNode[] = [55, 55.4].map((hz) => {
    const osc = c.createOscillator();
    osc.type = "sine";
    osc.frequency.value = hz;
    osc.connect(gain);
    osc.start();
    return osc;
  });
  const bed = c.createBufferSource();
  bed.buffer = brownNoise(c);
  bed.loop = true;
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 180;
  const bedGain = c.createGain();
  bedGain.gain.value = 0.6;
  bed.connect(lp).connect(bedGain).connect(gain);
  bed.start();
  sources.push(bed);
  ambient = { gain, sources };
}

function stopAmbientNow(c: AudioContext): void {
  if (!ambient) return;
  const { gain, sources } = ambient;
  ambient = null;
  const now = c.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now);
  gain.gain.linearRampToValueAtTime(0.0001, now + AMBIENT_FADE);
  sources.forEach((s) => {
    try {
      s.stop(now + AMBIENT_FADE + 0.05);
    } catch {
      // already stopped
    }
  });
}

function syncAmbient(): void {
  try {
    if (!ctx || !master) return;
    const should = ambientWanted && enabled && ctx.state === "running";
    if (should && !ambient) startAmbientNow(ctx);
    else if (!should && ambient) stopAmbientNow(ctx);
  } catch {
    // never let sound break the UI
  }
}

/** Ask for the ambient bed on/off; it starts once sound is on and audio is unlocked. */
export function setAmbientWanted(on: boolean): void {
  ambientWanted = on;
  syncAmbient();
}

/** Cues for OPTIONS › SOUND test chips. `unlock` and `fail` stay off the list (the first would give the hidden emblem away). */
export const CUES: readonly Cue[] = ["tick", "confirm", "back", "stamp", "boot"];

function makeNoise(c: AudioContext): AudioBuffer {
  const buffer = c.createBuffer(1, Math.floor(c.sampleRate * 0.2), c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

/** Linear 2ms attack, exponential decay to silence. */
function envelope(c: AudioContext, start: number, peak: number, decay: number): GainNode {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, start);
  g.gain.linearRampToValueAtTime(peak, start + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, start + decay);
  return g;
}

function tone(
  c: AudioContext,
  out: AudioNode,
  opts: { type: OscillatorType; from: number; to?: number; start: number; length: number; peak: number },
): OscillatorNode {
  const osc = c.createOscillator();
  osc.type = opts.type;
  osc.frequency.setValueAtTime(opts.from, opts.start);
  if (opts.to) osc.frequency.exponentialRampToValueAtTime(opts.to, opts.start + opts.length);
  osc.connect(envelope(c, opts.start, opts.peak, opts.length)).connect(out);
  osc.start(opts.start);
  osc.stop(opts.start + opts.length + 0.02);
  return osc;
}

function burst(
  c: AudioContext,
  out: AudioNode,
  opts: { filter: BiquadFilterType; freq: number; q?: number; start: number; decay: number; peak: number },
): AudioBufferSourceNode | null {
  if (!noise) return null;
  const src = c.createBufferSource();
  src.buffer = noise;
  const f = c.createBiquadFilter();
  f.type = opts.filter;
  f.frequency.value = opts.freq;
  if (opts.q) f.Q.value = opts.q;
  src.connect(f).connect(envelope(c, opts.start, opts.peak, opts.decay)).connect(out);
  src.start(opts.start);
  src.stop(opts.start + opts.decay + 0.02);
  return src;
}

function lowpass(c: AudioContext, freq: number): BiquadFilterNode {
  const f = c.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = freq;
  f.connect(master!);
  return f;
}

function sources(...nodes: (AudioScheduledSourceNode | null)[]): AudioScheduledSourceNode[] {
  return nodes.filter((n): n is AudioScheduledSourceNode => n !== null);
}

/** Build one cue's node graph starting now. Returns the sources so the voice can be stopped. */
function render(c: AudioContext, cue: Cue): AudioScheduledSourceNode[] {
  const t = c.currentTime + 0.005;
  const out = master!;
  switch (cue) {
    case "tick":
      return sources(
        burst(c, out, { filter: "bandpass", freq: 3200, q: 6, start: t, decay: 0.018, peak: 0.5 }),
        tone(c, out, { type: "sine", from: 1900, start: t, length: 0.022, peak: 0.25 }),
      );
    case "confirm": {
      const lp = lowpass(c, 4000);
      return [
        tone(c, lp, { type: "triangle", from: 660, start: t, length: 0.045, peak: 0.7 }),
        tone(c, lp, { type: "triangle", from: 990, start: t + 0.055, length: 0.06, peak: 0.7 }),
      ];
    }
    case "back": {
      const lp = lowpass(c, 3000);
      return [
        tone(c, lp, { type: "triangle", from: 880, start: t, length: 0.045, peak: 0.6 }),
        tone(c, lp, { type: "triangle", from: 587, start: t + 0.055, length: 0.06, peak: 0.6 }),
      ];
    }
    case "boot":
      return sources(
        tone(c, out, { type: "sine", from: 110, to: 42, start: t, length: 0.12, peak: 0.9 }),
        burst(c, out, { filter: "highpass", freq: 1200, start: t + 0.01, decay: 0.07, peak: 0.35 }),
      );
    case "stamp":
      return sources(
        tone(c, out, { type: "sine", from: 160, to: 70, start: t, length: 0.06, peak: 0.8 }),
        burst(c, out, { filter: "lowpass", freq: 600, start: t, decay: 0.05, peak: 0.5 }),
      );
    case "unlock": {
      // Three rising blips (M6 brief §3.3.3): deliberately not a melody.
      const lp = lowpass(c, 5000);
      return [660, 880, 1320].map((f, i) =>
        tone(c, lp, { type: "triangle", from: f, start: t + i * 0.047, length: 0.035, peak: 0.6 }),
      );
    }
    case "fail": {
      // Falling two-tone through a low-pass, plus a short noise tail (§3.2.6).
      const lp = lowpass(c, 1200);
      return sources(
        tone(c, lp, { type: "square", from: 330, start: t, length: 0.055, peak: 0.45 }),
        tone(c, lp, { type: "square", from: 165, start: t + 0.065, length: 0.055, peak: 0.45 }),
        burst(c, out, { filter: "lowpass", freq: 900, start: t + 0.12, decay: 0.04, peak: 0.08 }),
      );
    }
  }
}

export function play(cue: Cue): void {
  try {
    if (!enabled || !ctx || !master || ctx.state !== "running") return;
    if (cue === "tick") {
      const now = performance.now();
      if (now - lastTick < TICK_THROTTLE_MS) return;
      lastTick = now;
    }
    while (voices.length >= MAX_VOICES) voices.shift()?.stop();
    const sources = render(ctx, cue);
    const voice: Voice = {
      stop: () => sources.forEach((s) => {
        try {
          s.stop();
        } catch {
          // already stopped
        }
      }),
    };
    voices.push(voice);
    sources[0]?.addEventListener("ended", () => {
      const i = voices.indexOf(voice);
      if (i >= 0) voices.splice(i, 1);
    });
  } catch {
    // never let sound break the UI
  }
}
