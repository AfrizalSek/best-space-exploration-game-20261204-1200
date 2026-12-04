// Planets: landing, collecting, and the route economics.
// Landing on a planet collects its ore + credits, and its artifact if it
// holds one. Far planets pay more — the reward for going further.
import { planetById, visitedCount } from './world.js';

export function nearestPlanet(state, maxDist) {
  const s = state.ship;
  let best = null, bestD = maxDist;
  for (const p of state.planets) {
    const d = Math.hypot(p.x - s.x, p.y - s.y) - p.r;
    if (d < bestD) { bestD = d; best = p; }
  }
  return best;
}

export function tryLand(state) {
  const s = state.ship;
  const p = nearestPlanet(state, 34);
  if (!p) { state.message = 'No planet in landing range — fly closer'; state.messageT = 2; return false; }
  if (p.collected) { state.message = p.name + ' already harvested'; state.messageT = 2; return false; }
  const speed = Math.hypot(s.vx, s.vy);
  if (speed > 130) { state.message = 'Too fast to land — slow down first'; state.messageT = 2; return false; }
  p.collected = true; p.visited = true;
  state.route.push(p.id);
  state.stats.landings++;
  s.ore += p.ore; s.credits += p.credit;
  if (p.artifact) s.artifacts++;
  // Landing refuels a little from the planet's own stores, and restocks supplies.
  s.fuel = Math.min(s.maxFuel, s.fuel + 8);
  s.supplies = Math.min(100, s.supplies + 10);
  state.floats.push({ x: p.x, y: p.y - p.r - 18, text: '+' + p.ore + ' ORE  +' + p.credit + ' CR', t: 0, life: 2, color: '#58d68d' });
  if (p.artifact) state.floats.push({ x: p.x, y: p.y - p.r - 44, text: 'ARTIFACT ' + s.artifacts + '/8 FOUND!', t: 0, life: 2.6, color: '#f5b041' });
  burst(state, p.x, p.y - p.r * 0.5, '#58d68d', 26);
  state.log.push({ t: fmtClock(state), text: 'Landed ' + p.name + ' (' + p.kind + ') — +' + p.ore + ' ore, +' + p.credit + ' cr' + (p.artifact ? ', ARTIFACT!' : ''), where: p.name });
  if (s.artifacts >= 8) {
    state.mode = 'win'; state.winTime = state.missionTime;
    state.log.push({ t: fmtClock(state), text: 'MISSION COMPLETE — 8 artifacts aboard the Pinisi', where: 'PINISI' });
  }
  return true;
}

export function burst(state, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, sp = 40 + Math.random() * 160;
    state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, life: 0.7 + Math.random() * 0.5, r: 2 + Math.random() * 3, color });
  }
}

export function fmtClock(state) {
  const used = Math.max(0, Math.round(600 - state.missionTime));
  return 'T+' + String(Math.floor(used / 60)).padStart(2, '0') + ':' + String(used % 60).padStart(2, '0');
}

export function missionSummary(state) {
  return { visited: visitedCount(state), planets: state.planets.length, artifacts: state.ship.artifacts,
    credits: state.ship.credits, ore: state.ship.ore, scans: state.stats.scans, landings: state.stats.landings,
    slingshots: state.stats.slingshots, timeLeft: Math.max(0, Math.ceil(state.missionTime)) };
}
