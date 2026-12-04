// Resources: fuel, supplies, credits, ore, artifacts — and the clock.
// Supplies drain over time; empty supplies burn fuel faster. Credits buy
// upgrades. The mission clock is the other half of every route decision.
import { UPGRADES, MISSION } from './config.js';
import { fmtClock } from './planets.js';

export function updateResources(state, dt) {
  if (state.mode !== 'play') return;
  state.missionTime -= dt;
  const drain = state.upgrades.cargo ? 0.5 : 1;
  state.ship.supplies = Math.max(0, state.ship.supplies - dt * drain);
  if (state.ship.supplies <= 0) state.ship.fuel = Math.max(0, state.ship.fuel - dt * 0.6);
  if (state.missionTime <= 0) { state.mode = 'lose'; state.loseReason = 'WAKTU HABIS — the star-chart window closed'; }
  if (state.ship.fuel <= 0 && state.mode === 'play') { state.mode = 'lose'; state.loseReason = 'FUEL HABIS — kapal hanyut di antara bintang'; }
}

export function buyUpgrade(state, id) {
  const up = UPGRADES.find(u => u.id === id);
  if (!up || state.upgrades[id]) return false;
  if (state.ship.credits < up.cost) { state.message = 'Need ' + up.cost + ' cr for ' + up.name; state.messageT = 2; return false; }
  state.ship.credits -= up.cost;
  state.upgrades[id] = true;
  if (id === 'tank') { state.ship.maxFuel = 140; state.ship.fuel = Math.min(140, state.ship.fuel + 40); }
  state.log.push({ t: fmtClock(state), text: 'Upgrade installed: ' + up.name + ' (' + up.desc + ')', where: 'PINISI' });
  state.floats.push({ x: state.ship.x, y: state.ship.y - 40, text: up.name + ' INSTALLED', t: 0, life: 2, color: '#58d68d' });
  return true;
}

export function hazardDamage(state, dt) {
  if (state.mode !== 'play') return;
  const s = state.ship;
  const shield = state.upgrades.shield ? 0.5 : 1;
  // Asteroid belt: drifting rocks hit the hull.
  for (const r of state.rocks) {
    const d = Math.hypot(r.x - s.x, r.y - s.y);
    if (d < r.r + 16 && !r.hit) {
      r.hit = true; setTimeout(() => { r.hit = false; }, 900);
      s.hull -= 12 * shield; state.shake = 10;
      state.floats.push({ x: s.x, y: s.y - 30, text: '-12 HULL', t: 0, life: 1.4, color: '#e74c3c' });
      state.log.push({ t: fmtClock(state), text: 'Asteroid strike! Hull ' + Math.max(0, Math.round(s.hull)), where: 'ASTEROID BELT' });
    }
  }
  // Radiation ring around SUMBAWA.
  const dRad = Math.hypot(1850 - s.x, 1150 - s.y);
  if (dRad < 150 && dRad > 55) {
    s.hull -= 8 * shield * dt;
    if (Math.random() < dt * 0.5) state.log.push({ t: fmtClock(state), text: 'Radiation wash — hull bleeding, steer clear of SUMBAWA', where: 'SUMBAWA' });
  }
  if (s.hull <= 0) { state.mode = 'lose'; state.loseReason = 'HULL HANCUR — the Pinisi broke apart'; }
}

export function restock(state) {
  // Buy 20 supplies for 10 credits at any visited planet.
  if (state.ship.credits < 10) { state.message = 'Need 10 cr to restock supplies'; state.messageT = 2; return false; }
  state.ship.credits -= 10;
  state.ship.supplies = Math.min(100, state.ship.supplies + 20);
  state.log.push({ t: fmtClock(state), text: 'Restocked +20 supplies (-10 cr)', where: 'PINISI' });
  return true;
}

export function missionClock(state) { return Math.max(0, Math.ceil(state.missionTime)); }
export { MISSION };
