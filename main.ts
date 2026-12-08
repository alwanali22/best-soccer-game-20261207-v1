// main.ts — serahkan Kampung Kickoff: salin game/ + screenshots/ ke /output,
// lalu tulis /output/dossier.json lewat buildDossier dari vendor/makefun-game.ts.
import { chmodSync, cpSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function clearOutputDir(dir: string): void {
  // /output sendiri adalah mount point milik root: program tidak boleh
  // menghapus, me-rename, atau chmod direktori itu. Ia mulai kosong, jadi
  // cukup hapus isi di dalamnya, bukan direktorinya.
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}
function copyEntry(name: string): void {
  cpSync(join(repoDir, name), join(outputDir, name), { recursive: true });
}

function makeWorldReadable(dir: string): void {
  // Grader membaca /output sebagai user lain: tiap file harus 0644 dan
  // tiap direktori 0755. Salinan dari /bot membawa mode read-only-nya.
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      chmodSync(path, 0o755);
      makeWorldReadable(path);
    } else {
      chmodSync(path, 0o644);
    }
  }
}

clearOutputDir(outputDir);
copyEntry("game");
copyEntry("screenshots");
const dossierBytes = buildDossier(outputDir, dossierCaps);
writeFileSync(join(outputDir, "dossier.json"), dossierBytes);
makeWorldReadable(outputDir);
console.log(`Kampung Kickoff diserahkan: dossier ${dossierBytes.length} byte di ${outputDir}`);
