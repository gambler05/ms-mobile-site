// Gabarits réutilisables : logo animé, titre d'épisode, écran de fin (partie 1 / partie 2),
// accroche en typographie cinétique. Remplir les props suffit pour une nouvelle histoire.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, POLICES, SURE } from './theme';
import { E, anim, prog, ressort, useT } from './temps';

// ------------------------------------------------------------------ logo « fil rouge »
/** Le fil rouge part de la gauche, fait une boucle et souligne le nom. p : 0 → 1 (dessin). */
export const Logo: React.FC<{ p?: number; echelle?: number; couleur?: string; t?: number }> = ({ p = 1, echelle = 1, couleur = C.creme }) => {
  const fil = 'M 20 150 C 90 150 120 150 150 118 C 175 90 160 52 130 56 C 98 60 98 112 140 132 C 200 160 300 156 420 156 L 700 156';
  const lettres = 'FIL ROUGE'.split('');
  return (
    <svg width={720 * echelle} height={200 * echelle} viewBox="0 0 720 200" style={{ overflow: 'visible' }}>
      <path d={fil} fill="none" stroke={C.rouge} strokeWidth="11" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - prog(p, 0, 0.75, E.douce)} />
      <circle cx="700" cy="156" r={10 * prog(p, 0.7, 0.8, E.sortie)} fill={C.rouge} />
      <text x="190" y="128" fontFamily={POLICES.titre} fontWeight="800" fontSize="104" letterSpacing="-3" fill={couleur}>
        {lettres.map((l, i) => {
          const q = prog(p, 0.15 + i * 0.05, 0.45 + i * 0.05, E.sortie);
          return <tspan key={i} opacity={q} dy={i === 0 ? 0 : 0}>{l}</tspan>;
        })}
      </text>
    </svg>
  );
};

// ------------------------------------------------------------------ titre d'épisode
export const TitreEpisode: React.FC<{ titre: string; partie: number; parties: number; t0: number; t1: number; y?: number }> = ({ titre, partie, parties, t0, t1, y = SURE.haut + 60 }) => {
  const t = useT();
  if (t < t0 || t > t1 + 0.4) return null;
  const p = ressort(t, t0, 240, 18);
  const s = prog(t, t1, t1 + 0.35, E.entree);
  const trait = prog(t, t0 + 0.1, t0 + 0.6, E.sortie);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: (1 - s) * Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * -30 - s * 30}px)` }}>
      <div style={{ fontFamily: POLICES.titre, fontWeight: 800, fontSize: 84, letterSpacing: -2, color: C.creme, textShadow: '0 6px 0 rgba(10,13,24,.45), 0 0 40px rgba(10,13,24,.6)', whiteSpace: 'nowrap' }}>{titre}</div>
      <div style={{ height: 10, width: 520 * trait, background: C.rouge, borderRadius: 5, margin: '6px 0 14px' }} />
      <div style={{ fontFamily: POLICES.texte, fontWeight: 800, fontSize: 32, letterSpacing: 6, color: C.encre, background: C.creme, padding: '8px 22px', borderRadius: 30 }}>PARTIE {partie}/{parties}</div>
    </div>
  );
};

// ------------------------------------------------------------------ écran de fin
export const FinEpisode: React.FC<{ t0: number; partie: number; parties: number; titreSuite?: string; fiction?: boolean }> = ({ t0, partie, parties, titreSuite, fiction = true }) => {
  const t = useT();
  if (t < t0) return null;
  const suite = partie < parties;
  const p1 = ressort(t, t0 + 0.1, 200, 15);
  const p2 = ressort(t, t0 + 0.45, 220, 14);
  const logo = prog(t, t0 + 0.8, t0 + 2.2, E.lineaire);
  const fil = prog(t, t0, t0 + 0.8, E.douce);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${C.marine} 0%, ${C.nuit} 55%, ${C.encre} 100%)` }}>
      <svg width="1080" height="1920" style={{ position: 'absolute' }}>
        <path d="M -20 700 C 200 700 300 640 380 560 C 440 500 400 420 340 430 C 270 440 280 560 380 600 C 520 650 700 640 1100 640" fill="none" stroke={C.rouge} strokeWidth="12" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - fil} />
      </svg>
      <div style={{ position: 'absolute', top: 720, left: 0, right: 0, textAlign: 'center', transform: `scale(${0.6 + 0.4 * p1})`, opacity: Math.min(1, p1 * 1.4) }}>
        <div style={{ fontFamily: POLICES.titre, fontWeight: 800, fontSize: 150, letterSpacing: -5, color: C.creme, lineHeight: 0.95 }}>{suite ? 'LA SUITE' : 'FIN'}</div>
      </div>
      <div style={{ position: 'absolute', top: 905, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `translateY(${(1 - p2) * 40}px)`, opacity: Math.min(1, p2 * 1.4) }}>
        <div style={{ fontFamily: POLICES.texte, fontWeight: 900, fontSize: 54, letterSpacing: 6, color: C.creme, background: C.rouge, padding: '14px 40px', borderRadius: 50 }}>
          {suite ? `PARTIE ${partie + 1}` : 'ABONNE-TOI'}
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1050, left: 0, right: 0, textAlign: 'center', fontFamily: POLICES.texte, fontWeight: 700, fontSize: 40, color: C.creme, opacity: prog(t, t0 + 0.9, t0 + 1.3) }}>
        {suite ? (titreSuite ?? 'Abonne-toi pour ne pas la rater') : 'Une nouvelle histoire chaque jour'}
      </div>
      <div style={{ position: 'absolute', top: 1180, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <Logo p={logo} echelle={0.7} />
      </div>
      {fiction && (
        <div style={{ position: 'absolute', top: 1345, left: 0, right: 0, textAlign: 'center', fontFamily: POLICES.texte, fontWeight: 500, fontSize: 26, letterSpacing: 3, color: C.brume, opacity: prog(t, t0 + 1.2, t0 + 1.6) }}>
          HISTOIRE ORIGINALE · FICTION
        </div>
      )}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ accroche cinétique
/** Grand mot qui claque à l'écran (accroche, chiffre choc). */
export const MotChoc: React.FC<{ texte: string; t0: number; t1: number; y?: number; couleur?: string; taille?: number }> = ({ texte, t0, t1, y = 560, couleur = C.creme, taille = 150 }) => {
  const t = useT();
  if (t < t0 || t > t1 + 0.3) return null;
  const p = ressort(t, t0, 300, 16);
  const s = prog(t, t1, t1 + 0.3, E.entree);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: POLICES.titre, fontWeight: 800, fontSize: taille, letterSpacing: -4, color: couleur, transform: `scale(${anim(p, 0, 1, 1.6, 1)}) translateY(${s * -30}px)`, opacity: Math.min(1, p * 2) * (1 - s), textShadow: '0 8px 0 rgba(10,13,24,.4), 0 0 50px rgba(10,13,24,.7)', whiteSpace: 'nowrap' }}>
      {texte}
    </div>
  );
};
