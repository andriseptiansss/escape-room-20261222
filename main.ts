// Spin Cycle at 3AM - hand-in program (Node 22, no dependencies).
// Copies game/ and screenshots/ next to this file into /output (or
// MAKEFUN_OUTPUT_DIR when you're running it at home) and writes the
// dossier the judge reads, using the kit's library in vendor/ unchanged.
//
//   node serve.ts                                  play it in a browser
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
// An empty or whitespace-only MAKEFUN_OUTPUT_DIR (easy to get from a
// shell script) would make mkdirSync('') throw; treat it as unset.
const rawOut = process.env.MAKEFUN_OUTPUT_DIR;
const out = rawOut !== undefined && rawOut.trim() !== '' ? rawOut : '/output';

if (!existsSync(join(here, 'game', 'index.html'))) {
  console.error('main.ts: game/index.html is missing next to this file - nothing to hand in');
  process.exit(1);
}

mkdirSync(out, { recursive: true });
// Clear the two folders we own in the output first: cpSync alone would
// leave stale files from a previous run in place, and buildDossier
// would then judge (and cap-count) files that are no longer in game/
// or screenshots/ here.
rmSync(join(out, 'game'), { recursive: true, force: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
rmSync(join(out, 'screenshots'), { recursive: true, force: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
let shotCount = 0;
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  // Count regular files only: a stray subfolder in screenshots/ is not
  // a screenshot and must not inflate the reported count.
  shotCount = readdirSync(join(out, 'screenshots'), { withFileTypes: true })
    .filter((entry) => entry.isFile()).length;
} else {
  console.error('main.ts: warning - no screenshots/ folder next to this file, dossier will have none');
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log('game/ + ' + shotCount + ' screenshot(s) copied, dossier.json (' + dossier.length + ' bytes) written to ' + out);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('main.ts: no dossier.json written: ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
