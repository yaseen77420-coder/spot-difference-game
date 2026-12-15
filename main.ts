// Second Look: Twin Postcards — make.fun entry program (Node 22, standard
// library only). The game is the static site in game/ (open game/index.html in
// a desktop browser; it plays fully offline). This program hands the entry
// in: it copies game/ and screenshots/ from beside this file to /output and
// writes /output/dossier.json with the vendored make.fun library.
//
// Local run:  MAKEFUN_OUTPUT_DIR=/tmp/spot-out node main.ts
// Play it:    node serve.ts   then open the printed local address.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps mirror the scorer's gate: dossier text budget, at most 4 screenshots
// of 256 KiB each, and the game/ tree limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Pre-flight: fail with a plain-English reason before copying anything,
// instead of letting the dossier builder discover a missing tree.
const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');
if (!existsSync(join(gameDir, 'index.html'))) {
  console.error(`Second Look: game/index.html not found beside main.ts (looked in ${gameDir})`);
  process.exit(1);
}
const shotFiles = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((f) => /\.(jpe?g|png)$/i.test(f)).sort()
  : [];
if (shotFiles.length === 0) {
  console.error('Second Look: no screenshots found — take the 3-4 staged shots first');
  process.exit(1);
}
if (shotFiles.length > caps.screenshots.max) {
  console.error(`Second Look: ${shotFiles.length} screenshots, but at most ${caps.screenshots.max} are allowed`);
  process.exit(1);
}
for (const f of shotFiles) {
  const bytes = statSync(join(shotsDir, f)).size;
  if (bytes > caps.screenshots.max_bytes) {
    console.error(`Second Look: screenshots/${f} is ${bytes} bytes, over the ${caps.screenshots.max_bytes}-byte cap`);
    process.exit(1);
  }
}

mkdirSync(out, { recursive: true });
cpSync(gameDir, join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

const gameFiles = readdirSync(gameDir).sort();
const gameBytes = gameFiles.reduce((sum, f) => sum + statSync(join(gameDir, f)).size, 0);

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log('Second Look: Twin Postcards — entry written');
  console.log(`  game/        ${gameFiles.length} files, ${gameBytes} bytes (${gameFiles.join(', ')})`);
  for (const f of shotFiles) {
    console.log(`  screenshots/${f}  ${statSync(join(shotsDir, f)).size} bytes`);
  }
  console.log(`  dossier.json ${Buffer.byteLength(dossier)} bytes`);
  console.log(`  output       ${out}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`Second Look: dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
