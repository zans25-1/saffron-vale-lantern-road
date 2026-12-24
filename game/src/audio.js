// Synthesized WebAudio: plucked vale melody, footsteps, gallop, chimes, bells.
// No downloads; unlocks on first gesture; the game is fully playable muted.
let ctx = null, master = null, step = 0, nextNote = 0, voices = 0;
const SCALE = [262, 294, 330, 392, 440, 523, 587, 659];
const MELODY = [0, 2, 4, 3, 4, 5, 4, 2, 1, 2, 3, 2, 0, -1, 0, 2];

export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    nextNote = ctx.currentTime + 0.1;
  } catch { ctx = null; }
}
function tone(freq, dur, type = 'sine', gain = 0.16, slideTo = null, delay = 0) {
  if (!ctx || voices > 14) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); voices++;
  o.onended = () => { voices--; };
  o.start(t); o.stop(t + dur + 0.05);
}
function noiseBurst(dur, gain, freq) {
  if (!ctx || voices > 14) return;
  const n = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(f); f.connect(g); g.connect(master); voices++;
  src.onended = () => { voices--; };
  src.start();
}
export function tickMusic(playing) {
  if (!ctx || !playing) return;
  while (nextNote < ctx.currentTime + 0.25) {
    const idx = MELODY[step % MELODY.length];
    if (idx >= 0) {
      const delay = Math.max(0, nextNote - ctx.currentTime);
      tone(SCALE[idx], 0.55, 'triangle', 0.07, null, delay);
      if (step % 4 === 0) tone(SCALE[idx] / 2, 1.1, 'sine', 0.06, null, delay);
    }
    step++; nextNote += 0.42;
  }
}
export const sfx = {
  ui: () => tone(660 + Math.random() * 40, 0.09, 'triangle', 0.1),
  step: (run) => noiseBurst(0.05, run ? 0.05 : 0.03, 700),
  gallop: () => { noiseBurst(0.06, 0.07, 500); tone(98, 0.08, 'sine', 0.06, 70); },
  shard: () => { tone(1046, 0.18, 'sine', 0.12); tone(1568, 0.28, 'sine', 0.09, null, 0.06); },
  bell: () => { tone(587, 1.4, 'sine', 0.16); tone(1175, 1.0, 'sine', 0.07); tone(1760, 0.6, 'sine', 0.04); },
  mount: () => { tone(392, 0.14, 'triangle', 0.12); tone(523, 0.2, 'triangle', 0.12, null, 0.09); },
  deliver: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, 'triangle', 0.14, null, i * 0.11)),
  fanfare: () => [392, 523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.8, 'triangle', 0.15, null, i * 0.14)),
  splash: () => noiseBurst(0.16, 0.05, 1200),
  denied: () => tone(196, 0.14, 'square', 0.05, 165),
};
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) ctx.suspend(); else ctx.resume();
});
