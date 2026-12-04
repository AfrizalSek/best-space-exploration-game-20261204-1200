// Ship physics: thrust, drift, boost, gravity-well slingshot, fuel burn.
// Fuel is the route decision: every second of thrust spends it, boost spends
// almost three times as much, and running dry ends the mission.
import { SHIP, WORLD } from './config.js';
import { planetById } from './world.js';

export function thrustFuelRate(state) {
  let rate = SHIP.fuelPerSec;
  if (state.ship.boost) rate = SHIP.boostFuelPerSec;
  if (state.upgrades.engine) rate *= 0.75;
  if (state.ship.slingshot > 0) rate *= 0.5; // slingshot tailwind: half price
  return rate;
}

export function updateShip(state, dt, input) {
  const s = state.ship;
  if (state.mode !== 'play') return;
  // Gravity well at Kalimantan: pull in, and a fast pass through the ring
  // is a slingshot — the only cheap way to reach far PAPUA.
  const well = planetById(state, 'kalimantan');
  if (well) {
    const dx = well.x - s.x, dy = well.y - s.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d < 260) {
      const pull = (1 - d / 260) * 90;
      s.vx += (dx / d) * pull * dt; s.vy += (dy / d) * pull * dt;
      const speed = Math.hypot(s.vx, s.vy);
      if (d < 175 && d > 90 && speed > 170 && state.ship.slingshot <= 0) {
        state.ship.slingshot = 20;
        state.stats.slingshots++;
        state.floats.push({ x: s.x, y: s.y - 30, text: 'SLINGSHOT! Fuel x0.5 — 20s', t: 0, life: 2.2, color: '#f5b041' });
        state.log.push({ t: fmtTime(state), text: 'Slingshot around KALIMANTAN — PAPUA now in reach', where: 'KALIMANTAN' });
      }
    }
  }
  if (state.ship.slingshot > 0) state.ship.slingshot -= dt;

  // Thrust from keys, joystick, or autopilot toward the tapped planet.
  let tx = 0, ty = 0;
  if (input.left) tx -= 1; if (input.right) tx += 1;
  if (input.up) ty -= 1; if (input.down) ty += 1;
  if (input.joy.active) { tx = input.joy.x; ty = input.joy.y; }
  if (state.autopilot && state.target) {
    const tp = planetById(state, state.target);
    if (tp) {
      const dx = tp.x - s.x, dy = tp.y - s.y, d = Math.hypot(dx, dy) || 1;
      if (d < tp.r + 26) { state.autopilot = false; }
      else { tx = dx / d; ty = dy / d; }
    }
  }
  const mag = Math.hypot(tx, ty);
  if (mag > 0.01 && s.fuel > 0) {
    const power = SHIP.thrust * (state.ship.boost ? SHIP.boostMul : 1);
    s.vx += (tx / Math.max(mag, 1)) * power * dt;
    s.vy += (ty / Math.max(mag, 1)) * power * dt;
    s.angle = Math.atan2(ty, tx);
    s.fuel = Math.max(0, s.fuel - thrustFuelRate(state) * dt);
    spawnExhaust(state, dt);
    if (s.fuel <= 0) { state.mode = 'lose'; state.loseReason = 'FUEL HABIS — kapal hanyut di antara bintang'; }
  }
  // Drift: velocity decays slowly, never snaps to zero.
  const drag = Math.exp(-SHIP.drag * dt);
  s.vx *= drag; s.vy *= drag;
  const sp = Math.hypot(s.vx, s.vy);
  if (sp > SHIP.maxSpeed) { s.vx *= SHIP.maxSpeed / sp; s.vy *= SHIP.maxSpeed / sp; }
  s.x += s.vx * dt; s.y += s.vy * dt;
  s.x = Math.max(30, Math.min(WORLD.w - 30, s.x));
  s.y = Math.max(30, Math.min(WORLD.h - 30, s.y));
  // Camera follows with a soft lag.
  state.cam.x += (s.x - state.cam.x) * Math.min(1, dt * 3);
  state.cam.y += (s.y - state.cam.y) * Math.min(1, dt * 3);
}

function spawnExhaust(state, dt) {
  const s = state.ship;
  const bx = s.x - Math.cos(s.angle) * 26, by = s.y - Math.sin(s.angle) * 26;
  if (state.particles.length < 240) {
    state.particles.push({ x: bx, y: by, vx: -Math.cos(s.angle) * 60 + (Math.random() - 0.5) * 30,
      vy: -Math.sin(s.angle) * 60 + (Math.random() - 0.5) * 30, t: 0, life: 0.5, r: 2 + Math.random() * 3,
      color: state.ship.boost ? '#ff9f43' : '#f5b041' });
  }
}

export function fmtTime(state) {
  const left = Math.max(0, Math.ceil(state.missionTime));
  return String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
}
