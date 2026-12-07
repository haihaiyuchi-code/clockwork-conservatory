// The Clockwork Conservatory — hand-in program (Node 22, standard library only).
//
// The game itself is the static site under game/: open game/index.html in a
// desktop browser (or run `node serve.ts`) and it plays offline with mouse
// and keyboard, loading nothing over the network. This program is the
// courier: it copies game/ and screenshots/ beside this file into /output
// and writes /output/dossier.json with buildDossier from the vendored
// make.fun library, which is the summary the judge reads.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');

// Fail loudly and early, in plain words, if the entry is not whole: a
// missing index page or the wrong number of screenshots is a local fix,
// not something to discover from a grader's silence.
function checkEntryIsWhole(): string[] {
  const problems: string[] = [];
  if (!existsSync(join(gameDir, 'index.html'))) {
    problems.push('game/index.html is missing — the game has no front door');
  }
  const shots = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter((name) => /\.(png|jpe?g)$/i.test(name))
    : [];
  if (shots.length < 3 || shots.length > 4) {
    problems.push(`screenshots/ holds ${shots.length} images — the bounty wants 3 or 4`);
  }
  for (const name of shots) {
    const bytes = statSync(join(shotsDir, name)).size;
    if (bytes > 256 * 1024) {
      problems.push(`screenshots/${name} is ${bytes} bytes — over the 256 KiB cap`);
    }
  }
  return problems;
}

const problems = checkEntryIsWhole();
if (problems.length > 0) {
  for (const problem of problems) console.error(`clockwork-conservatory: ${problem}`);
  process.exitCode = 1;
} else {
  mkdirSync(out, { recursive: true });
  cpSync(gameDir, join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

  // The scorer's caps, mirrored so a local run refuses what the grader
  // would refuse: at most 4 screenshots of 256 KiB, a game tree of at most
  // 993 entries and 48 MiB, and no path under game/ over 1000 bytes. The
  // dossier text itself is capped at 160 KiB.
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
    console.log(
      `clockwork-conservatory: handed in game/, screenshots/ and dossier.json ` +
      `(${dossier.length} bytes) to ${out}`,
    );
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`clockwork-conservatory: dossier refused — ${err.message}`);
      process.exitCode = 1;
    } else {
      throw err;
    }
  }
}
