// Input: keyboard + mouse + touch, one object the ship reads.
// Touch: big virtual joystick (left) for thrust, big buttons (right) for
// SCAN / LAND / BOOST. Tap a planet to autopilot toward it. P pauses,
// blur/hidden auto-pauses, tap resumes. No input ever freezes the loop.
import { planetById } from './world.js';

export function newInput() {
  return {
    up: false, down: false, left: false, right: false,
    joy: { active: false, id: -1, x: 0, y: 0, ox: 0, oy: 0 },
    tap: null, // {x,y} canvas coords, consumed by main
    scanPressed: false, landPressed: false, boostHeld: false,
    paused: false, muted: false,
  };
}

export function bindInput(canvas, input, onAction) {
  const keymap = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
  window.addEventListener('keydown', (e) => {
    if (keymap[e.code] !== undefined) { input[keymap[e.code]] = true; e.preventDefault(); }
    if (e.code === 'Space') { input.boostHeld = true; e.preventDefault(); }
    if (e.code === 'KeyF') onAction('scan');
    if (e.code === 'KeyE') onAction('land');
    if (e.code === 'KeyU') onAction('shop');
    if (e.code === 'KeyR') onAction('restock');
    if (e.code === 'KeyP' || e.code === 'Escape') onAction('pause');
    if (e.code === 'KeyM') { input.muted = !input.muted; }
    if (e.code === 'Enter') onAction('start');
    if (e.code >= 'Digit1' && e.code <= 'Digit5') onAction('buy' + e.code.slice(5));
  });
  window.addEventListener('keyup', (e) => {
    if (keymap[e.code] !== undefined) input[keymap[e.code]] = false;
    if (e.code === 'Space') input.boostHeld = false;
  });
  canvas.addEventListener('mousedown', (e) => { input.tap = canvasPos(canvas, e.clientX, e.clientY); });
  canvas.addEventListener('touchstart', (e) => { e.preventDefault(); for (const t of e.changedTouches) touchDown(canvas, input, t); }, { passive: false });
  canvas.addEventListener('touchmove', (e) => { e.preventDefault(); for (const t of e.changedTouches) touchMove(canvas, input, t); }, { passive: false });
  canvas.addEventListener('touchend', (e) => { e.preventDefault(); for (const t of e.changedTouches) touchUp(input, t); }, { passive: false });
  canvas.addEventListener('touchcancel', (e) => { for (const t of e.changedTouches) touchUp(input, t); });
  // Auto-pause when the tab hides or the window blurs — phone playtest rule.
  document.addEventListener('visibilitychange', () => { if (document.hidden) onAction('autopause'); });
  window.addEventListener('blur', () => onAction('autopause'));
}

function canvasPos(canvas, cx, cy) {
  const r = canvas.getBoundingClientRect();
  return { x: (cx - r.left) * (canvas.width / r.width), y: (cy - r.top) * (canvas.height / r.height) };
}

function touchDown(canvas, input, t) {
  const p = canvasPos(canvas, t.clientX, t.clientY);
  if (p.x < 340 && p.y > 480) { input.joy.active = true; input.joy.id = t.identifier; input.joy.ox = p.x; input.joy.oy = p.y; input.joy.x = 0; input.joy.y = 0; }
  else input.tap = p;
}

function touchMove(canvas, input, t) {
  if (!input.joy.active || t.identifier !== input.joy.id) return;
  const p = canvasPos(canvas, t.clientX, t.clientY);
  const dx = p.x - input.joy.ox, dy = p.y - input.joy.oy;
  const d = Math.hypot(dx, dy) || 1, m = Math.min(d, 70) / 70;
  input.joy.x = (dx / d) * m; input.joy.y = (dy / d) * m;
}

function touchUp(input, t) {
  if (input.joy.active && t.identifier === input.joy.id) { input.joy.active = false; input.joy.x = 0; input.joy.y = 0; }
}

// Convert a canvas tap into a world point (camera-aware) for autopilot.
export function tapToWorld(state, tap) {
  const cam = state.cam;
  return { x: cam.x - 640 + tap.x, y: cam.y - 360 + tap.y };
}

export function planetAtWorld(state, wx, wy) {
  for (const p of state.planets) {
    if (p.hidden) continue;
    if (Math.hypot(p.x - wx, p.y - wy) < p.r + 14) return p;
  }
  return null;
}
