// Tiny WebAudio sounds, all synthesized: cast whoosh, plip, bite ding,
// reel clicks while fighting, a warm chord on the catch. No audio files.
let ctx = null;
export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensureAudio(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}
export const sfx = {
  cast() { tone(900, 0.28, 'sine', 0.05, 240); },
  plip() { tone(620, 0.16, 'sine', 0.10, 180); tone(310, 0.22, 'sine', 0.06, 120, 0.05); },
  bite() { tone(1320, 0.12, 'triangle', 0.14); tone(1760, 0.18, 'triangle', 0.12, null, 0.09); },
  right() { tone(880, 0.10, 'triangle', 0.10); tone(1174, 0.14, 'triangle', 0.10, null, 0.07); },
  wrong() { tone(196, 0.22, 'sawtooth', 0.07, 130); },
  snap() { tone(2400, 0.08, 'square', 0.08, 300); tone(160, 0.4, 'sine', 0.10, 60, 0.05); },
  caught() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.11, null, i * 0.09)); },
  coin() { tone(1568, 0.09, 'square', 0.05); tone(2093, 0.16, 'square', 0.05, null, 0.07); },
  click() { tone(740, 0.05, 'triangle', 0.06); },
};
