// Saffron Vale — The Lantern Road: hand-in program (Node 22, standard library only).
// Preflights the static game and its screenshots, mirrors them to the output
// directory (/output in the grader, $MAKEFUN_OUTPUT_DIR locally), then writes
// dossier.json with the kit's vendored buildDossier so the judge's summary is
// byte-for-byte the one the gate rebuilds.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function preflight(): string[] {
  const problems: string[] = [];
  const indexHtml = join(repoRoot, 'game', 'index.html');
  if (!existsSync(indexHtml)) problems.push('game/index.html is missing');
  else if (statSync(indexHtml).size > 1048576) problems.push('game/index.html exceeds 1 MiB');
  const shots = existsSync(join(repoRoot, 'screenshots'))
    ? readdirSync(join(repoRoot, 'screenshots')).filter((n) => !n.startsWith('.')).sort()
    : [];
  if (shots.length < 3 || shots.length > 4) problems.push(`screenshots/ holds ${shots.length} images, need 3 or 4`);
  for (const name of shots) {
    if (statSync(join(repoRoot, 'screenshots', name)).size > 262144) problems.push(`screenshots/${name} exceeds 256 KiB`);
  }
  return problems;
}

const problems = preflight();
if (problems.length > 0) {
  for (const p of problems) console.error(`saffron-vale preflight: ${p}`);
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
const dossier = buildDossier(outputDir, CAPS);
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`saffron-vale: game/ + screenshots/ mirrored, dossier.json ${dossier.length} bytes`);
