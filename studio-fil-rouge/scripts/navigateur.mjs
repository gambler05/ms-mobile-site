// Choix du navigateur de rendu. Sur Mac, Remotion télécharge le sien tout seul :
// on ne renvoie un chemin que s'il est imposé (variable REMOTION_NAVIGATEUR) ou
// présent dans l'environnement cloud de développement.
import fs from 'node:fs';

export function navigateur() {
  if (process.env.REMOTION_NAVIGATEUR) return process.env.REMOTION_NAVIGATEUR;
  const candidats = ['/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'];
  return candidats.find((c) => fs.existsSync(c)) ?? null;
}
