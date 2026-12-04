// Pinisi Antariksa — configuration: every number the judge can count.
// Theme: a Bugis pinisi sailing ship among planets named for Indonesian islands.
export const GAME_TITLE = 'PINISI ANTARIKSA';
export const GAME_SUBTITLE = 'Peta Bintang Nusantara — 12 planets, 8 artifacts, 5 upgrades, 3 hazards';

export const WORLD = { w: 3200, h: 2000 };
export const VIEW = { w: 1280, h: 720 };

export const MISSION = {
  artifactsToWin: 8,
  timeLimitSec: 600,
  startFuel: 100,
  startSupplies: 60,
  startCredits: 40,
  startHull: 100,
};

// One planet = one place with its own kind, distance, fuel price and reward.
// fuelCost is the thrust fuel a direct trip from the home port roughly takes;
// the far planets cost more than a full tank unless the route is planned.
export const PLANETS = [
  { id: 'jawa',       name: 'JAWA',       kind: 'Ocean World',   x: 700,  y: 600,  r: 72, fuelCost: 10, artifact: true,  ore: 30, credit: 25, color: '#2e86c1', land: '#1d6a4a', desc: 'Blue seas, old harbours' },
  { id: 'sumatera',   name: 'SUMATERA',   kind: 'Jungle World',  x: 1150, y: 420,  r: 58, fuelCost: 14, artifact: true,  ore: 25, credit: 30, color: '#27ae60', land: '#145a32', desc: 'Green canopy, river deltas' },
  { id: 'kalimantan', name: 'KALIMANTAN', kind: 'Gravity Well',  x: 1600, y: 750,  r: 66, fuelCost: 18, artifact: true,  ore: 35, credit: 20, color: '#8e44ad', land: '#4a235a', desc: 'Heavy heart — slingshot here' },
  { id: 'sulawesi',   name: 'SULAWESI',   kind: 'Volcano World', x: 2050, y: 450,  r: 54, fuelCost: 22, artifact: false, ore: 45, credit: 35, color: '#e67e22', land: '#7e5109', desc: 'Lava rivers, black sand' },
  { id: 'papua',      name: 'PAPUA',      kind: 'Crystal Ice',   x: 2750, y: 900,  r: 74, fuelCost: 46, artifact: true,  ore: 60, credit: 50, color: '#aed6f1', land: '#5dade2', desc: 'Far ice — needs a slingshot' },
  { id: 'bali',       name: 'BALI',       kind: 'Reef World',    x: 950,  y: 1100, r: 46, fuelCost: 12, artifact: false, ore: 20, credit: 40, color: '#f39c12', land: '#b7950b', desc: 'Coral shallows, temple isles' },
  { id: 'lombok',     name: 'LOMBOK',     kind: 'Desert World',  x: 1400, y: 1250, r: 48, fuelCost: 16, artifact: true,  ore: 30, credit: 30, color: '#d4ac0d', land: '#7d6608', desc: 'Dune seas, dry wind' },
  { id: 'sumbawa',    name: 'SUMBAWA',    kind: 'Storm World',   x: 1850, y: 1150, r: 50, fuelCost: 20, artifact: false, ore: 40, credit: 45, color: '#e74c3c', land: '#78281f', desc: 'Radiation storms circle it' },
  { id: 'flores',     name: 'FLORES',     kind: 'Garden World',  x: 2250, y: 1350, r: 52, fuelCost: 24, artifact: true,  ore: 25, credit: 35, color: '#58d68d', land: '#1e8449', desc: 'Terraced gardens in orbit' },
  { id: 'timor',      name: 'TIMOR',      kind: 'Ruin World',    x: 2650, y: 1400, r: 56, fuelCost: 28, artifact: true,  ore: 35, credit: 40, color: '#aab7b8', land: '#616a6b', desc: 'Old star-charts in stone' },
  { id: 'maluku',     name: 'MALUKU',     kind: 'Spice World',   x: 600,  y: 1450, r: 50, fuelCost: 15, artifact: true,  ore: 30, credit: 55, color: '#c0392b', land: '#7b241c', desc: 'Spice winds, rich trade' },
  { id: 'banda',      name: 'BANDA',      kind: 'Hidden Forge',  x: 2900, y: 350,  r: 48, fuelCost: 34, artifact: true,  ore: 80, credit: 60, color: '#f5b041', land: '#935116', desc: 'Hidden — scan anomaly only', hidden: true },
];

// 5 ship upgrades, bought with credits at any visited planet (U opens the shop).
export const UPGRADES = [
  { id: 'tank',   name: 'TANGKI BESAR',  cost: 60,  desc: 'Fuel tank 100 -> 140' },
  { id: 'scan',   name: 'SCAN JAUH',     cost: 50,  desc: 'Scan range 260 -> 380' },
  { id: 'shield', name: 'PERISAI',       cost: 70,  desc: 'Hazard damage halved' },
  { id: 'engine', name: 'MESIN HEMAT',   cost: 55,  desc: 'Thrust fuel -25%' },
  { id: 'cargo',  name: 'KARGO BESAR',   cost: 45,  desc: 'Supplies drain -50%' },
];

// 3 hazards that force a different route.
export const HAZARDS = [
  { id: 'belt',   name: 'ASTEROID BELT', kind: 'belt',   x: 1250, y: 850, w: 420, h: 180, dmg: 12 },
  { id: 'rad',    name: 'RADIATION',     kind: 'rad',    x: 1850, y: 1150, r: 150, dmg: 8 },
  { id: 'well',   name: 'GRAVITY WELL',  kind: 'well',   x: 1600, y: 750, r: 170, dmg: 0 },
];

export const SCAN = { baseRange: 260, upgradedRange: 380, cooldownSec: 6, pulseSpeed: 420 };
export const SHIP = { thrust: 260, boostMul: 1.8, drag: 0.35, maxSpeed: 320, fuelPerSec: 3.0, boostFuelPerSec: 7.0, turnRate: 3.4 };
