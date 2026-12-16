#!/usr/bin/env node
// Aperçu rapide : rend quelques images fixes d'un épisode et les assemble en planche.
//   node scripts/apercu.mjs S01E01-le-phare-eteint-p1 1 5 9.5 20   (instants en secondes)
//   node scripts/apercu.mjs S01E01-le-phare-eteint-p1 --tous 2      (une image toutes les 2 s)
import fs from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import { RACINE, executer, ff, chargerEnv } from './lib.mjs';

chargerEnv();
import { navigateur } from './navigateur.mjs';

const [id, ...reste] = process.argv.slice(2);
if (!id) { console.error('Usage : node scripts/apercu.mjs <composition> <secondes…>'); process.exit(1); }
const dossier = path.join(RACINE, 'exports', 'apercus', id);
fs.mkdirSync(dossier, { recursive: true });

const serveUrl = await bundle({ entryPoint: path.join(RACINE, 'src/index.ts'), publicDir: path.join(RACINE, 'public') });
const browserExecutable = navigateur();
const composition = await selectComposition({ serveUrl, id, browserExecutable });
const duree = composition.durationInFrames / composition.fps;
let instants = reste.filter((a) => !a.startsWith('--')).map(Number);
if (reste.includes('--tous')) {
  const pas = Number(reste[reste.indexOf('--tous') + 1] ?? 2);
  instants = [];
  for (let s = 0.5; s < duree; s += pas) instants.push(+s.toFixed(2));
}
const fichiers = [];
for (const s of instants) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(s * composition.fps));
  const sortie = path.join(dossier, `t${String(s.toFixed(2)).padStart(6, '0')}.png`);
  await renderStill({ serveUrl, composition, frame, output: sortie, browserExecutable, scale: 0.5 });
  fichiers.push(sortie);
  process.stdout.write(`${s}s `);
}
console.log();
// Planche : 6 colonnes, temps incrusté.
if (fichiers.length > 1 && !ff('ffmpeg').systeme) {
  console.log('Planche non créée : elle demande le ffmpeg complet (brew install ffmpeg). Les images sont dans', path.relative(RACINE, dossier));
} else if (fichiers.length > 1) {
  const planche = path.join(dossier, 'planche.jpg');
  const entrees = fichiers.flatMap((f) => ['-i', f]);
  const n = fichiers.length;
  const cols = Math.min(6, n);
  const filtres = fichiers.map((f, i) => `[${i}:v]scale=270:-1,drawtext=text='${instants[i]}s':x=8:y=8:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.6[v${i}]`).join(';');
  const lignes = Math.ceil(n / cols);
  const pad = cols * lignes - n;
  const vides = Array.from({ length: pad }, (_, k) => `color=black:s=270x480:d=1[p${k}]`).join(';');
  const tous = [...fichiers.map((_, i) => `[v${i}]`), ...Array.from({ length: pad }, (_, k) => `[p${k}]`)].join('');
  const graphe = `${filtres}${pad ? ';' + vides : ''};${tous}xstack=inputs=${n + pad}:layout=${Array.from({ length: n + pad }, (_, i) => `${(i % cols) * 270}_${Math.floor(i / cols) * 480}`).join('|')}[out]`;
  executer('ffmpeg', ['-v', 'error', '-y', ...entrees, '-filter_complex', graphe, '-map', '[out]', '-frames:v', '1', '-q:v', '3', planche]);
  console.log(`Planche : ${path.relative(RACINE, planche)}`);
}
