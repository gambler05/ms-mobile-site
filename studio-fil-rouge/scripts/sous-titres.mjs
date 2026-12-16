#!/usr/bin/env node
// Exporte les sous-titres d'un épisode au format SRT (YouTube, Facebook, TikTok),
// à partir du script et du minutage mot à mot produit par « npm run voix ».
//   node scripts/sous-titres.mjs s01e01   → exports/sous-titres/s01e01.srt
// Règles : 2 lignes max, 42 caractères max par ligne, 1 s mini et 7 s maxi par sous-titre.
import fs from 'node:fs';
import path from 'node:path';
import { RACINE, trouverEpisode } from './lib.mjs';

const cible = process.argv[2];
const { data: ep } = trouverEpisode(cible);
const fichierMinutage = path.join(RACINE, 'src', 'episodes', `${ep.id}.minutage.json`);
if (!fs.existsSync(fichierMinutage)) {
  console.error(`Pas de minutage pour ${ep.id} : lance d'abord « npm run voix -- ${ep.id} ».`);
  process.exit(1);
}
const m = JSON.parse(fs.readFileSync(fichierMinutage, 'utf8'));
const LIGNE = 42;

const propre = (t) => t.replace(/\*/g, '').replace(/\s+/g, ' ').trim();
const horodatage = (s) => {
  const ms = Math.max(0, Math.round(s * 1000));
  const p = (n, l = 2) => String(n).padStart(l, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};
// Coupe un texte en deux lignes équilibrées, de préférence après une ponctuation.
const deuxLignes = (texte) => {
  if (texte.length <= LIGNE) return texte;
  const mots = texte.split(' ');
  let meilleur = null;
  for (let i = 1; i < mots.length; i++) {
    const a = mots.slice(0, i).join(' ');
    const b = mots.slice(i).join(' ');
    if (a.length > LIGNE || b.length > LIGNE) continue;
    const score = Math.abs(a.length - b.length) - (/[,.:;?!»]$/.test(a) ? 12 : 0);
    if (!meilleur || score < meilleur.score) meilleur = { score, texte: `${a}\n${b}` };
  }
  return meilleur?.texte ?? texte;
};

const indices = [];
for (const beat of ep.beats) {
  const mots = m.mots.filter((w) => w.beat === beat.id);
  if (!mots.length) continue;
  const texte = propre(beat.texte).split(' ');
  // Le script et le minutage ont le même nombre de mots : on garde la ponctuation du script.
  const source = texte.length === mots.length ? texte : mots.map((w) => w.t);
  // Découpe en blocs de 2 lignes maximum (≈ 80 caractères), en fin de phrase si possible.
  let bloc = [];
  const blocs = [];
  source.forEach((mot, i) => {
    bloc.push(i);
    const longueur = bloc.map((k) => source[k]).join(' ').length;
    const finPhrase = /[.?!:»]$/.test(mot) && i < source.length - 1 && longueur > 25;
    const suivant = source[i + 1] ? longueur + 1 + source[i + 1].length : 0;
    if (finPhrase || suivant > 2 * LIGNE - 4) { blocs.push(bloc); bloc = []; }
  });
  if (bloc.length) blocs.push(bloc);
  for (const b of blocs) {
    indices.push({
      debut: mots[b[0]].debut,
      fin: mots[b[b.length - 1]].fin + 0.15,
      texte: deuxLignes(b.map((k) => source[k]).join(' ')),
    });
  }
}
// Durées mini/maxi et pas de chevauchement.
indices.forEach((s, i) => {
  const prochain = indices[i + 1]?.debut ?? Infinity;
  s.fin = Math.min(Math.max(s.fin, s.debut + 1), s.debut + 7, prochain - 0.04);
});

const srt = indices.map((s, i) => `${i + 1}\n${horodatage(s.debut)} --> ${horodatage(s.fin)}\n${s.texte}\n`).join('\n');
const sortie = path.join(RACINE, 'exports', 'sous-titres', `${ep.id}.srt`);
fs.mkdirSync(path.dirname(sortie), { recursive: true });
fs.writeFileSync(sortie, srt);
console.log(`${indices.length} sous-titres → ${path.relative(RACINE, sortie)}`);
