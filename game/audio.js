// Tiny WebAudio synth for Second Look: no audio files, everything is oscillators.
// The context is created lazily on the first user gesture, as browsers require.
// Every voice runs through one master gain so muting fades instead of
// clicking, and overlapping finds never stack into a harsh peak.

let ctx = null;
let master = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -18;
    limiter.ratio.value = 8;
    master.connect(limiter).connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sound = {
  get muted() { return muted; },
  toggle() {
    muted = !muted;
    if (ctx && master) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.linearRampToValueAtTime(muted ? 0 : 0.9, ctx.currentTime + 0.08);
    }
    if (!muted) this.click();
    return muted;
  },
  unlock() { ensure(); },
  click() { tone(660, 0, 0.07, 'triangle', 0.08); },
  // Rising arpeggio that climbs a step with the current streak, with a
  // soft sparkle overtone on top so a find feels like a glint of light.
  find(streak = 0) {
    const base = 523.25 * Math.pow(2, Math.min(streak, 8) / 12);
    tone(base, 0, 0.16, 'sine', 0.18);
    tone(base * 1.25, 0.07, 0.16, 'sine', 0.18);
    tone(base * 1.5, 0.14, 0.24, 'sine', 0.2);
    tone(base * 3, 0.14, 0.18, 'sine', 0.05);
  },
  // The last difference is in sight: a held, expectant two-note call.
  oneLeft() {
    tone(783.99, 0, 0.18, 'triangle', 0.13);
    tone(1046.5, 0.12, 0.3, 'triangle', 0.13);
  },
  wrong() {
    tone(160, 0, 0.22, 'sawtooth', 0.07);
    tone(118, 0.02, 0.26, 'sawtooth', 0.06);
  },
  hint() {
    tone(880, 0, 0.14, 'triangle', 0.12);
    tone(1174.66, 0.1, 0.2, 'triangle', 0.12);
  },
  // Scene-complete arpeggio: a three-star clear earns the full climb
  // plus a high shimmer; fewer stars, a shorter, humbler phrase.
  win(stars = 3) {
    const phrase = stars >= 3
      ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568]
      : stars === 2
        ? [523.25, 659.25, 783.99, 1046.5]
        : [523.25, 659.25, 783.99];
    phrase.forEach((f, i) => tone(f, i * 0.13, 0.36, 'triangle', 0.17));
    if (stars >= 3) tone(2093, phrase.length * 0.13, 0.5, 'sine', 0.07);
    tone(261.63, 0, 0.7, 'sine', 0.08); // warm root underneath
  },
  lose() {
    [392, 349.23, 311.13, 261.63].forEach((f, i) => tone(f, i * 0.16, 0.3, 'triangle', 0.13));
  },
  // Final-seconds clock: soft at ten seconds out, tighter and higher
  // inside the last five so the pressure is audible, never shrill.
  tick(urgent = false) {
    tone(urgent ? 1318.5 : 1046.5, 0, urgent ? 0.045 : 0.05, 'square', urgent ? 0.045 : 0.03);
    if (urgent) tone(659.25, 0, 0.04, 'sine', 0.04);
  },
};
