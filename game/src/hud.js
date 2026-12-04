// HUD: top resource bar (always visible), discovery log panel, mission
// panel, shop, minimap, title / win / lose screens. The cover frame shows
// fuel, supplies, credits, artifacts, time, log and planets at once.
import { VIEW, UPGRADES, PLANETS } from './config.js';
import { fmtTime } from './ship.js';
import { recentLog } from './log.js';
import { scanRange } from './scan.js';
import { missionSummary } from './planets.js';

export function drawHUD(ctx, state, input) {
  const s = state.ship;
  // Top bar.
  ctx.fillStyle = 'rgba(4,12,28,0.82)'; ctx.fillRect(0, 0, VIEW.w, 46);
  ctx.fillStyle = '#f5b041'; ctx.fillRect(0, 46, VIEW.w, 3);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.font = 'bold 19px sans-serif'; ctx.fillStyle = '#f5b041';
  ctx.fillText('⛵ PINISI ANTARIKSA', 14, 30);
  ctx.font = 'bold 17px sans-serif';
  let x = 300;
  const chip = (label, val, color) => {
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(x - 6, 8, ctx.measureText(label + ' ' + val).width + 22, 30);
    ctx.fillStyle = '#aeb6bf'; ctx.fillText(label, x, 29);
    ctx.fillStyle = color; ctx.fillText(val, x + ctx.measureText(label + ' ').width, 29);
    x += ctx.measureText(label + ' ' + val).width + 34;
  };
  chip('FUEL', Math.round(s.fuel) + '/' + s.maxFuel, s.fuel < 20 ? '#e74c3c' : '#58d68d');
  chip('SUPPLY', Math.round(s.supplies), '#aed6f1');
  chip('CREDIT', s.credits + ' cr', '#f5b041');
  chip('ORE', s.ore, '#d7bde2');
  chip('ARTIFACT', s.artifacts + '/8 ◆', '#f5b041');
  chip('TIME', fmtTime(state), state.missionTime < 90 ? '#e74c3c' : '#ffffff');
  chip('HULL', Math.round(s.hull) + '%', s.hull < 30 ? '#e74c3c' : '#58d68d');
  // Fuel bar under the top bar.
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(300, 50, 260, 6);
  ctx.fillStyle = s.fuel < 20 ? '#e74c3c' : '#58d68d';
  ctx.fillRect(300, 50, 260 * (s.fuel / s.maxFuel), 6);

  if (state.mode === 'title') { drawTitle(ctx, state); return; }
  drawLogPanel(ctx, state);
  drawMissionPanel(ctx, state);
  drawMinimap(ctx, state);
  if (state.messageT > 0) {
    ctx.textAlign = 'center'; ctx.font = 'bold 18px sans-serif';
    ctx.fillStyle = 'rgba(4,12,28,0.85)';
    const w = ctx.measureText(state.message).width + 28;
    ctx.fillRect((VIEW.w - w) / 2, 62, w, 32);
    ctx.fillStyle = '#f9e79f'; ctx.fillText(state.message, VIEW.w / 2, 84);
  }
  if (state.shopOpen) drawShop(ctx, state);
  drawTouch(ctx, state, input);
  if (state.mode === 'paused') drawPaused(ctx);
  if (state.mode === 'win') drawEnd(ctx, state, true);
  if (state.mode === 'lose') drawEnd(ctx, state, false);
}

function drawLogPanel(ctx, state) {
  const logs = recentLog(state, 5);
  const w = 420, h = 24 + logs.length * 20 + 8;
  ctx.fillStyle = 'rgba(4,12,28,0.78)'; ctx.fillRect(14, 64, w, h);
  ctx.strokeStyle = 'rgba(245,176,65,0.6)'; ctx.lineWidth = 1; ctx.strokeRect(14, 64, w, h);
  ctx.textAlign = 'left'; ctx.font = 'bold 14px sans-serif'; ctx.fillStyle = '#f5b041';
  ctx.fillText('📜 LOG PENEMUAN — DISCOVERY LOG', 24, 84);
  ctx.font = '13px sans-serif';
  logs.forEach((l, i) => {
    ctx.fillStyle = '#f5b041'; ctx.fillText(l.t, 24, 106 + i * 20);
    ctx.fillStyle = '#eaf2f8';
    const txt = l.text.length > 52 ? l.text.slice(0, 52) + '…' : l.text;
    ctx.fillText(txt, 78, 106 + i * 20);
  });
}

function drawMissionPanel(ctx, state) {
  const m = missionSummary(state);
  const w = 250, h = 118;
  ctx.fillStyle = 'rgba(4,12,28,0.78)'; ctx.fillRect(VIEW.w - w - 14, 64, w, h);
  ctx.strokeStyle = 'rgba(174,214,241,0.6)'; ctx.lineWidth = 1; ctx.strokeRect(VIEW.w - w - 14, 64, w, h);
  ctx.textAlign = 'left'; ctx.font = 'bold 14px sans-serif'; ctx.fillStyle = '#aed6f1';
  ctx.fillText('🧭 MISI — 8 ARTIFACTS', VIEW.w - w - 4, 84);
  ctx.font = '14px sans-serif'; ctx.fillStyle = '#eaf2f8';
  const lines = [
    'Planets visited: ' + m.visited + ' / 12',
    'Artifacts: ' + m.artifacts + ' / 8 ◆',
    'Scans: ' + m.scans + '  Landings: ' + m.landings,
    'Slingshots: ' + m.slingshots + '  Scan: ' + scanRange(state) + 'u',
  ];
  lines.forEach((l, i) => ctx.fillText(l, VIEW.w - w - 4, 106 + i * 20));
}

function drawMinimap(ctx, state) {
  const mw = 190, mh = 118, mx = VIEW.w - mw - 14, my = 196;
  ctx.fillStyle = 'rgba(4,12,28,0.78)'; ctx.fillRect(mx, my, mw, mh);
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.strokeRect(mx, my, mw, mh);
  const sx = mw / 3200, sy = mh / 2000;
  ctx.fillStyle = '#f5b041';
  ctx.beginPath(); ctx.arc(mx + state.ship.x * sx, my + state.ship.y * sy, 3.5, 0, 6.29); ctx.fill();
  for (const p of state.planets) {
    if (p.hidden) continue;
    ctx.fillStyle = p.visited ? '#f5b041' : (p.known ? '#aed6f1' : 'rgba(255,255,255,0.35)');
    ctx.beginPath(); ctx.arc(mx + p.x * sx, my + p.y * sy, p.visited ? 4 : 2.5, 0, 6.29); ctx.fill();
  }
  ctx.textAlign = 'left'; ctx.font = 'bold 11px sans-serif'; ctx.fillStyle = '#aeb6bf';
  ctx.fillText('PETA BINTANG — STAR MAP', mx + 4, my + mh - 6);
}

function drawShop(ctx, state) {
  const w = 560, h = 300, x = (VIEW.w - w) / 2, y = (VIEW.h - h) / 2;
  ctx.fillStyle = 'rgba(4,12,28,0.94)'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#f5b041'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
  ctx.textAlign = 'left'; ctx.font = 'bold 20px sans-serif'; ctx.fillStyle = '#f5b041';
  ctx.fillText('⚓ GALANGAN KAPAL — SHIP UPGRADES  (U tutup)', x + 20, y + 34);
  ctx.font = '15px sans-serif'; ctx.fillStyle = '#eaf2f8';
  ctx.fillText('Credits: ' + state.ship.credits + ' cr — press 1-5 to buy', x + 20, y + 58);
  UPGRADES.forEach((u, i) => {
    const owned = state.upgrades[u.id];
    const yy = y + 84 + i * 40;
    ctx.fillStyle = owned ? 'rgba(88,214,141,0.25)' : 'rgba(255,255,255,0.07)';
    ctx.fillRect(x + 20, yy, w - 40, 32);
    ctx.fillStyle = owned ? '#58d68d' : '#eaf2f8';
    ctx.fillText((i + 1) + '. ' + u.name + ' — ' + u.desc, x + 30, yy + 21);
    ctx.fillStyle = owned ? '#58d68d' : '#f5b041';
    ctx.textAlign = 'right'; ctx.fillText(owned ? '✓ INSTALLED' : u.cost + ' cr', x + w - 30, yy + 21);
    ctx.textAlign = 'left';
  });
}

function drawTouch(ctx, state, input) {
  if (state.mode !== 'play') return;
  // Virtual joystick, bottom-left.
  const jx = 110, jy = 610;
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(jx, jy, 62, 0, 6.29); ctx.stroke();
  const kx = jx + (input.joy.active ? input.joy.x * 40 : 0), ky = jy + (input.joy.active ? input.joy.y * 40 : 0);
  ctx.fillStyle = 'rgba(245,176,65,0.75)';
  ctx.beginPath(); ctx.arc(kx, ky, 26, 0, 6.29); ctx.fill();
  // Big buttons, bottom-right.
  const btns = [
    { label: 'SCAN [F]', x: 1010, ready: state.scan.cooldown <= 0 },
    { label: 'LAND [E]', x: 1130, ready: true },
    { label: 'BOOST', x: 1010, y2: true, ready: true },
    { label: 'SHOP [U]', x: 1130, y2: true, ready: true },
  ];
  ctx.textAlign = 'center'; ctx.font = 'bold 15px sans-serif';
  for (const b of btns) {
    const by = b.y2 ? 668 : 600;
    ctx.fillStyle = b.ready ? 'rgba(245,176,65,0.85)' : 'rgba(120,120,120,0.6)';
    ctx.beginPath(); ctx.roundRect(b.x - 52, by - 24, 104, 48, 10); ctx.fill();
    ctx.fillStyle = '#1a1a2e'; ctx.fillText(b.label, b.x, by + 5);
  }
  ctx.textAlign = 'left'; ctx.font = '13px sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('Joystick = thrust • Tap planet = autopilot • P pause • M mute', 14, VIEW.h - 12);
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(4,12,28,0.72)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center';
  ctx.font = 'bold 64px sans-serif'; ctx.fillStyle = '#f5b041';
  ctx.fillText('⛵ PINISI ANTARIKSA', VIEW.w / 2, 210);
  ctx.font = 'bold 24px sans-serif'; ctx.fillStyle = '#aed6f1';
  ctx.fillText('PETA BINTANG NUSANTARA', VIEW.w / 2, 252);
  ctx.font = '19px sans-serif'; ctx.fillStyle = '#eaf2f8';
  ctx.fillText('12 planets • 8 artifacts • 5 upgrades • 3 hazards • 1 slingshot secret', VIEW.w / 2, 300);
  ctx.fillText('Fuel + time decide every route. Scan to reveal. Land to harvest.', VIEW.w / 2, 332);
  ctx.fillText('Far planets pay more — but only a slingshot around KALIMANTAN reaches PAPUA.', VIEW.w / 2, 364);
  ctx.font = 'bold 22px sans-serif'; ctx.fillStyle = '#f5b041';
  ctx.fillText('ENTER / TAP — BERLAYAR  •  WASD thrust • F scan • E land • U shop • P pause', VIEW.w / 2, 430);
  ctx.font = '16px sans-serif'; ctx.fillStyle = '#aeb6bf';
  ctx.fillText('Touch: left joystick to thrust, tap a planet to sail there, big SCAN / LAND buttons.', VIEW.w / 2, 466);
  ctx.fillText('Mission: bring home 8 artifacts in 10:00 before fuel runs out.', VIEW.w / 2, 494);
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(4,12,28,0.7)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center'; ctx.font = 'bold 44px sans-serif'; ctx.fillStyle = '#f5b041';
  ctx.fillText('⏸ PAUSED', VIEW.w / 2, 340);
  ctx.font = '20px sans-serif'; ctx.fillStyle = '#eaf2f8';
  ctx.fillText('Tap / press P to continue sailing', VIEW.w / 2, 384);
}

function drawEnd(ctx, state, won) {
  const m = missionSummary(state);
  ctx.fillStyle = 'rgba(4,12,28,0.8)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center';
  ctx.font = 'bold 52px sans-serif'; ctx.fillStyle = won ? '#58d68d' : '#e74c3c';
  ctx.fillText(won ? '🏆 MISI SELESAI!' : '💥 MISI GAGAL', VIEW.w / 2, 240);
  ctx.font = '22px sans-serif'; ctx.fillStyle = '#eaf2f8';
  if (!won) ctx.fillText(state.loseReason, VIEW.w / 2, 284);
  ctx.fillText('Planets ' + m.visited + '/12  •  Artifacts ' + m.artifacts + '/8  •  Ore ' + m.ore + '  •  Credits ' + m.credits + ' cr', VIEW.w / 2, 330);
  ctx.fillText('Scans ' + m.scans + '  •  Landings ' + m.landings + '  •  Slingshots ' + m.slingshots, VIEW.w / 2, 364);
  ctx.font = 'bold 22px sans-serif'; ctx.fillStyle = '#f5b041';
  ctx.fillText('Press R / tap — BERLAYAR LAGI (instant restart)', VIEW.w / 2, 430);
}
