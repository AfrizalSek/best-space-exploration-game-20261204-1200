// Effects: particles, floating numbers, screen shake — the feel layer.
// Update is pure state math; render.js draws the lists.
export function updateEffects(state, dt) {
  for (const pt of state.particles) { pt.t += dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vx *= 0.98; pt.vy *= 0.98; }
  state.particles = state.particles.filter(p => p.t < p.life);
  for (const f of state.floats) f.t += dt;
  state.floats = state.floats.filter(f => f.t < f.life);
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 22);
  if (state.messageT > 0) state.messageT -= dt;
  for (const r of state.rocks) { r.a += r.sp * dt; }
}

export function addBurst(state, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, sp = 50 + Math.random() * 150;
    if (state.particles.length > 300) break;
    state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, life: 0.6 + Math.random() * 0.5, r: 2 + Math.random() * 3, color });
  }
}
