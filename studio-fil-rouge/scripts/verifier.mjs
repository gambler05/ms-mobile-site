#!/usr/bin/env node
// Vérifie que l'ordinateur est prêt pour le studio (Mac, Linux ou Windows).
//   npm run verifier
// N'affiche jamais la clé API : seulement « présente / absente » et ce qu'elle permet.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { RACINE, chargerEnv, ff, relancerSiProxy } from './lib.mjs';

relancerSiProxy();
chargerEnv();
const ok = (t) => console.log(`  ✔ ${t}`);
const ko = (t) => console.log(`  ✘ ${t}`);
const info = (t) => console.log(`  · ${t}`);
let bloquants = 0;

console.log('\nOrdinateur');
const puce = os.cpus()[0]?.model ?? 'inconnue';
info(`${os.type()} ${os.release()} · ${os.arch()} · ${puce} · ${os.cpus().length} cœurs`);
info(`Mémoire : ${(os.totalmem() / 2 ** 30).toFixed(0)} Go`);
try {
  const st = fs.statfsSync(RACINE);
  const libre = (st.bavail * st.bsize) / 2 ** 30;
  (libre > 5 ? ok : ko)(`Espace libre : ${libre.toFixed(1)} Go (prévoir ~150 Mo par épisode rendu)`);
} catch { info('Espace libre : non mesuré'); }

console.log('\nOutils essentiels');
const [maj] = process.versions.node.split('.').map(Number);
if (maj >= 18) ok(`Node.js ${process.versions.node}`);
else { ko(`Node.js ${process.versions.node} — installe la version LTS depuis nodejs.org`); bloquants++; }
if (fs.existsSync(path.join(RACINE, 'node_modules', 'remotion'))) ok('Dépendances installées (npm install)');
else { ko('Dépendances absentes — lance : npm install'); bloquants++; }
const f = ff('ffmpeg');
const v = spawnSync(f.cmd, [...f.avant, '-hide_banner', '-version'], { encoding: 'utf8', cwd: RACINE });
if (v.status === 0) ok(`ffmpeg ${v.stdout.split(' ')[2]} ${f.systeme ? '(système)' : '(livré avec Remotion)'}`);
else { ko('ffmpeg introuvable — lance d\'abord npm install'); bloquants++; }

console.log('\nOutils optionnels');
const py = spawnSync('python3', ['-c', 'import numpy, scipy; print(numpy.__version__, scipy.__version__)'], { encoding: 'utf8' });
if (py.status === 0) ok(`Python + numpy/scipy (${py.stdout.trim()}) — pour régénérer les sons`);
else info('Python + numpy/scipy absents — seulement utile pour recréer la bibliothèque de sons (pip3 install numpy scipy)');
if (f.systeme) ok('ffmpeg complet (planches d\'aperçu disponibles)');
else info('ffmpeg complet absent — facultatif, seulement pour les planches d\'aperçu (brew install ffmpeg)');

console.log('\nElevenLabs');
const cle = process.env.ELEVENLABS_API_KEY;
if (!cle || cle === 'colle-ta-cle-ici') {
  ko('Clé absente — copie .env.example en .env et colle ta clé (le fichier .env n\'est jamais versionné)');
} else {
  ok('Clé présente dans .env (valeur non affichée)');
  const entetes = { 'xi-api-key': cle };
  try {
    const voix = await fetch('https://api.elevenlabs.io/v1/voices?page_size=1', { headers: entetes });
    (voix.ok ? ok : ko)(`Lecture des voix : ${voix.ok ? 'autorisée' : `refusée (${voix.status})`}`);
    const compte = await fetch('https://api.elevenlabs.io/v1/user/subscription', { headers: entetes });
    if (compte.ok) {
      const s = await compte.json();
      const reste = s.character_limit - s.character_count;
      ok(`Forfait « ${s.tier} » : ${s.character_count.toLocaleString('fr-FR')} / ${s.character_limit.toLocaleString('fr-FR')} crédits utilisés, reste ${reste.toLocaleString('fr-FR')}`);
      if (s.next_character_count_reset_unix) info(`Prochaine recharge : ${new Date(s.next_character_count_reset_unix * 1000).toLocaleDateString('fr-FR')}`);
      info(`Soit environ ${Math.floor(reste / 950)} épisodes de 60 s (≈ 950 crédits chacun avec le modèle multilingual v2)`);
    } else {
      info(`Crédits non lisibles (${compte.status}) — ajoute la permission « User : lecture » à la clé pour les afficher ici`);
    }
  } catch (e) {
    ko(`Connexion impossible à api.elevenlabs.io (${e.cause?.code ?? e.message})`);
  }
}

console.log(bloquants ? `\n${bloquants} point(s) à corriger avant de rendre une vidéo.\n` : '\nTout est prêt. Essaie : npm run studio\n');
process.exit(bloquants ? 1 : 0);
