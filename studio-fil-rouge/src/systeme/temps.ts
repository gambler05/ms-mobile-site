// Outils de temps : toutes les animations sont exprimées en SECONDES absolues
// de l'épisode, et accrochées aux mots de la voix off (fichier *.minutage.json).
import { Easing, useCurrentFrame } from 'remotion';
import { FPS } from './theme';

export const useT = () => useCurrentFrame() / FPS;

// Courbes d'animation maison (cubic-bezier).
export const E = {
  sortie: Easing.bezier(0.16, 1, 0.3, 1), // départ vif, arrivée douce
  entree: Easing.bezier(0.7, 0, 0.84, 0),
  douce: Easing.bezier(0.65, 0, 0.35, 1), // in-out
  rebond: Easing.bezier(0.34, 1.56, 0.64, 1), // léger dépassement
  lineaire: (x: number) => x,
};

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** Progression 0→1 entre t0 et t1, avec une courbe. */
export const prog = (t: number, t0: number, t1: number, courbe = E.douce) =>
  courbe(clamp01((t - t0) / Math.max(1e-6, t1 - t0)));

/** Valeur interpolée de a à b entre t0 et t1. */
export const anim = (t: number, t0: number, t1: number, a: number, b: number, courbe = E.douce) =>
  a + (b - a) * prog(t, t0, t1, courbe);

/** Interpolation par clés : [[t, valeur], ...] avec courbe douce entre chaque clé. */
export const cles = (t: number, k: Array<[number, number]>, courbe = E.douce) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (t <= k[i][0]) return anim(t, k[i - 1][0], k[i][0], k[i - 1][1], k[i][1], courbe);
  }
  return k[k.length - 1][1];
};

/** Ressort amorti (apparition « pop » avec dépassement), 0→1. */
export const ressort = (t: number, t0: number, raideur = 170, amorti = 13) => {
  const x = t - t0;
  if (x <= 0) return 0;
  const w0 = Math.sqrt(raideur);
  const zeta = amorti / (2 * w0);
  if (zeta >= 1) return 1 - Math.exp(-w0 * x) * (1 + w0 * x);
  const wd = w0 * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * w0 * x) * (Math.cos(wd * x) + ((zeta * w0) / wd) * Math.sin(wd * x));
};

/** Visible entre t0 et t1, avec entrée et sortie en fondu (durées en s). */
export const fenetre = (t: number, t0: number, t1: number, fIn = 0.25, fOut = 0.25) =>
  Math.min(prog(t, t0, t0 + fIn, E.sortie), 1 - prog(t, t1 - fOut, t1, E.entree));

/** Pseudo-aléatoire déterministe. */
export const hasard = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export type Minutage = {
  id: string;
  duree: number;
  audio: string;
  beats: Record<string, { debut: number; fin: number }>;
  mots: Array<{ t: string; emph: boolean; beat: string; debut: number; fin: number }>;
  sousTitres: Array<{ beat: string; debut: number; fin: number; mots: Array<{ t: string; emph: boolean; debut: number }> }>;
};

/** Accès lisible au minutage : B('vague').debut, M('vague', 'moteur') → instant du mot. */
export const lecteur = (m: Minutage) => {
  const B = (id: string) => {
    const b = m.beats[id];
    if (!b) throw new Error(`Beat inconnu : ${id}`);
    return b;
  };
  const M = (beat: string, mot: string | number, fin = false) => {
    const mots = m.mots.filter((x) => x.beat === beat);
    const trouve = typeof mot === 'number'
      ? mots[mot]
      : mots.find((x) => x.t.toLowerCase().replace(/[^\p{L}\p{N}'-]/gu, '').startsWith(mot.toLowerCase()));
    if (!trouve) throw new Error(`Mot introuvable : ${beat} / ${mot}`);
    return fin ? trouve.fin : trouve.debut;
  };
  return { B, M };
};
