// Pinisi Antariksa — hand-in program (Node 22, standard library only).
// Copies this repo's game/ and screenshots/ beside this file into /output
// (or $MAKEFUN_OUTPUT_DIR outside the grader) and writes dossier.json with
// buildDossier from the vendored make.fun library, which is unchanged.
// Run: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function treeReport(dir) {
  const lines = [];
  const walk = (d, rel) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = rel ? rel + '/' + e.name : e.name;
      if (e.isDirectory()) walk(join(d, e.name), p);
      else lines.push(p + ' ' + statSync(join(d, e.name)).size + ' B');
    }
  };
  walk(dir, '');
  return lines;
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log('dossier.json written: ' + dossier.length + ' bytes');
  console.log('game files:');
  for (const l of treeReport(join(out, 'game'))) console.log('  game/' + l);
  console.log('screenshots:');
  for (const l of treeReport(join(out, 'screenshots'))) console.log('  screenshots/' + l);
} catch (err) {
  console.error('main.ts: no dossier.json written: ' + (err && err.message ? err.message : err));
  process.exitCode = 1;
}
