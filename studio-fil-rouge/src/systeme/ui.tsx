// Éléments d'interface animés, réutilisables dans tous les épisodes :
// sous-titres, étiquettes de personnage, lieu, jauges, cartes d'état, annotations,
// tampon, trait de fil rouge. Coordonnées écran (1080 × 1920).
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { getLength } from '@remotion/paths';
import { C, POLICES, SURE } from './theme';
import { E, Minutage, anim, fenetre, prog, ressort, useT } from './temps';

// ------------------------------------------------------------------ sous-titres
export const SousTitres: React.FC<{ m: Minutage; masques?: Array<[number, number]> }> = ({ m, masques = [] }) => {
  const t = useT();
  if (masques.some(([a, b]) => t >= a && t < b)) return null;
  const st = m.sousTitres.find((s) => t >= s.debut - 0.04 && t < s.fin);
  if (!st) return null;
  const t0 = st.debut - 0.04;
  const p = ressort(t, t0, 420, 26);
  const texte = st.mots.map((w) => w.t).join(' ');
  const taille = Math.min(70, 820 / Math.max(1, texte.length * 0.55));
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: SURE.sousTitresY - 70, height: 140, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div
        style={{
          transform: `translateY(${(1 - p) * 18}px) scale(${0.86 + 0.14 * p})`,
          opacity: prog(t, t0, t0 + 0.07),
          fontFamily: POLICES.texte, fontWeight: 800, fontSize: taille, lineHeight: 1,
          color: C.creme, letterSpacing: -0.5, whiteSpace: 'nowrap',
          textShadow: '0 5px 0 rgba(10,13,24,.55), 0 0 30px rgba(10,13,24,.9), 0 0 6px rgba(10,13,24,.8)',
        }}
      >
        {st.mots.map((w, i) => {
          const dit = t >= w.debut - 0.06;
          const souligne = w.emph ? prog(t, w.debut, w.debut + 0.28, E.sortie) : 0;
          return (
            <span key={i} style={{ position: 'relative', display: 'inline-block', marginRight: i < st.mots.length - 1 ? taille * 0.26 : 0, color: w.emph ? C.ambre : C.creme, opacity: dit ? 1 : 0.5 }}>
              {w.t}
              {w.emph && (
                <span style={{ position: 'absolute', left: '4%', right: '4%', bottom: -taille * 0.16, height: Math.max(5, taille * 0.085), borderRadius: 6, background: C.rouge, transformOrigin: 'left center', transform: `scaleX(${souligne})` }} />
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ trait « fil rouge »
export const TraitRouge: React.FC<{ d: string; t0: number; t1: number; epaisseur?: number; couleur?: string; effacer?: number }> = ({ d, t0, t1, epaisseur = 8, couleur = C.rouge, effacer }) => {
  const t = useT();
  const L = getLength(d);
  const p = prog(t, t0, t1, E.douce);
  const q = effacer !== undefined ? prog(t, effacer, effacer + 0.4, E.entree) : 0;
  if (p <= 0 || q >= 1) return null;
  return (
    <path d={d} fill="none" stroke={couleur} strokeWidth={epaisseur} strokeLinecap="round" strokeLinejoin="round"
      strokeDasharray={`${L} ${L}`} strokeDashoffset={L * (1 - p)} opacity={1 - q} />
  );
};

// Trait pointillé qui se dessine (trajectoires, flèches de courant…).
export const TraitPointille: React.FC<{ d: string; t0: number; t1: number; epaisseur?: number; couleur?: string; defile?: number }> = ({ d, t0, t1, epaisseur = 8, couleur = C.rouge, defile = 0 }) => {
  const t = useT();
  const L = getLength(d);
  const p = prog(t, t0, t1, E.douce);
  if (p <= 0) return null;
  const id = `m${Math.round(L)}${Math.round(t0 * 100)}`;
  return (
    <g>
      <defs>
        <mask id={id}>
          <path d={d} fill="none" stroke="#fff" strokeWidth={epaisseur * 3} strokeDasharray={`${L} ${L}`} strokeDashoffset={L * (1 - p)} strokeLinecap="round" />
        </mask>
      </defs>
      <path d={d} fill="none" stroke={couleur} strokeWidth={epaisseur} strokeLinecap="round" strokeDasharray={`${epaisseur * 0.1} ${epaisseur * 2}`} strokeDashoffset={-t * defile} mask={`url(#${id})`} />
    </g>
  );
};

// ------------------------------------------------------------------ étiquette personnage
export const Etiquette: React.FC<{ nom: string; detail?: string; x: number; y: number; t0: number; t1: number; aligne?: 'gauche' | 'droite' | 'centre' }> = ({ nom, detail, x, y, t0, t1, aligne = 'gauche' }) => {
  const t = useT();
  if (t < t0 || t > t1 + 0.4) return null;
  const p = ressort(t, t0, 260, 17);
  const sortie = prog(t, t1, t1 + 0.3, E.entree);
  const trait = prog(t, t0 + 0.12, t0 + 0.55, E.sortie);
  const decal = aligne === 'droite' ? '-100%' : aligne === 'centre' ? '-50%' : '0%';
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${decal}, -50%) translateY(${(1 - p) * 30 + sortie * -20}px) scale(${0.7 + 0.3 * p})`, opacity: Math.min(1, p * 1.5) * (1 - sortie), transformOrigin: aligne === 'droite' ? 'right center' : 'left center' }}>
      <div style={{ background: C.creme, borderRadius: 18, padding: '16px 28px 18px 30px', boxShadow: '0 14px 0 rgba(10,13,24,.35)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 12, background: C.rouge, transform: `scaleY(${trait})`, transformOrigin: 'top' }} />
        {detail && <div style={{ fontFamily: POLICES.texte, fontWeight: 700, fontSize: 26, color: C.brume, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 2 }}>{detail}</div>}
        <div style={{ fontFamily: POLICES.titre, fontWeight: 800, fontSize: 54, color: C.encre, letterSpacing: -1, lineHeight: 1.05 }}>{nom}</div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ lieu (machine à écrire)
export const Lieu: React.FC<{ texte: string; t0: number; t1: number; y?: number }> = ({ texte, t0, t1, y = SURE.haut + 40 }) => {
  const t = useT();
  if (t < t0 || t > t1 + 0.4) return null;
  const n = Math.floor(anim(t, t0 + 0.15, t0 + 0.15 + texte.length * 0.035, 0, texte.length, E.lineaire));
  const o = fenetre(t, t0, t1 + 0.4, 0.2, 0.4);
  const pin = ressort(t, t0, 300, 15);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: o }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(10,13,24,.55)', padding: '12px 26px', borderRadius: 40 }}>
        <svg width="34" height="44" viewBox="0 0 34 44" style={{ transform: `translateY(${(1 - pin) * -30}px) scale(${pin})` }}>
          <path d="M17 43 C 6 28 1 21 1 15 A 16 16 0 0 1 33 15 C 33 21 28 28 17 43 Z" fill={C.rouge} />
          <circle cx="17" cy="15" r="6" fill={C.creme} />
        </svg>
        <div style={{ fontFamily: POLICES.texte, fontWeight: 700, fontSize: 34, letterSpacing: 3, color: C.creme, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
          {texte.slice(0, n)}<span style={{ opacity: 0 }}>{texte.slice(n)}</span>
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ carte flottante générique
export const Carte: React.FC<{ x: number; y: number; t0: number; t1: number; largeur?: number; children: React.ReactNode; secousse?: number; fond?: string }> = ({ x, y, t0, t1, largeur = 520, children, secousse = 0, fond = C.creme }) => {
  const t = useT();
  if (t < t0 || t > t1 + 0.4) return null;
  const p = ressort(t, t0, 240, 16);
  const s = prog(t, t1, t1 + 0.35, E.entree);
  const dx = secousse ? Math.sin(t * 90) * secousse : 0;
  return (
    <div style={{ position: 'absolute', left: x - largeur / 2 + dx, top: y, width: largeur, transform: `translateY(${(1 - p) * -40 - s * 40}px) scale(${0.8 + 0.2 * p})`, opacity: Math.min(1, p * 1.4) * (1 - s), transformOrigin: 'top center' }}>
      <div style={{ background: fond, borderRadius: 26, padding: 26, boxShadow: '0 16px 0 rgba(10,13,24,.3)' }}>{children}</div>
    </div>
  );
};

// ------------------------------------------------------------------ jauge à aiguille
export const Jauge: React.FC<{ x: number; y: number; t0: number; t1: number; tMontee: [number, number]; max: number; valeur: number; unite: string; titre: string }> = ({ x, y, t0, t1, tMontee, max, valeur, unite, titre }) => {
  const t = useT();
  if (t < t0 || t > t1 + 0.4) return null;
  const o = fenetre(t, t0, t1 + 0.4, 0.25, 0.4);
  const p = ressort(t, t0, 220, 16);
  const v = anim(t, tMontee[0], tMontee[1], 0, valeur, E.sortie) + (t > tMontee[1] ? Math.sin(t * 23) * valeur * 0.015 : 0);
  const a = -180 + (v / max) * 180;
  const R = 150;
  const arc = (de: number, a2: number) => {
    const p1 = [R * Math.cos((de * Math.PI) / 180), R * Math.sin((de * Math.PI) / 180)];
    const p2 = [R * Math.cos((a2 * Math.PI) / 180), R * Math.sin((a2 * Math.PI) / 180)];
    return `M ${p1[0]} ${p1[1]} A ${R} ${R} 0 0 1 ${p2[0]} ${p2[1]}`;
  };
  return (
    <div style={{ position: 'absolute', left: x - 200, top: y, width: 400, opacity: o, transform: `scale(${0.75 + 0.25 * p})` }}>
      <svg width="400" height="250" viewBox="-200 -190 400 250">
        <path d={arc(-180, 0)} stroke="rgba(244,235,221,.16)" strokeWidth="30" fill="none" />
        <path d={arc(-180, -120)} stroke={C.menthe} strokeWidth="30" fill="none" />
        <path d={arc(-120, -60)} stroke={C.ambre} strokeWidth="30" fill="none" />
        <path d={arc(-60, 0)} stroke={C.rouge} strokeWidth="30" fill="none" />
        {Array.from({ length: 11 }).map((_, i) => {
          const ang = (-180 + i * 18) * (Math.PI / 180);
          return <line key={i} x1={Math.cos(ang) * (R - 34)} y1={Math.sin(ang) * (R - 34)} x2={Math.cos(ang) * (R - 50)} y2={Math.sin(ang) * (R - 50)} stroke={C.creme} strokeWidth="4" opacity=".6" />;
        })}
        <g transform={`rotate(${a})`}>
          <path d="M 0 -9 L 128 0 L 0 9 Z" fill={C.creme} />
        </g>
        <circle r="18" fill={C.creme} />
        <circle r="7" fill={C.encre} />
      </svg>
      <div style={{ position: 'absolute', top: 175, left: 0, right: 0, textAlign: 'center', fontFamily: POLICES.titre, fontWeight: 800, fontSize: 64, color: v > max * 0.66 ? C.rouge : C.creme, letterSpacing: -1 }}>
        {Math.round(v)}<span style={{ fontSize: 30, marginLeft: 8, color: C.creme, opacity: 0.8 }}>{unite}</span>
      </div>
      <div style={{ position: 'absolute', top: -46, left: 0, right: 0, textAlign: 'center', fontFamily: POLICES.texte, fontWeight: 700, fontSize: 28, letterSpacing: 4, color: C.creme, opacity: 0.85 }}>{titre}</div>
    </div>
  );
};

// ------------------------------------------------------------------ carte d'appareil (état)
export const Appareil: React.FC<{ y: number; t0: number; tPanne: number; t1: number; nom: string; enMarche: string; enPanne: string; icone: (panne: number) => React.ReactNode }> = ({ y, t0, tPanne, t1, nom, enMarche, enPanne, icone }) => {
  const t = useT();
  if (t < t0 || t > t1 + 0.4) return null;
  const p = ressort(t, t0, 230, 17);
  const panne = prog(t, tPanne, tPanne + 0.35, E.sortie);
  const tremble = t > tPanne - 0.6 && t < tPanne + 0.1 ? Math.sin(t * 95) * 6 : 0;
  const s = prog(t, t1, t1 + 0.35, E.entree);
  const led = panne > 0.5 ? C.rouge : C.menthe;
  const clignote = panne > 0.5 ? (Math.floor(t * 4) % 2 ? 1 : 0.35) : 1;
  return (
    <div style={{ position: 'absolute', left: 120 + tremble, width: 780, top: y, height: 230, transform: `translateX(${(1 - p) * -160}px)`, opacity: Math.min(1, p * 1.4) * (1 - s) }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 32, background: panne > 0.5 ? '#1A1F33' : C.ardoise, boxShadow: `0 14px 0 rgba(0,0,0,.35), inset 0 0 0 4px ${panne > 0.5 ? 'rgba(229,56,59,.55)' : 'rgba(94,211,181,.25)'}` }} />
      <div style={{ position: 'absolute', left: 26, top: 25, width: 180, height: 180, borderRadius: 26, background: C.encre, overflow: 'hidden' }}>
        <svg width="180" height="180" viewBox="0 0 180 180">{icone(panne)}</svg>
      </div>
      <div style={{ position: 'absolute', left: 240, top: 42, fontFamily: POLICES.titre, fontWeight: 800, fontSize: 58, color: C.creme, letterSpacing: -1 }}>{nom}</div>
      <div style={{ position: 'absolute', left: 242, top: 124, display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ width: 22, height: 22, borderRadius: 11, background: led, opacity: clignote, boxShadow: `0 0 18px ${led}` }} />
        <div style={{ fontFamily: POLICES.texte, fontWeight: 700, fontSize: 32, letterSpacing: 3, color: led }}>{panne > 0.5 ? enPanne : enMarche}</div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ annotation (trait + étiquette)
export const Annotation: React.FC<{ de: [number, number]; vers: [number, number]; texte: string; t0: number; t1: number; couleur?: string }> = ({ de, vers, texte, t0, t1, couleur = C.menthe }) => {
  const t = useT();
  if (t < t0 || t > t1 + 0.4) return null;
  const pl = prog(t, t0, t0 + 0.35, E.sortie);
  const pt = ressort(t, t0 + 0.25, 260, 17);
  const o = 1 - prog(t, t1, t1 + 0.35);
  const x = de[0] + (vers[0] - de[0]) * pl;
  const y = de[1] + (vers[1] - de[1]) * pl;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <svg width="1080" height="1920" style={{ position: 'absolute' }}>
        <circle cx={de[0]} cy={de[1]} r={10 * Math.min(1, pl * 3)} fill={couleur} />
        <line x1={de[0]} y1={de[1]} x2={x} y2={y} stroke={couleur} strokeWidth="5" strokeDasharray="4 12" strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: vers[0], top: vers[1], transform: `translate(-50%, -100%) translateY(-14px) scale(${pt})`, transformOrigin: 'bottom center', fontFamily: POLICES.texte, fontWeight: 800, fontSize: 38, letterSpacing: 2.5, color: couleur, whiteSpace: 'nowrap', textShadow: '0 0 18px rgba(10,13,24,.9)' }}>{texte}</div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ tampon
export const Tampon: React.FC<{ lignes: string[]; t0: number; t1: number; x?: number; y?: number; angle?: number }> = ({ lignes, t0, t1, x = 540, y = 560, angle = -8 }) => {
  const t = useT();
  if (t < t0 || t > t1) return null;
  const p = prog(t, t0, t0 + 0.14, E.entree);
  const s = 2.4 - 1.4 * p;
  const rebond = t > t0 + 0.14 ? 1 + Math.sin((t - t0 - 0.14) * 40) * 0.04 * Math.exp(-(t - t0 - 0.14) * 12) : 1;
  const o = Math.min(1, p * 2) * (1 - prog(t, t1 - 0.25, t1));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${angle}deg) scale(${s * rebond})`, opacity: o }}>
      <div style={{ border: `9px solid ${C.rouge}`, borderRadius: 18, padding: '14px 34px 18px', textAlign: 'center', color: C.rouge, fontFamily: POLICES.titre, fontWeight: 800, background: 'rgba(10,13,24,.35)', boxShadow: `0 0 40px rgba(229,56,59,.35)` }}>
        {lignes.map((l, i) => (
          <div key={i} style={{ fontSize: i === 0 ? 78 : 46, letterSpacing: i === 0 ? 2 : 6, lineHeight: 1.08, whiteSpace: 'nowrap' }}>{l}</div>
        ))}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ compteur
export const Compteur: React.FC<{ de: number; a: number; t0: number; t1: number; format?: (n: number) => string; style?: React.CSSProperties }> = ({ de, a, t0, t1, format = (n) => String(Math.round(n)), style }) => {
  const t = useT();
  return <span style={style}>{format(anim(t, t0, t1, de, a, E.sortie))}</span>;
};
