#!/usr/bin/env node
// Rendu final d'un épisode : vidéo 1080 × 1920, 30 i/s, H.264 + AAC, son normalisé à −14 LUFS.
//   node scripts/rendu.mjs S01E01-le-phare-eteint-p1
//   node scripts/rendu.mjs S01E01-le-phare-eteint-p1 --brouillon   (moitié de résolution, rapide)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import { RACINE, executer, ff, chargerEnv } from './lib.mjs';
import { navigateur } from './navigateur.mjs';

chargerEnv();
const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith('--'));
if (!id) { console.error('Usage : node scripts/rendu.mjs <composition> [--brouillon]'); process.exit(1); }
const brouillon = args.includes('--brouillon');
const dossier = path.join(RACINE, 'exports', 'videos');
fs.mkdirSync(dossier, { recursive: true });
const brut = path.join(dossier, `${id}${brouillon ? '-brouillon' : ''}.brut.mp4`);
const final = path.join(dossier, `${id}${brouillon ? '-brouillon' : ''}.mp4`);

const debut = Date.now();
console.log('1/3 Préparation…');
const serveUrl = await bundle({ entryPoint: path.join(RACINE, 'src/index.ts'), publicDir: path.join(RACINE, 'public') });
const browserExecutable = navigateur();
const composition = await selectComposition({ serveUrl, id, browserExecutable });

console.log(`2/3 Rendu de ${composition.durationInFrames} images (${(composition.durationInFrames / composition.fps).toFixed(1)} s)…`);
let dernier = -1;
await renderMedia({
  serveUrl, composition, browserExecutable,
  codec: 'h264', crf: 14, pixelFormat: 'yuv420p', audioCodec: 'aac', audioBitrate: '192k',
  imageFormat: 'jpeg', jpegQuality: 92,
  scale: brouillon ? 0.5 : 1,
  concurrency: Math.max(1, os.cpus().length),
  outputLocation: brut,
  onProgress: ({ progress }) => {
    const p = Math.floor(progress * 20);
    if (p !== dernier) { dernier = p; process.stdout.write(`${p * 5}% `); }
  },
});
console.log();

console.log('3/3 Normalisation du son (−14 LUFS, crête −1 dBTP)…');
// Première passe : mesure. Seconde passe : correction linéaire (la vidéo est copiée telle quelle).
const f = ff('ffmpeg');
const mesure = spawnSync(f.cmd, [...f.avant, '-hide_banner', '-i', brut, '-af', 'loudnorm=I=-14:TP=-1:LRA=11:print_format=json', '-f', 'null', '-'], { encoding: 'utf8', cwd: RACINE }).stderr;
const m = JSON.parse(mesure.slice(mesure.lastIndexOf('{')));
const filtre = `loudnorm=I=-14:TP=-1:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,aresample=48000`;
// Vidéo : réencodage en yuv420p plage « TV » (norme des plateformes), H.264 High 4.1.
executer('ffmpeg', ['-v', 'error', '-y', '-i', brut,
  '-vf', 'scale=in_range=pc:out_range=tv:flags=lanczos,format=yuv420p',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-profile:v', 'high', '-level', '4.1',
  '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
  '-af', filtre, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', final]);
fs.rmSync(brut);
console.log(`Terminé en ${((Date.now() - debut) / 1000).toFixed(0)} s → ${path.relative(RACINE, final)}`);
