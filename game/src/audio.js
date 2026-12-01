// All sound is synthesised live with WebAudio — no audio files, no network.
// The context is created on the first user gesture; screenshot scenes never start it.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (ctx === null) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, gain, when = 0, slideTo = null) {
  if (muted || !ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, gain, filterFreq, when = 0) {
  if (muted || !ctx) return;
  const t0 = ctx.currentTime + when;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.08); },
  plant() { tone(320, 0.09, 'sine', 0.14, 0, 520); noise(0.08, 0.05, 900); },
  water() { noise(0.28, 0.12, 1400); tone(880, 0.12, 'sine', 0.04, 0.05, 620); },
  harvest() { tone(523, 0.1, 'triangle', 0.12); tone(784, 0.14, 'triangle', 0.12, 0.08); },
  coin() { tone(988, 0.08, 'square', 0.05); tone(1319, 0.16, 'square', 0.05, 0.07); },
  error() { tone(180, 0.16, 'sawtooth', 0.07, 0, 120); },
  shovel() { noise(0.14, 0.1, 500); tone(140, 0.1, 'sine', 0.08, 0, 90); },
  day() { tone(392, 0.12, 'triangle', 0.1); tone(523, 0.12, 'triangle', 0.1, 0.1); tone(659, 0.2, 'triangle', 0.1, 0.2); },
  goal() { tone(523, 0.12, 'triangle', 0.12); tone(659, 0.12, 'triangle', 0.12, 0.1); tone(784, 0.12, 'triangle', 0.12, 0.2); tone(1047, 0.28, 'triangle', 0.12, 0.3); },
};
