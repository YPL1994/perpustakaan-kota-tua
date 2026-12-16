// Perpustakaan & Ruang Baca Kota Tua — entrypoint dossier builder.
// Pustakawan jaga malam memeriksa dua panel tiap ronde dan menandai
// 49 perbedaan tersembunyi di enam ronde; berkas ini hanya mengemas
// game/ + screenshots/ menjadi dossier.json yang deterministik.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(repoRoot, 'out');

const capsPerpustakaan = {
  text_max_bytes: 1_572_864,
  screenshots: { max: 4, max_bytes: 262_144 },
};

const dossierBytes = buildDossier(repoRoot, capsPerpustakaan);
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'dossier.json'), dossierBytes);
console.log(`dossier perpustakaan: ${dossierBytes.byteLength} byte`);
