// Render: the star sea, planets that read as places, and the pinisi.
// One frame must read as a place: big planet, big ship, star field, route.
import { WORLD, VIEW } from './config.js';

export function drawWorld(ctx, state) {
  const cam = state.cam;
  const ox = cam.x - VIEW.w / 2, oy = cam.y - VIEW.h / 2;
  // Deep sea-sky gradient.
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, '#060d24'); g.addColorStop(0.55, '#0a1a3a'); g.addColorStop(1, '#0d2b33');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.save();
  if (state.shake > 0) ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  // Stars.
  for (const st of state.stars) {
    const x = st.x - ox, y = st.y - oy;
    if (x < -4 || x > VIEW.w + 4 || y < -4 || y > VIEW.h + 4) continue;
    const tw = 0.55 + 0.45 * Math.sin(state.time * 1.5 + st.tw);
    ctx.globalAlpha = tw;
    ctx.fillStyle = st.warm ? '#ffd9a0' : '#cfe4ff';
    ctx.beginPath(); ctx.arc(x, y, st.r, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Route line: visited planets in order, dotted gold.
  if (state.route.length > 1) {
    ctx.strokeStyle = 'rgba(245,176,65,0.55)'; ctx.lineWidth = 2; ctx.setLineDash([6, 8]);
    ctx.beginPath();
    state.route.forEach((id, i) => {
      const p = state.planets.find(q => q.id === id);
      if (!p) return;
      if (i === 0) ctx.moveTo(p.x - ox, p.y - oy); else ctx.lineTo(p.x - ox, p.y - oy);
    });
    ctx.stroke(); ctx.setLineDash([]);
  }
  // Gravity well ring at Kalimantan.
  drawWell(ctx, state, ox, oy);
  // Radiation ring at Sumbawa.
  ctx.strokeStyle = 'rgba(231,76,60,0.5)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(1850 - ox, 1150 - oy, 150, 0, 6.29); ctx.stroke();
  ctx.fillStyle = 'rgba(231,76,60,0.10)';
  ctx.beginPath(); ctx.arc(1850 - ox, 1150 - oy, 150, 0, 6.29); ctx.fill();
  // Asteroid belt rocks.
  ctx.fillStyle = '#8d6e63';
  for (const r of state.rocks) {
    ctx.save(); ctx.translate(r.x - ox, r.y - oy); ctx.rotate(r.a);
    ctx.beginPath(); ctx.arc(0, 0, r.r, 0, 6.29); ctx.fill();
    ctx.restore();
  }
  // Planets.
  for (const p of state.planets) drawPlanet(ctx, state, p, ox, oy);
  // Scan pulse.
  if (state.scan.active) {
    const s = state.ship;
    ctx.strokeStyle = 'rgba(174,214,241,0.85)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(s.x - ox, s.y - oy, state.scan.r, 0, 6.29); ctx.stroke();
    ctx.strokeStyle = 'rgba(174,214,241,0.25)'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(s.x - ox, s.y - oy, state.scan.r, 0, 6.29); ctx.stroke();
  }
  // Autopilot target marker.
  if (state.autopilot && state.target) {
    const tp = state.planets.find(p => p.id === state.target);
    if (tp) {
      ctx.strokeStyle = '#f5b041'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.arc(tp.x - ox, tp.y - oy, tp.r + 14, 0, 6.29); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  // Ship.
  drawShip(ctx, state, ox, oy);
  // Particles.
  for (const pt of state.particles) {
    ctx.globalAlpha = Math.max(0, 1 - pt.t / pt.life);
    ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x - ox, pt.y - oy, pt.r, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Floating numbers.
  ctx.textAlign = 'center'; ctx.font = 'bold 17px sans-serif';
  for (const f of state.floats) {
    ctx.globalAlpha = Math.max(0, 1 - f.t / f.life);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x - ox, f.y - oy - f.t * 22);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawWell(ctx, state, ox, oy) {
  const x = 1600 - ox, y = 750 - oy;
  const g = ctx.createRadialGradient(x, y, 20, x, y, 170);
  g.addColorStop(0, 'rgba(142,68,173,0.35)'); g.addColorStop(1, 'rgba(142,68,173,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 170, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(187,143,206,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, 120, state.time * 0.6, state.time * 0.6 + 4.5); ctx.stroke();
}

function drawPlanet(ctx, state, p, ox, oy) {
  const x = p.x - ox, y = p.y - oy;
  if (x < -p.r - 80 || x > VIEW.w + p.r + 80 || y < -p.r - 80 || y > VIEW.h + p.r + 80) return;
  if (p.hidden) return;
  // Atmosphere glow.
  const g = ctx.createRadialGradient(x, y, p.r * 0.6, x, y, p.r * 1.35);
  g.addColorStop(0, p.color + '44'); g.addColorStop(1, p.color + '00');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, p.r * 1.35, 0, 6.29); ctx.fill();
  // Body.
  const bg = ctx.createRadialGradient(x - p.r * 0.3, y - p.r * 0.3, p.r * 0.1, x, y, p.r);
  bg.addColorStop(0, p.color); bg.addColorStop(1, p.land);
  ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.29); ctx.fill();
  // Land patches: deterministic blobs from the planet's own seed.
  ctx.fillStyle = p.land;
  const n = 5;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.28 + p.x * 0.01;
    const bx = x + Math.cos(a) * p.r * 0.45, by = y + Math.sin(a) * p.r * 0.4;
    ctx.beginPath(); ctx.ellipse(bx, by, p.r * 0.34, p.r * 0.2, a, 0, 6.29); ctx.fill();
  }
  // Ice caps / storm band for flavour.
  if (p.kind === 'Crystal Ice' || p.kind === 'Volcano World') {
    ctx.fillStyle = p.kind === 'Crystal Ice' ? 'rgba(255,255,255,0.75)' : 'rgba(231,76,60,0.55)';
    ctx.beginPath(); ctx.ellipse(x, y - p.r * 0.72, p.r * 0.55, p.r * 0.22, 0, 0, 6.29); ctx.fill();
  }
  // Ring for the hidden forge.
  if (p.anomaly) {
    ctx.strokeStyle = '#f5b041'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, y, p.r * 1.3, p.r * 0.35, -0.4, 0, 6.29); ctx.stroke();
  }
  // Outline: visited = gold, known = white, unknown = faint dotted.
  ctx.lineWidth = p.visited ? 4 : 2;
  ctx.strokeStyle = p.visited ? '#f5b041' : (p.known ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.35)');
  if (!p.known) ctx.setLineDash([3, 5]);
  ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.29); ctx.stroke(); ctx.setLineDash([]);
  // Label — always readable.
  ctx.textAlign = 'center';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillText(p.known ? p.name : '???', x + 2, y + p.r + 20);
  ctx.fillStyle = p.known ? '#ffffff' : '#9aa5b1'; ctx.fillText(p.known ? p.name : '???', x, y + p.r + 18);
  if (p.known) {
    ctx.font = '13px sans-serif'; ctx.fillStyle = '#aed6f1';
    ctx.fillText(p.kind + ' • ' + p.fuelCost + ' fuel', x, y + p.r + 38);
    if (p.artifact && !p.collected) { ctx.fillStyle = '#f5b041'; ctx.font = 'bold 13px sans-serif'; ctx.fillText('◆ ARTIFACT', x, y + p.r + 56); }
    if (p.collected) { ctx.fillStyle = '#58d68d'; ctx.font = 'bold 13px sans-serif'; ctx.fillText('✓ HARVESTED', x, y + p.r + 56); }
  }
}

// The pinisi: curved hull, two lateen sails, mast — a silhouette no other
// space game has. Drawn large (about 84 px long) so it reads in the cover.
export function drawShip(ctx, state, ox, oy) {
  const s = state.ship;
  const x = s.x - ox, y = s.y - oy;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(s.angle);
  ctx.scale(1.25, 1.25);
  // Thrust flame when burning.
  const burning = state.mode === 'play' && (state.inputAny);
  if (burning) {
    const fl = 18 + Math.random() * 14;
    ctx.fillStyle = '#ff9f43';
    ctx.beginPath(); ctx.moveTo(-30, -6); ctx.lineTo(-30 - fl, 0); ctx.lineTo(-30, 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f5b041';
    ctx.beginPath(); ctx.moveTo(-30, -3); ctx.lineTo(-30 - fl * 0.6, 0); ctx.lineTo(-30, 3); ctx.closePath(); ctx.fill();
  }
  // Hull: long curved pinisi body, deep red-brown with gold trim.
  ctx.fillStyle = '#7b241c';
  ctx.beginPath();
  ctx.moveTo(42, 0); ctx.quadraticCurveTo(20, -13, -18, -10); ctx.quadraticCurveTo(-34, -8, -38, 0);
  ctx.quadraticCurveTo(-34, 8, -18, 10); ctx.quadraticCurveTo(20, 13, 42, 0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#f5b041'; ctx.lineWidth = 2; ctx.stroke();
  // Stern castle.
  ctx.fillStyle = '#935116'; ctx.fillRect(-36, -12, 10, 24);
  // Masts + lateen sails (cream canvas, gold edge).
  ctx.strokeStyle = '#d4ac0d'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(6, -8); ctx.lineTo(6, -44); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-16, -6); ctx.lineTo(-16, -34); ctx.stroke();
  ctx.fillStyle = '#f9e79f';
  ctx.beginPath(); ctx.moveTo(6, -44); ctx.lineTo(34, -6); ctx.lineTo(6, -6); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-16, -34); ctx.lineTo(8, -4); ctx.lineTo(-16, -4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#b7950b'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(6, -44); ctx.lineTo(34, -6); ctx.lineTo(6, -6); ctx.closePath(); ctx.stroke();
  // Slingshot aura.
  if (s.slingshot > 0) {
    ctx.strokeStyle = 'rgba(245,176,65,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 52, 0, 6.29); ctx.stroke();
  }
  ctx.restore();
  // Low-fuel warning blink.
  if (s.fuel < 20 && state.mode === 'play' && Math.floor(state.time * 2) % 2 === 0) {
    ctx.textAlign = 'center'; ctx.font = 'bold 15px sans-serif'; ctx.fillStyle = '#e74c3c';
    ctx.fillText('LOW FUEL — ' + Math.round(s.fuel), x, y - 52);
  }
}
