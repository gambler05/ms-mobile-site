// Effets d'atmosphère, transitions et placement des sons.
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { C, FPS, HAUTEUR, LARGEUR } from './theme';
import { E, anim, hasard, prog, useT } from './temps';

// ------------------------------------------------------------------ vignette & grain
export const Vignette: React.FC<{ force?: number; couleur?: string; rayon?: number }> = ({ force = 0.6, couleur = '10,13,24', rayon = 62 }) => (
  <AbsoluteFill style={{ pointerEvents: 'none', background: `radial-gradient(ellipse 70% 58% at 50% 45%, rgba(${couleur},0) ${rayon - 30}%, rgba(${couleur},${force}) 100%)` }} />
);

export const Grain: React.FC<{ force?: number }> = ({ force = 0.09 }) => {
  const f = useCurrentFrame();
  const x = Math.floor(hasard(f) * 256);
  const y = Math.floor(hasard(f + 77) * 256);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', backgroundImage: `url(${staticFile('grain.png')})`, backgroundPosition: `${x}px ${y}px`, opacity: force, mixBlendMode: 'overlay' }} />
  );
};

// Spot : tout est sombre sauf un disque de lumière (lampe, phare…).
export const Spot: React.FC<{ x: number; y: number; r: number; noirceur: number }> = ({ x, y, r, noirceur }) => (
  <AbsoluteFill style={{ pointerEvents: 'none', background: `radial-gradient(circle ${r}px at ${x}px ${y}px, rgba(5,7,15,0) 0%, rgba(5,7,15,${noirceur * 0.55}) 55%, rgba(5,7,15,${noirceur}) 100%)` }} />
);

// ------------------------------------------------------------------ pluie
export const Pluie: React.FC<{ intensite: number; angle?: number; graine?: number }> = ({ intensite, angle = 14, graine = 1 }) => {
  const t = useT();
  if (intensite <= 0.01) return null;
  const n = Math.round(220 * intensite);
  const rad = (angle * Math.PI) / 180;
  let d = '';
  let d2 = '';
  for (let i = 0; i < n; i++) {
    const vitesse = 1900 + hasard(i * 3 + graine) * 900;
    const longueur = 40 + hasard(i * 7 + graine) * 70;
    const x0 = hasard(i * 11 + graine) * (LARGEUR + 600) - 300;
    const y0 = hasard(i * 13 + graine) * (HAUTEUR + 200);
    const y = ((y0 + t * vitesse) % (HAUTEUR + 200)) - 100;
    const x = x0 - (y * Math.tan(rad));
    const seg = `M ${x.toFixed(1)} ${y.toFixed(1)} l ${(-Math.sin(rad) * longueur).toFixed(1)} ${(Math.cos(rad) * longueur).toFixed(1)} `;
    if (i % 3 === 0) d2 += seg; else d += seg;
  }
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <svg width={LARGEUR} height={HAUTEUR}>
        <path d={d} stroke="rgba(200,215,240,0.35)" strokeWidth="2.5" strokeLinecap="round" />
        <path d={d2} stroke="rgba(230,240,255,0.55)" strokeWidth="4" strokeLinecap="round" />
      </svg>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ éclairs
export const Eclairs: React.FC<{ instants: number[] }> = ({ instants }) => {
  const t = useT();
  const actif = instants.find((i) => t >= i && t < i + 0.5);
  if (actif === undefined) return null;
  const k = t - actif;
  const flash = k < 0.06 ? 0.85 : k < 0.12 ? 0.15 : k < 0.18 ? 0.6 : Math.max(0, 0.6 - (k - 0.18) * 2.2);
  const seed = Math.round(actif * 10);
  const x0 = 200 + hasard(seed) * 680;
  let pts = `M ${x0} -20`;
  let x = x0;
  for (let y = 60; y < 820; y += 70) {
    x += (hasard(seed + y) - 0.5) * 140;
    pts += ` L ${x.toFixed(0)} ${y}`;
  }
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill style={{ background: '#DDE6FF', opacity: flash * 0.55, mixBlendMode: 'screen' }} />
      {k < 0.22 && (
        <svg width={LARGEUR} height={HAUTEUR}>
          <path d={pts} stroke="#F4F7FF" strokeWidth="9" fill="none" strokeLinejoin="bevel" opacity={k < 0.12 ? 1 : 0.5} />
          <path d={pts} stroke="#9FB6FF" strokeWidth="26" fill="none" opacity="0.25" strokeLinejoin="bevel" />
        </svg>
      )}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ flash plein écran
export const Flash: React.FC<{ a: number; duree?: number; couleur?: string; max?: number }> = ({ a, duree = 0.35, couleur = '#FFF6DE', max = 0.9 }) => {
  const t = useT();
  if (t < a - 0.05 || t > a + duree) return null;
  const o = t < a ? anim(t, a - 0.05, a, 0, max) : anim(t, a, a + duree, max, 0, E.sortie);
  return <AbsoluteFill style={{ background: couleur, opacity: o, pointerEvents: 'none' }} />;
};

// ------------------------------------------------------------------ montage & transitions
export type Transition = { type: 'coupe' | 'filrouge' | 'vague' | 'noir' | 'flash' | 'iris'; duree?: number; x?: number; y?: number };
export type Plan = { id: string; debut: number; fin: number; rendu: () => React.ReactNode; entree?: Transition };

/** Enchaîne les plans ; chaque plan peut entrer avec une transition animée. */
export const Montage: React.FC<{ plans: Plan[] }> = ({ plans }) => {
  const t = useT();
  const calques: React.ReactNode[] = [];
  const bordures: React.ReactNode[] = [];
  const duree = (tr?: Transition) => (!tr || tr.type === 'coupe' ? 0 : tr.duree ?? 0.6);
  // Fondu au noir / flash : la coupure a lieu au cœur de la transition.
  const coupure = (plan: Plan) => {
    const tr = plan.entree;
    if (tr?.type === 'noir') return plan.debut + duree(tr) / 2;
    if (tr?.type === 'flash') return plan.debut + duree(tr) * 0.3;
    return plan.debut;
  };
  plans.forEach((plan, i) => {
    const tr = plan.entree ?? { type: 'coupe' as const };
    const d = duree(tr);
    const suivant = plans[i + 1];
    const debutVisible = coupure(plan);
    const finVisible = suivant
      ? (['noir', 'flash'].includes(suivant.entree?.type ?? '') ? coupure(suivant) : suivant.debut + duree(suivant.entree))
      : plan.fin;
    const p = d ? prog(t, plan.debut, plan.debut + d, E.douce) : 1;
    if (t >= debutVisible && t < finVisible) {
      const glisse = ['filrouge', 'vague', 'iris'].includes(tr.type);
      calques.push(
        <AbsoluteFill key={plan.id} style={{ clipPath: glisse ? masque(tr, p) : undefined }}>
          {plan.rendu()}
        </AbsoluteFill>,
      );
    }
    if (d && t >= plan.debut && t < plan.debut + d) bordures.push(<Bordure key={`${plan.id}-b`} tr={tr} p={p} t={t} />);
  });
  return <AbsoluteFill style={{ background: C.encre }}>{calques}{bordures}</AbsoluteFill>;
};

const PENTE = 0.42;
function masque(tr: Transition, p: number): string | undefined {
  if (p >= 1) return undefined;
  if (tr.type === 'filrouge') {
    const s = -900 + p * (LARGEUR + 1700);
    return `polygon(-10px -10px, ${s + PENTE * -10}px -10px, ${s - PENTE * HAUTEUR}px ${HAUTEUR + 10}px, -10px ${HAUTEUR + 10}px)`;
  }
  if (tr.type === 'vague') {
    const pts: string[] = [];
    const base = HAUTEUR + 260 - p * (HAUTEUR + 600);
    for (let x = -20; x <= LARGEUR + 20; x += 40) {
      const y = base + Math.sin(x / 110 + p * 9) * 70 + Math.sin(x / 47 + p * 17) * 18;
      pts.push(`${x}px ${y.toFixed(0)}px`);
    }
    return `polygon(${pts.join(',')}, ${LARGEUR + 20}px ${HAUTEUR + 20}px, -20px ${HAUTEUR + 20}px)`;
  }
  if (tr.type === 'iris') {
    return `circle(${(p * 1.15 * HAUTEUR).toFixed(0)}px at ${tr.x ?? 540}px ${tr.y ?? 960}px)`;
  }
  return undefined;
}

const Bordure: React.FC<{ tr: Transition; p: number; t: number }> = ({ tr, p }) => {
  if (tr.type === 'filrouge') {
    const s = -900 + p * (LARGEUR + 1700);
    const x1 = s + PENTE * -10;
    const x2 = s - PENTE * HAUTEUR;
    return (
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        <svg width={LARGEUR} height={HAUTEUR}>
          <line x1={x1} y1={-10} x2={x2} y2={HAUTEUR + 10} stroke={C.rouge} strokeWidth="46" />
          <line x1={x1 + 40} y1={-10} x2={x2 + 40} y2={HAUTEUR + 10} stroke={C.creme} strokeWidth="6" />
          <line x1={x1 - 34} y1={-10} x2={x2 - 34} y2={HAUTEUR + 10} stroke={C.rougeSombre} strokeWidth="8" />
        </svg>
      </AbsoluteFill>
    );
  }
  if (tr.type === 'vague') {
    const pts: string[] = [];
    const base = HAUTEUR + 260 - p * (HAUTEUR + 600);
    for (let x = -20; x <= LARGEUR + 20; x += 20) {
      const y = base + Math.sin(x / 110 + p * 9) * 70 + Math.sin(x / 47 + p * 17) * 18;
      pts.push(`${x},${y.toFixed(0)}`);
    }
    return (
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        <svg width={LARGEUR} height={HAUTEUR}>
          <polyline points={pts.join(' ')} fill="none" stroke="#EAF4FF" strokeWidth="34" strokeLinejoin="round" opacity="0.9" />
          <polyline points={pts.join(' ')} fill="none" stroke="#FFFFFF" strokeWidth="10" strokeLinejoin="round" transform="translate(0,-26)" opacity="0.7" />
        </svg>
      </AbsoluteFill>
    );
  }
  if (tr.type === 'noir') {
    const o = p < 0.5 ? p * 2 : (1 - p) * 2;
    return <AbsoluteFill style={{ background: C.encre, opacity: o }} />;
  }
  if (tr.type === 'flash') {
    const o = p < 0.3 ? p / 0.3 : 1 - (p - 0.3) / 0.7;
    return <AbsoluteFill style={{ background: '#FFF6DE', opacity: o * 0.9 }} />;
  }
  return null;
};

// ------------------------------------------------------------------ sons
/** Un bruitage ponctuel placé à l'instant `a` (secondes). */
export const Son: React.FC<{ nom: string; a: number; volume?: number; vitesse?: number }> = ({ nom, a, volume = 0.6, vitesse = 1 }) => (
  <Sequence from={Math.max(0, Math.round(a * FPS))} layout="none" name={`son ${nom}`}>
    <Audio src={staticFile(`sons/${nom}.mp3`)} volume={volume} playbackRate={vitesse} />
  </Sequence>
);

/** Une piste longue (ambiance, musique) avec une enveloppe de volume en secondes absolues. */
export const Piste: React.FC<{ nom: string; debut: number; fin: number; volume: (t: number) => number; decalage?: number }> = ({ nom, debut, fin, volume, decalage = 0 }) => {
  const from = Math.round(debut * FPS);
  return (
    <Sequence from={from} durationInFrames={Math.max(1, Math.round((fin - debut) * FPS))} layout="none" name={`piste ${nom}`}>
      <Audio src={staticFile(`sons/${nom}.mp3`)} trimBefore={Math.round(decalage * FPS)} volume={(f) => Math.max(0, volume((f + from) / FPS))} />
    </Sequence>
  );
};
