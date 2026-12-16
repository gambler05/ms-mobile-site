// Outils communs aux scripts du studio (aucune dépendance externe).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Charge le fichier .env (s'il existe) sans jamais afficher les valeurs.
export function chargerEnv() {
  const fichier = path.join(RACINE, '.env');
  if (!fs.existsSync(fichier)) return;
  for (const ligne of fs.readFileSync(fichier, 'utf8').split(/\r?\n/)) {
    const m = ligne.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m || ligne.trim().startsWith('#')) continue;
    const valeur = m[2].replace(/^["']|["']$/g, '');
    if (!(m[1] in process.env)) process.env[m[1]] = valeur;
  }
}

// Retrouve un épisode par son identifiant (ex. s01e01) ou par chemin.
export function trouverEpisode(cible) {
  if (!cible) throw new Error('Indique un épisode, par exemple : s01e01');
  if (cible.endsWith('.json') && fs.existsSync(cible)) {
    return { fichier: path.resolve(cible), data: JSON.parse(fs.readFileSync(cible, 'utf8')) };
  }
  const dossier = path.join(RACINE, 'histoires');
  for (const d of fs.readdirSync(dossier)) {
    const sous = path.join(dossier, d);
    if (!fs.statSync(sous).isDirectory()) continue;
    for (const f of fs.readdirSync(sous)) {
      if (!/^episode-\d+\.json$/.test(f)) continue;
      const data = JSON.parse(fs.readFileSync(path.join(sous, f), 'utf8'));
      if (data.id === cible) return { fichier: path.join(sous, f), data };
    }
  }
  throw new Error(`Épisode introuvable : ${cible}`);
}

// ffmpeg / ffprobe : celui du système s'il existe (Homebrew), sinon celui livré
// avec Remotion (node_modules) — aucune installation supplémentaire sur Mac.
const outilsFF = {};
export function ff(nom) {
  if (outilsFF[nom]) return outilsFF[nom];
  const sys = spawnSync(nom, ['-version'], { stdio: 'ignore' });
  outilsFF[nom] = !sys.error && sys.status === 0
    ? { cmd: nom, avant: [], systeme: true }
    : { cmd: process.platform === 'win32' ? 'npx.cmd' : 'npx', avant: ['--no-install', 'remotion', nom], systeme: false };
  return outilsFF[nom];
}

export function executer(cmd, args, options = {}) {
  if (cmd === 'ffmpeg' || cmd === 'ffprobe') {
    const o = ff(cmd);
    cmd = o.cmd; args = [...o.avant, ...args]; options = { cwd: RACINE, ...options };
  }
  const r = spawnSync(cmd, args, { encoding: options.binaire ? 'buffer' : 'utf8', maxBuffer: 1 << 30, ...options });
  if (r.status !== 0) {
    const err = options.binaire ? r.stderr.toString() : r.stderr;
    throw new Error(`${cmd} a échoué :\n${String(err).slice(-2000)}`);
  }
  return r.stdout;
}

// Derrière un proxy (variable HTTPS_PROXY), le fetch de Node doit être prévenu :
// on relance le script une fois avec NODE_USE_ENV_PROXY=1.
export function relancerSiProxy() {
  if ((process.env.HTTPS_PROXY || process.env.https_proxy) && !process.env.NODE_USE_ENV_PROXY) {
    const r = spawnSync(process.execPath, ['--no-warnings', ...process.argv.slice(1)], {
      stdio: 'inherit', env: { ...process.env, NODE_USE_ENV_PROXY: '1' },
    });
    process.exit(r.status ?? 1);
  }
}

export function ecrireJSON(fichier, data) {
  fs.mkdirSync(path.dirname(fichier), { recursive: true });
  fs.writeFileSync(fichier, JSON.stringify(data, null, 2) + '\n');
}
