// Audio: synthesized WebAudio SFX + a simple music loop. No audio files.
// Everything is guarded: headless browsers without audio still play fine.
export function newAudio() {
  return { ctx: null, musicTimer: 0, muted: false, step: 0 };
}

export function ensureAudio(audio, muted) {
  if (audio.ctx || muted) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audio.ctx = new AC();
  } catch { audio.ctx = null; }
}

function tone(audio, freq, dur, type, vol, slideTo) {
  if (!audio.ctx || audio.muted) return;
  try {
    const t = audio.ctx.currentTime;
    const o = audio.ctx.createOscillator(), g = audio.ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(audio.ctx.destination);
    o.start(t); o.stop(t + dur);
  } catch { /* audio must never break the game */ }
}

export function sfx(audio, name) {
  if (!audio.ctx || audio.muted) return;
  if (name === 'scan') { tone(audio, 880, 0.5, 'sine', 0.1, 220); tone(audio, 1320, 0.3, 'sine', 0.06, 660); }
  if (name === 'land') { tone(audio, 220, 0.25, 'triangle', 0.14, 440); tone(audio, 330, 0.3, 'triangle', 0.1, 660); }
  if (name === 'artifact') { tone(audio, 523, 0.2, 'sine', 0.14); tone(audio, 659, 0.2, 'sine', 0.14); tone(audio, 784, 0.4, 'sine', 0.14); }
  if (name === 'hit') { tone(audio, 120, 0.25, 'sawtooth', 0.16, 50); }
  if (name === 'buy') { tone(audio, 660, 0.15, 'square', 0.08, 990); }
  if (name === 'win') { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(audio, f, 0.4, 'sine', 0.14), i * 140)); }
  if (name === 'sling') { tone(audio, 300, 0.7, 'sine', 0.12, 1200); }
}

// A slow pentatonic sea-shanty loop, one note every 0.55s, quiet.
const MELODY = [392, 440, 523, 587, 659, 587, 523, 440, 392, 330, 392, 440];
export function updateMusic(audio, dt, muted) {
  audio.muted = muted;
  if (!audio.ctx || muted) return;
  audio.musicTimer -= dt;
  if (audio.musicTimer <= 0) {
    audio.musicTimer = 0.55;
    const f = MELODY[audio.step % MELODY.length]; audio.step++;
    tone(audio, f, 0.5, 'triangle', 0.035);
    if (audio.step % 4 === 0) tone(audio, f / 2, 0.9, 'sine', 0.03);
  }
}
