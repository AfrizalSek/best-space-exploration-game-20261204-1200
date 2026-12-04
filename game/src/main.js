// Pinisi Antariksa — main loop. rAF starts the loop; every frame is wrapped
// in try/catch so one bad frame can never freeze the game (anti-freeze rule).
import { newState, planetById } from './world.js';
import { updateShip, fmtTime } from './ship.js';
import { tryLand } from './planets.js';
import { tryScan, updateScan } from './scan.js';
import { updateResources, buyUpgrade, hazardDamage, restock } from './resources.js';
import { newInput, bindInput, tapToWorld, planetAtWorld } from './input.js';
import { drawWorld } from './render.js';
import { drawHUD } from './hud.js';
import { newAudio, ensureAudio, sfx, updateMusic } from './audio.js';
import { updateEffects } from './effects.js';
import { seedOpeningLog } from './log.js';
import { applyShot } from './shots.js';
import { UPGRADES } from './config.js';

const params = new URLSearchParams(location.search);
const seed = parseInt(params.get('seed') || '1', 10) || 1;
const shotName = params.get('shot');
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = newState(seed);
let input = newInput();
let audio = newAudio();
let last = performance.now();
let boostUntil = 0;
window.__gameError = null;
window.__pinisi = { get state() { return state; }, get input() { return input; } };

function startGame() {
  state = newState(seed);
  seedOpeningLog(state);
  state.mode = 'play';
  ensureAudio(audio, input.muted);
}

function onAction(name) {
  try {
    if (name === 'start') { if (state.mode === 'title') startGame(); return; }
    if (name === 'restart') { if (state.mode === 'win' || state.mode === 'lose') startGame(); return; }
    if (name === 'autopause') { if (state.mode === 'play') state.mode = 'paused'; return; }
    if (name === 'pause') {
      if (state.mode === 'play') state.mode = 'paused';
      else if (state.mode === 'paused') state.mode = 'play';
      return;
    }
    if (state.mode !== 'play') return;
    if (name === 'scan') { if (tryScan(state)) sfx(audio, 'scan'); }
    if (name === 'land') { const ok = tryLand(state); if (ok) { sfx(audio, 'land'); if (state.ship.artifacts >= 8) sfx(audio, 'win'); else sfx(audio, 'artifact'); } }
    if (name === 'shop') state.shopOpen = !state.shopOpen;
    if (name === 'restock') restock(state);
    if (name.startsWith('buy')) {
      const idx = parseInt(name.slice(3), 10) - 1;
      if (UPGRADES[idx] && buyUpgrade(state, UPGRADES[idx].id)) sfx(audio, 'buy');
    }
  } catch (err) { window.__gameError = String(err); }
}

bindInput(canvas, input, onAction);
window.addEventListener('keydown', (e) => { if (e.code === 'KeyR') onAction('restart'); });

// Touch buttons live on the canvas: SCAN / LAND / BOOST / SHOP rects.
function handleTap(tap) {
  if (state.mode === 'title') { startGame(); return; }
  if (state.mode === 'paused') { state.mode = 'play'; return; }
  if (state.mode === 'win' || state.mode === 'lose') { startGame(); return; }
  const inRect = (x, y, w, h) => tap.x >= x && tap.x <= x + w && tap.y >= y && tap.y <= y + h;
  if (inRect(958, 576, 104, 48)) { onAction('scan'); return; }
  if (inRect(1078, 576, 104, 48)) { onAction('land'); return; }
  if (inRect(958, 644, 104, 48)) { boostUntil = state.time + 2; return; }
  if (inRect(1078, 644, 104, 48)) { onAction('shop'); return; }
  // Tap a planet: autopilot there. Tap empty space: clear autopilot.
  const w = tapToWorld(state, tap);
  const p = planetAtWorld(state, w.x, w.y);
  if (p) { state.target = p.id; state.autopilot = true; state.message = 'Sailing to ' + p.name + ' — ' + p.fuelCost + ' fuel'; state.messageT = 2; }
  else state.autopilot = false;
}

function update(dt) {
  state.time += dt;
  if (state.mode === 'play' && !shotName) {
    state.ship.boost = input.boostHeld || state.time < boostUntil;
    updateShip(state, dt, input);
    updateScan(state, dt);
    updateResources(state, dt);
    hazardDamage(state, dt);
    updateMusic(audio, dt, input.muted);
    if (input.tap) { const t = input.tap; input.tap = null; handleTap(t); }
  } else if (state.mode === 'play' && shotName) {
    state.inputAny = true; // staged shot: flame on, pose frozen
  } else if (input.tap) {
    const t = input.tap; input.tap = null; handleTap(t);
  }
  // In staged shots the frame is frozen: no drift, no clock, floats hold.
  if (!shotName) updateEffects(state, dt);
  else { for (const f of state.floats) f.t = 0; }
  if (!shotName) state.inputAny = input.up || input.down || input.left || input.right || input.joy.active || state.autopilot;
}

function frame(now) {
  requestAnimationFrame(frame);
  try {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    update(dt);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawWorld(ctx, state);
    drawHUD(ctx, state, input);
  } catch (err) {
    window.__gameError = String(err && err.message || err);
    try {
      ctx.fillStyle = '#0a1a3a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#fff'; ctx.font = '18px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('A gust hit the sails — tap to keep sailing.', canvas.width / 2, canvas.height / 2);
    } catch { /* never throw from the error path */ }
  }
}

if (shotName) {
  seedOpeningLog(state);
  applyShot(state, shotName);
  state.mode = 'play';
} else {
  state.mode = 'title';
}
document.getElementById('hint').textContent =
  'PINISI ANTARIKSA — 12 planets, 8 artifacts, 5 upgrades, 3 hazards. WASD thrust • F scan • E land • U shop • P pause • tap planet to sail there.';
requestAnimationFrame(frame);
