// audio.js — tiny WebAudio bleeps for The Last Light. No audio files:
// every sound is synthesised, so the game stays offline and self-contained.
// All calls are guarded — headless browsers and muted tabs never break play.

let ctx = null;

function ac() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type = 'sine', vol = 0.12, when = 0) {
  const a = ac();
  if (!a) return;
  try {
    const o = a.createOscillator();
    const gn = a.createGain();
    o.type = type;
    o.frequency.value = freq;
    gn.gain.setValueAtTime(vol, a.currentTime + when);
    gn.gain.exponentialRampToValueAtTime(0.001, a.currentTime + when + dur);
    o.connect(gn).connect(a.destination);
    o.start(a.currentTime + when);
    o.stop(a.currentTime + when + dur + 0.02);
  } catch { /* sound is decoration, never fatal */ }
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.08); },
  pickup() { tone(520, 0.09, 'sine', 0.12); tone(780, 0.12, 'sine', 0.12, 0.07); },
  unlock() { tone(392, 0.1, 'triangle', 0.12); tone(523, 0.14, 'triangle', 0.12, 0.09); },
  talk() { tone(440, 0.07, 'sine', 0.07); },
  step() { tone(180, 0.05, 'sine', 0.04); },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'sine', 0.12, i * 0.13));
  },
};
