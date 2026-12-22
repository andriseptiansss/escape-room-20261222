// Little WebAudio bleeps, made on the spot. No sound files to load.
let ctx = null;

function tone(freq, ms, type, gainValue, delay) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'square';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainValue || 0.04, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + ms / 1000);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + ms / 1000 + 0.02);
  } catch (e) { /* sound is a bonus, never break the game for it */ }
}

export function playSound(kind) {
  if (kind === 'pickup') { tone(880, 90, 'square', 0.035); tone(1320, 120, 'square', 0.03, 0.07); }
  else if (kind === 'unlock') { tone(520, 90, 'triangle', 0.06); tone(780, 160, 'triangle', 0.06, 0.09); }
  else if (kind === 'buzz') { tone(140, 260, 'sawtooth', 0.05); }
  else if (kind === 'beep') { tone(1040, 70, 'square', 0.03); }
  else if (kind === 'win') { [523, 659, 784, 1046].forEach((f, i) => tone(f, 220, 'triangle', 0.06, i * 0.13)); }
  else tone(660, 60, 'square', 0.025);
}

export function soundForMessage(text) {
  if (/OUT|swings open/.test(text)) return 'win';
  if (/BZZT|BUZZ|wrong|refuses/.test(text)) return 'buzz';
  if (/green light|clunk|chain comes|pops open|fits/.test(text)) return 'unlock';
  if (/token|brass key|screwdriver|iron key/.test(text)) return 'pickup';
  return 'click';
}
