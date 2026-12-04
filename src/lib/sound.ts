"use client";

import { readSetting, SETTINGS } from "@/lib/storage";

// Chiptune sound effects synthesized with WebAudio -- no audio files.
// The AudioContext is only created from a user gesture (see unlockAudio), as
// browsers require; until then every effect is a silent no-op.

let ctx: AudioContext | null = null;
let master: GainNode | null = null;

function soundOn(): boolean {
  return readSetting(SETTINGS.sound) !== "off";
}

export function unlockAudio() {
  if (!soundOn()) return;
  try {
    if (!ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctor) return;
      ctx = new Ctor();
      master = ctx.createGain();
      master.gain.value = 0.18;
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") void ctx.resume();
  } catch {
    ctx = null;
  }
}

type Note = {
  freq: number;
  // seconds from now
  at: number;
  dur: number;
  type?: OscillatorType;
  vol?: number;
  slideTo?: number;
};

function play(notes: Note[]) {
  if (!ctx || !master || !soundOn() || ctx.state !== "running") return;
  const now = ctx.currentTime + 0.01;
  for (const n of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = n.type ?? "square";
    const start = now + n.at;
    const end = start + n.dur;
    osc.frequency.setValueAtTime(n.freq, start);
    if (n.slideTo) osc.frequency.exponentialRampToValueAtTime(n.slideTo, end);
    const vol = n.vol ?? 0.5;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(vol, start + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    osc.connect(gain).connect(master);
    osc.start(start);
    osc.stop(end + 0.02);
  }
}

function noiseBurst(at: number, dur: number, vol = 0.4) {
  if (!ctx || !master || !soundOn() || ctx.state !== "running") return;
  const length = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  // coarse "8-bit" noise: hold each random value for a few samples
  let v = 0;
  for (let i = 0; i < length; i++) {
    if (i % 6 === 0) v = Math.random() * 2 - 1;
    data[i] = v * (1 - i / length);
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(gain).connect(master);
  src.start(ctx.currentTime + 0.01 + at);
}

export const sfx = {
  blip() {
    play([{ freq: 880, at: 0, dur: 0.045, vol: 0.25 }]);
  },
  select() {
    play([{ freq: 660, at: 0, dur: 0.04, vol: 0.2, type: "triangle" }]);
  },
  move() {
    play([
      { freq: 220, at: 0, dur: 0.05, vol: 0.4, type: "triangle" },
      { freq: 330, at: 0.04, dur: 0.06, vol: 0.35, type: "triangle" },
    ]);
  },
  capture() {
    noiseBurst(0, 0.12, 0.45);
    play([{ freq: 300, at: 0, dur: 0.12, vol: 0.35, slideTo: 90 }]);
  },
  check() {
    play([
      { freq: 988, at: 0, dur: 0.07, vol: 0.3 },
      { freq: 784, at: 0.08, dur: 0.07, vol: 0.3 },
      { freq: 988, at: 0.16, dur: 0.1, vol: 0.3 },
    ]);
  },
  error() {
    play([{ freq: 140, at: 0, dur: 0.15, vol: 0.35, type: "sawtooth" }]);
  },
  win() {
    const seq = [523, 659, 784, 1047, 784, 1047];
    play(
      seq.map((f, i) => ({
        freq: f,
        at: i * 0.09,
        dur: i === seq.length - 1 ? 0.3 : 0.08,
        vol: 0.3,
      })),
    );
  },
  lose() {
    const seq = [392, 370, 349, 330];
    play(
      seq.map((f, i) => ({
        freq: f,
        at: i * 0.18,
        dur: i === seq.length - 1 ? 0.5 : 0.16,
        vol: 0.3,
        type: "triangle" as OscillatorType,
        slideTo: i === seq.length - 1 ? 165 : undefined,
      })),
    );
  },
  draw() {
    play([
      { freq: 523, at: 0, dur: 0.12, vol: 0.3, type: "triangle" },
      { freq: 523, at: 0.16, dur: 0.25, vol: 0.3, type: "triangle" },
    ]);
  },
};
