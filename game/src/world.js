// World state: one deterministic state object, built from a seed.
// No randomness leaks into screenshots: the same seed draws the same sky.
import { PLANETS, HAZARDS, MISSION, WORLD } from './config.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newState(seed) {
  const rng = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < 420; i++) {
    stars.push({ x: rng() * WORLD.w, y: rng() * WORLD.h, r: 0.6 + rng() * 1.8, tw: rng() * 6.28, warm: rng() < 0.22 });
  }
  const rocks = [];
  for (let i = 0; i < 46; i++) {
    rocks.push({ x: 1250 + rng() * 420, y: 850 + rng() * 180, r: 4 + rng() * 9, a: rng() * 6.28, sp: 0.2 + rng() * 0.7 });
  }
  return {
    seed, rng,
    mode: 'title', // title | play | paused | win | lose
    time: 0, missionTime: MISSION.timeLimitSec,
    ship: { x: 420, y: 600, vx: 0, vy: 0, angle: 0, fuel: MISSION.startFuel, maxFuel: 100,
      supplies: MISSION.startSupplies, credits: MISSION.startCredits, hull: MISSION.startHull,
      artifacts: 0, ore: 0, slingshot: 0, boost: false },
    planets: PLANETS.map(p => ({ ...p, known: p.id === 'jawa', visited: false, collected: false, anomaly: false })),
    hazards: HAZARDS.map(h => ({ ...h })),
    stars, rocks,
    scan: { active: false, r: 0, maxR: 260, cooldown: 0, results: [] },
    log: [],
    floats: [], particles: [], shake: 0,
    upgrades: { tank: false, scan: false, shield: false, engine: false, cargo: false },
    shopOpen: false, helpOpen: false,
    target: null, autopilot: false,
    route: [], // planet ids visited, in order — the route map
    message: '', messageT: 0,
    stats: { scans: 0, landings: 0, slingshots: 0, jumps: 0 },
    loseReason: '', winTime: 0,
    cam: { x: 420, y: 600 },
  };
}

export function homePort(state) { return { x: 420, y: 600 }; }

export function planetById(state, id) { return state.planets.find(p => p.id === id); }

export function visitedCount(state) { return state.planets.filter(p => p.visited).length; }

export function artifactPlanets(state) { return state.planets.filter(p => p.artifact); }
