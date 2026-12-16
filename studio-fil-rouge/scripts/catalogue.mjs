#!/usr/bin/env node
// Génère, à partir de histoires/catalogue.json :
//   docs/04-catalogue.md   → fiche de chaque histoire (accroche, cliffhanger, révélation, chute…)
//   docs/calendrier.csv    → calendrier de publication jour par jour (ouvrable dans Numbers / Excel)
//   node scripts/catalogue.mjs                     (départ par défaut : lundi 4 janvier 2027)
//   node scripts/catalogue.mjs --debut 2027-02-01  (autre date de départ)
import fs from 'node:fs';
import path from 'node:path';
import { RACINE } from './lib.mjs';

const args = process.argv.slice(2);
const debut = args.includes('--debut') ? args[args.indexOf('--debut') + 1] : '2027-01-04';
const HEURE = '18:30';
const cat = JSON.parse(fs.readFileSync(path.join(RACINE, 'histoires/catalogue.json'), 'utf8'));
const histoires = [...cat.histoires].sort((a, b) => a.ordre - b.ordre);

// État de production réel : on regarde ce qui existe sur le disque.
const etat = (h, partie) => {
  const dossier = fs.readdirSync(path.join(RACINE, 'histoires')).find((d) => d.startsWith(`${h.id}-`));
  const id = `${h.id}e0${partie}`;
  const video = fs.existsSync(path.join(RACINE, 'exports/videos')) &&
    fs.readdirSync(path.join(RACINE, 'exports/videos')).some((f) => f.toLowerCase().startsWith(id) && f.endsWith('.mp4') && !f.includes('brouillon'));
  if (video) return 'vidéo rendue';
  if (fs.existsSync(path.join(RACINE, 'src/episodes', `${id}.minutage.json`))) return 'voix générée';
  if (dossier && fs.existsSync(path.join(RACINE, 'histoires', dossier, `episode-${partie}.json`))) return 'script écrit';
  return 'synopsis';
};

// ---------------------------------------------------------------- calendrier
const jour = (n) => {
  const d = new Date(`${debut}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d;
};
const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const csv = [['date', 'jour', 'heure', 'episode', 'histoire', 'partie', 'genre', 'etat'].join(';')];
const champ = (v) => (/[;"\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
let n = 0;
for (const h of histoires) {
  for (const partie of [1, 2]) {
    const d = jour(n++);
    csv.push([d.toISOString().slice(0, 10), JOURS[d.getUTCDay()], HEURE, `${h.id}e0${partie}`, h.titre, `${partie}/2`, h.genre, etat(h, partie)].map(champ).join(';'));
  }
}
fs.writeFileSync(path.join(RACINE, 'docs/calendrier.csv'), '\ufeff' + csv.join('\n') + '\n');

// ---------------------------------------------------------------- fiches
const dateFr = (d) => d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const md = [];
md.push('# 04 — Catalogue des 30 histoires', '');
md.push(`> ${cat.note}`, '');
md.push('> Fichier généré par `npm run catalogue` à partir de `histoires/catalogue.json` : modifier le JSON, pas ce fichier.', '');
md.push(`Format : ${cat.format.parties} parties par histoire, ${cat.format.dureeCible} ; ${cat.format.rythme}.`, '');
md.push(`Calendrier : départ le ${dateFr(jour(0))}, fin le ${dateFr(jour(n - 1))} (${n} épisodes) — détail dans \`docs/calendrier.csv\`.`, '');
md.push('| # | Histoire | Genre | Décor | Partie 1 | Partie 2 | Complexité |', '|---|---|---|---|---|---|---|');
histoires.forEach((h, i) => {
  md.push(`| ${h.ordre} | **${h.titre}** | ${h.genre} | ${h.decor} | ${jour(2 * i).toISOString().slice(5, 10).split('-').reverse().join('/')} · ${etat(h, 1)} | ${jour(2 * i + 1).toISOString().slice(5, 10).split('-').reverse().join('/')} · ${etat(h, 2)} | ${'●'.repeat(h.complexite)}${'○'.repeat(3 - h.complexite)} |`);
});
md.push('', 'Complexité : ● simple (écrans, objets, peu de décor) · ●● moyenne · ●●● décor animé + personnages en mouvement.', '');
for (const h of histoires) {
  md.push(`## ${h.ordre}. ${h.titre}`, '');
  md.push(`*${h.genre} — ${h.decor}*`, '');
  md.push(`**Personnages** : ${h.personnages.map((p) => `${p.nom}${p.age ? ` (${p.age} ans)` : ''}, ${p.role}`).join(' ; ')}.`, '');
  md.push(`**Accroche (3 premières secondes)** : « ${h.accroche} »`, '');
  md.push(`**Partie 1 — montée** : ${h.partie1}`, '');
  md.push(`**Cliffhanger** : ${h.cliffhanger}`, '');
  md.push(`**Partie 2 — suite** : ${h.partie2}`, '');
  md.push(`**Révélation** : ${h.revelation}`, '');
  md.push(`**Chute** : « ${h.chute} »`, '');
  md.push(`**Appel à l'action** : partie 1 → « La suite, dans la partie deux. » ; partie 2 → question en commentaire : « ${h.question} »`, '');
  md.push(`**Motion design** : ${h.motion.join(', ')}.`, '');
  md.push(`**Sons** : ${h.sons.join(', ')}.`, '');
}
fs.writeFileSync(path.join(RACINE, 'docs/04-catalogue.md'), md.join('\n'));
console.log(`✔ docs/04-catalogue.md (${histoires.length} histoires)\n✔ docs/calendrier.csv (${n} épisodes, du ${jour(0).toISOString().slice(0, 10)} au ${jour(n - 1).toISOString().slice(0, 10)})`);
