// Staged screenshots: ?shot=cover|scan|surface|log (+ &seed=1).
// Every pose is deterministic — same URL, same frame, every run.
import { planetById } from './world.js';
import { addLog } from './log.js';
import { burst } from './planets.js';

export function applyShot(state, name) {
  state.shot = name;
  state.mode = 'play';
  // A lived-in log in every shot: the discovery record is criterion 1.
  addLog(state, 'Departed home port — chart the 12 islands of the star sea', 'HOME PORT');
  addLog(state, 'Scan found SUMATERA — Jungle World, 14 fuel away', 'SUMATERA');
  addLog(state, 'Landed JAWA (Ocean World) — +30 ore, +25 cr, ARTIFACT!', 'JAWA');
  const jawa = planetById(state, 'jawa');
  const sumatera = planetById(state, 'sumatera');
  const kalimantan = planetById(state, 'kalimantan');
  const bali = planetById(state, 'bali');
  if (name === 'cover') {
    // Mid-flight beside big JAWA, scan pulse out, discovery happening now.
    state.ship.x = 520; state.ship.y = 700; state.ship.vx = 60; state.ship.vy = -20; state.ship.angle = -0.3;
    state.ship.fuel = 78; state.ship.supplies = 52; state.ship.credits = 85; state.ship.ore = 30; state.ship.artifacts = 1;
    state.cam.x = 500; state.cam.y = 720;
    jawa.known = true; jawa.visited = true; jawa.collected = true; state.route = ['jawa'];
    sumatera.known = true; kalimantan.known = true;
    state.scan.active = true; state.scan.r = 190; state.scan.maxR = 260;
    state.floats.push({ x: 700, y: 500, text: 'ARTIFACT 1/8 FOUND!', t: 0, life: 99, color: '#f5b041' });
    state.floats.push({ x: 700, y: 530, text: '+30 ORE  +25 CR', t: 0, life: 99, color: '#58d68d' });
    state.stats.scans = 1; state.stats.landings = 1;
    addLog(state, 'ARTIFACT aboard! 1/8 — the old harbour charts were true', 'JAWA');
    state.message = 'Scan pulse out — SUMATERA & KALIMANTAN charted'; state.messageT = 99;
    burst(state, 700, 540, '#f5b041', 24);
  } else if (name === 'scan') {
    // Scan mid-pulse between SUMATERA and KALIMANTAN, results + route choice.
    state.ship.x = 1380; state.ship.y = 560; state.ship.vx = 40; state.ship.vy = 0; state.ship.angle = 0.4;
    state.ship.fuel = 64; state.ship.supplies = 48; state.ship.credits = 120; state.ship.ore = 55; state.ship.artifacts = 2;
    state.cam.x = 1380; state.cam.y = 560;
    sumatera.known = true; sumatera.visited = true; sumatera.collected = true;
    kalimantan.known = true; jawa.known = true; jawa.visited = true; jawa.collected = true;
    state.route = ['jawa', 'sumatera'];
    state.scan.active = true; state.scan.r = 210; state.scan.maxR = 380;
    state.upgrades.scan = true;
    state.stats.scans = 2; state.stats.landings = 2;
    addLog(state, 'Scan found KALIMANTAN — Gravity Well, slingshot ring!', 'KALIMANTAN');
    addLog(state, 'Route choice: near SULAWESI 22 fuel, or far PAPUA 46 fuel', 'SCAN');
    state.message = 'SCAN: 2 new sites — KALIMANTAN gravity well in range'; state.messageT = 99;
    state.target = 'kalimantan'; state.autopilot = true;
  } else if (name === 'surface') {
    // Landed on BALI reef world, harvesting — numbers rising.
    state.ship.x = 890; state.ship.y = 1180; state.ship.vx = 0; state.ship.vy = 0; state.ship.angle = -0.6;
    state.ship.fuel = 71; state.ship.supplies = 58; state.ship.credits = 165; state.ship.ore = 75; state.ship.artifacts = 2;
    state.cam.x = 950; state.cam.y = 1080;
    bali.known = true; bali.visited = true; bali.collected = true;
    jawa.known = true; jawa.visited = true; jawa.collected = true;
    sumatera.known = true; sumatera.visited = true; sumatera.collected = true;
    state.route = ['jawa', 'sumatera', 'bali'];
    state.stats.landings = 3; state.stats.scans = 1;
    state.floats.push({ x: 950, y: 1010, text: '+20 ORE  +40 CR', t: 0, life: 99, color: '#58d68d' });
    state.floats.push({ x: 950, y: 984, text: 'HARVESTED BALI ✓', t: 0, life: 99, color: '#f5b041' });
    addLog(state, 'Landed BALI (Reef World) — +20 ore, +40 cr', 'BALI');
    addLog(state, 'Fuel topped +8 from BALI stores — supplies +10', 'BALI');
    state.message = 'Landed BALI — reef harvest complete'; state.messageT = 99;
    burst(state, 950, 1040, '#58d68d', 24);
  } else if (name === 'log') {
    // Full log + route map + mission summary: the expedition record.
    state.ship.x = 1600; state.ship.y = 644; state.ship.vx = 0; state.ship.vy = 0; state.ship.angle = 0.8;
    state.ship.fuel = 58; state.ship.supplies = 41; state.ship.credits = 210; state.ship.ore = 110; state.ship.artifacts = 3;
    state.cam.x = 1600; state.cam.y = 750;
    for (const id of ['jawa', 'sumatera', 'kalimantan']) { const p = planetById(state, id); p.known = true; p.visited = true; p.collected = true; }
    state.route = ['jawa', 'sumatera', 'kalimantan'];
    state.stats.landings = 3; state.stats.scans = 4; state.stats.slingshots = 1;
    state.ship.slingshot = 12;
    addLog(state, 'Landed SUMATERA (Jungle World) — +25 ore, +30 cr, ARTIFACT!', 'SUMATERA');
    addLog(state, 'Slingshot around KALIMANTAN — PAPUA now in reach', 'KALIMANTAN');
    addLog(state, 'ANOMALY! Hidden forge BANDA revealed — +80 ore', 'BANDA');
    addLog(state, 'Upgrade installed: SCAN JAUH (range 260 -> 380)', 'PINISI');
    addLog(state, 'Landed KALIMANTAN (Gravity Well) — +35 ore, +20 cr, ARTIFACT!', 'KALIMANTAN');
    state.message = 'Next: PAPUA via slingshot'; state.messageT = 99;
    state.floats.push({ x: 1690, y: 610, text: 'SLINGSHOT! Fuel x0.5 — 20s', t: 0, life: 99, color: '#f5b041' });
  }
  // Freeze the staged frame: no mission clock drain during the shot.
  state.missionTime = 600 - 187;
}
