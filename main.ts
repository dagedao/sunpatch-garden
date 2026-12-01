// Sunpatch Garden — the hand-in program (Node 22, standard library only).
//
// It copies this repository's game/ and screenshots/ into the output directory and
// writes /output/dossier.json with the vendored make.fun library, then exits.
// It never starts a server: the grader gives it 10 seconds and requires it to finish.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR (or OUTPUT_DIR) stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUTPUT_DIR ?? '/output';

// Copy a directory tree file by file, logging each copy so a run's log shows the hand-in.
function copyTree(srcDir, destDir) {
  mkdirSync(destDir, { recursive: true });
  const copied = [];
  const walk = (rel) => {
    for (const entry of readdirSync(join(srcDir, rel), { withFileTypes: true })) {
      const relPath = rel === '' ? entry.name : `${rel}/${entry.name}`;
      if (entry.isDirectory()) {
        mkdirSync(join(destDir, relPath), { recursive: true });
        walk(relPath);
      } else if (entry.isFile()) {
        cpSync(join(srcDir, relPath), join(destDir, relPath));
        console.log(`copied ${relPath} (${statSync(join(srcDir, relPath)).size} bytes)`);
        copied.push(relPath);
      }
    }
  };
  walk('');
  return copied;
}

mkdirSync(out, { recursive: true });
if (!existsSync(join(here, 'game', 'index.html'))) {
  console.error('main.ts: game/index.html is missing — nothing to hand in');
  process.exitCode = 1;
  process.exit(process.exitCode);
}
const gameFiles = copyTree(join(here, 'game'), join(out, 'game'));
console.log(`game/: ${gameFiles.length} files copied`);
if (existsSync(join(here, 'screenshots'))) {
  const shotFiles = copyTree(join(here, 'screenshots'), join(out, 'screenshots'));
  console.log(`screenshots/: ${shotFiles.length} files copied`);
} else {
  mkdirSync(join(out, 'screenshots'), { recursive: true });
}

// The caps the scorer itself enforces on the handed-in tree.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`dossier.json written (${dossier.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
