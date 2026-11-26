// DompetKeluarga — entri household budget site (Node 22, standard library only).
// Situsnya statis di app/ (index.html + modul ES + CSS, tanpa build step, tanpa
// network): dibuka di desktop Chrome maupun ponsel, datanya tersimpan lokal.
// Program ini menyerahkan situs itu: menyalin app/ dan screenshots/ dari sebelah
// file ini ke /output lalu menulis /output/dossier.json dengan pustaka make.fun
// yang divendor. Biarkan vendor/makefun-frontend.ts apa adanya: scorer menuntut
// dossier.json byte-identik dengan yang ditulis salinan pustaka itu sendiri.
//
// Jalankan lokal:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Lihat situsnya:  node serve.ts  lalu buka http://localhost:8080

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Gagal cepat dengan pesan yang jelas bila situsnya belum lengkap, daripada
// menyerahkan /output setengah jadi ke scorer.
if (!existsSync(join(here, 'app', 'index.html'))) {
  throw new Error('app/index.html tidak ditemukan — situs belum lengkap');
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// Batas scorer (reference/gate.json): hanya text_max_bytes yang membentuk byte;
// sisanya menolak entri yang memang akan ditolak scorer (lebih dari 4 screenshot
// atau satu di atas 256 KiB; app/ lebih dari 993 file+direktori atau 16 MiB).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
