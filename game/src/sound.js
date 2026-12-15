// Twin Tides sounds: tiny original WebAudio chimes, no audio files.
let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx; }
function tone(freq, start, dur, type, gain) {
  const ctx = ensureAudio(); const osc = ctx.createOscillator(); const amp = ctx.createGain();
  osc.type = type; osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ctx.currentTime + start);
  amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
  osc.connect(amp); amp.connect(ctx.destination);
  osc.start(ctx.currentTime + start); osc.stop(ctx.currentTime + start + dur + 0.02); }
export function playFound(streak) {
  const base = 660 + Math.min(streak, 6) * 60;
  tone(base, 0, 0.16, "sine", 0.16); tone(base * 1.5, 0.09, 0.22, "sine", 0.14); }
export function playWrong() { tone(180, 0, 0.2, "triangle", 0.14); tone(140, 0.1, 0.24, "triangle", 0.12); }
export function playHint() { tone(990, 0, 0.14, "sine", 0.1); tone(1320, 0.12, 0.2, "sine", 0.1); }
export function playWin() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.34, "sine", 0.15)); }
export function playLose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.17, 0.32, "triangle", 0.13)); }
export function playClick() { tone(520, 0, 0.07, "sine", 0.07); }
