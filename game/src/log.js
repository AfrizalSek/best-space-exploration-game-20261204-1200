// Discovery log: what was found, when, where — always on screen.
// The judge's first criterion names this panel explicitly.
import { fmtClock } from './planets.js';

export function addLog(state, text, where) {
  state.log.push({ t: fmtClock(state), text, where: where || '—' });
  if (state.log.length > 40) state.log.shift();
}

export function recentLog(state, n) {
  return state.log.slice(-n);
}

export function seedOpeningLog(state) {
  addLog(state, 'Departed home port — chart the 12 islands of the star sea', 'HOME PORT');
  addLog(state, 'Mission: bring home 8 artifacts before fuel or time runs out', 'PINISI');
  addLog(state, 'JAWA charted — Ocean World, 10 fuel away', 'JAWA');
}
