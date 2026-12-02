// Loomwords' hand-in program (Node 22, standard library only).
//
// It copies this repository's game/ and screenshots/ into the output
// directory and writes output/dossier.json with the make.fun dossier
// library in vendor/. The grader runs it in a fresh container with a
// read-only copy of the repository and a writable /output; outside the
// grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The dossier it writes must be byte-for-byte what buildDossier writes
// from the same game/ and screenshots/, so this program does nothing else
// to the output: no extra files, no edits after the call.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The gate's own caps for a game entry: the dossier text is capped at
// 160 KiB, at most 4 screenshots of 256 KiB each, game/ at most 993 files
// and 48 MiB, and no path under game/ longer than 1000 bytes.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputDir, { recursive: true });
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
cpSync(join(repoRoot, "game"), join(outputDir, "game"), { recursive: true });
if (existsSync(join(repoRoot, "screenshots"))) {
  cpSync(join(repoRoot, "screenshots"), join(outputDir, "screenshots"), { recursive: true });
}

try {
  writeFileSync(join(outputDir, "dossier.json"), buildDossier(outputDir, caps));
  console.log("dossier.json written");
} catch (error) {
  if (error instanceof DossierError) {
    console.error(`main.ts: dossier refused: ${error.message}`);
    process.exit(1);
  }
  throw error;
}
