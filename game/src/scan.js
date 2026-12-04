// Scan: a pulse that answers. Planets inside the ring are revealed with
// kind + reward; a scan that catches an anomaly unlocks the hidden forge
// BANDA and opens a new route. What a scan finds changes the next move.
import { SCAN } from './config.js';
import { planetById } from './world.js';
import { fmtClock } from './planets.js';

export function scanRange(state) { return state.upgrades.scan ? SCAN.upgradedRange : SCAN.baseRange; }

export function tryScan(state) {
  const sc = state.scan;
  if (sc.cooldown > 0) { state.message = 'Scan recharging ' + sc.cooldown.toFixed(0) + 's'; state.messageT = 1.5; return false; }
  if (state.mode !== 'play') return false;
  sc.active = true; sc.r = 10; sc.maxR = scanRange(state);
  sc.cooldown = SCAN.cooldownSec;
  state.stats.scans++;
  return true;
}

export function updateScan(state, dt) {
  const sc = state.scan;
  if (sc.cooldown > 0) sc.cooldown -= dt;
  if (!sc.active) return;
  sc.r += SCAN.pulseSpeed * dt;
  // Reveal as the ring passes each planet.
  for (const p of state.planets) {
    if (p.known || p.hidden) continue;
    const d = Math.hypot(p.x - state.ship.x, p.y - state.ship.y);
    if (d <= sc.r) {
      p.known = true;
      sc.results.push(p.id);
      state.log.push({ t: fmtClock(state), text: 'Scan found ' + p.name + ' — ' + p.kind + ', ' + p.fuelCost + ' fuel away, +' + p.credit + ' cr', where: p.name });
      state.floats.push({ x: p.x, y: p.y - p.r - 14, text: p.name + ' • ' + p.kind, t: 0, life: 2, color: '#aed6f1' });
    }
  }
  if (sc.r >= sc.maxR) {
    sc.active = false;
    // Anomaly: a strong scan near TIMOR's ruins pings the hidden forge.
    const timor = planetById(state, 'timor');
    const banda = planetById(state, 'banda');
    const dTimor = timor ? Math.hypot(timor.x - state.ship.x, timor.y - state.ship.y) : 9999;
    if (banda && banda.hidden && (dTimor < sc.maxR + 200 || state.stats.scans >= 3)) {
      banda.hidden = false; banda.known = true; banda.anomaly = true;
      state.log.push({ t: fmtClock(state), text: 'ANOMALY! Hidden forge BANDA revealed — +80 ore, +60 cr, ARTIFACT', where: 'BANDA' });
      state.floats.push({ x: state.ship.x, y: state.ship.y - 40, text: 'ANOMALY — BANDA REVEALED!', t: 0, life: 2.6, color: '#f5b041' });
      state.message = 'New route opened: BANDA, the Hidden Forge'; state.messageT = 3;
    } else if (sc.results.length === 0) {
      state.message = 'Scan clear — nothing new in range'; state.messageT = 2;
    } else {
      state.message = sc.results.length + ' new site' + (sc.results.length > 1 ? 's' : '') + ' charted — pick your route';
      state.messageT = 2.5;
    }
    sc.results = [];
  }
}
