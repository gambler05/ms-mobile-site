// Décors vectoriels de l'ambiance « mer & phare » : ciel, nuages, mer en couches,
// grosse vague, falaise, phare avec faisceau tournant. Coordonnées monde :
// l'horizon est à y = 980, le phare à x = -330, le bateau vers x = 540.
import React from 'react';
import { AMBIANCES, C, mix } from '../systeme/theme';
import { Cam } from '../systeme/camera';
import { hasard } from '../systeme/temps';

const A = AMBIANCES.phare;
export const HORIZON = 980;
export const PHARE = { x: -330, sol: 603, lampe: { x: -330, y: 238 } };

const couleurCiel = (i: number, tempete: number, nuit: number) =>
  mix(mix(A.cielJour[i], A.cielTempete[i], tempete), A.cielNuit[i], nuit);

// ------------------------------------------------------------------ ciel
export const Ciel: React.FC<{ cam: Cam; tempete: number; nuit: number; id?: string }> = ({ cam, tempete, nuit, id = 'ciel' }) => {
  const w = 1080 / cam.zoom + 400;
  const h = 1920 / cam.zoom + 400;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1={-1000} x2="0" y2={HORIZON} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={couleurCiel(0, tempete, nuit)} />
          <stop offset="0.62" stopColor={couleurCiel(1, tempete, nuit)} />
          <stop offset="1" stopColor={couleurCiel(2, tempete, nuit)} />
        </linearGradient>
        <radialGradient id={`${id}-soleil`}>
          <stop offset="0" stopColor="#FFF4D6" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFF4D6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={cam.x - w / 2} y={cam.y - h / 2} width={w} height={h} fill={`url(#${id})`} />
      {tempete < 0.95 && nuit < 0.9 && (
        <g opacity={(1 - tempete) * (1 - nuit)}>
          <circle cx={960} cy={700} r={260} fill={`url(#${id}-soleil)`} />
          <circle cx={960} cy={700} r={74} fill="#FFF1D2" />
        </g>
      )}
    </g>
  );
};

// ------------------------------------------------------------------ nuages
const NUAGE = (x: number, y: number, s: number, couleur: string, o: number, key: number) => (
  <g key={key} transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <ellipse cx="0" cy="0" rx="150" ry="46" fill={couleur} />
    <circle cx="-60" cy="-20" r="55" fill={couleur} />
    <circle cx="20" cy="-42" r="72" fill={couleur} />
    <circle cx="90" cy="-14" r="48" fill={couleur} />
  </g>
);

export const Nuages: React.FC<{ t: number; tempete: number; nuit: number }> = ({ t, tempete, nuit }) => {
  const clair = mix('#FFF1E0', '#3A4260', tempete);
  const sombre = mix('#F6D8BE', '#232A40', tempete);
  const n = Math.round(6 + tempete * 12);
  const els: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const vitesse = 6 + hasard(i) * 14 + tempete * 50;
    const x = ((hasard(i * 3) * 3600 + t * vitesse) % 3600) - 1500;
    const y = 200 + hasard(i * 5) * 520 - tempete * 180;
    const s = 0.7 + hasard(i * 7) * 1.3 + tempete * 0.9;
    els.push(NUAGE(x, y, s, i % 2 ? clair : sombre, (0.55 + 0.4 * tempete) * (1 - nuit * 0.5), i));
  }
  // Banc orageux qui descend du haut du ciel.
  const bas = -700 + tempete * 900;
  let bord = `M -2600 -2000 L 3600 -2000 L 3600 ${bas}`;
  for (let x = 3600; x >= -2600; x -= 140) bord += ` Q ${x - 70} ${bas + 70 + hasard(x) * 60} ${x - 140} ${bas + (hasard(x + 1) - 0.5) * 40}`;
  bord += ' Z';
  return (
    <g>
      {els}
      {tempete > 0.05 && <path d={bord} fill={mix('#2A3150', '#0D111E', nuit)} opacity={Math.min(1, tempete * 1.3)} />}
    </g>
  );
};

// ------------------------------------------------------------------ mer
const COUCHES = 5;
const ycouche = (k: number) => HORIZON + k * k * 26 + k * 18;
const lambda = (k: number) => 190 + k * 110;

/** Hauteur de la surface de la couche k au point x (utile pour poser le bateau). */
export const hauteurVague = (k: number, x: number, t: number, agitation: number) => {
  const amp = (5 + 9 * k) * (0.35 + 2.4 * agitation);
  const w = (2 * Math.PI) / lambda(k);
  const v = 1.2 + agitation * 2.2;
  return ycouche(k) - amp * (Math.sin(x * w + t * v + k * 1.7) + 0.35 * Math.sin(x * w * 2.3 - t * v * 1.4 + k));
};

export const Mer: React.FC<{ t: number; agitation: number; nuit: number; couches: number[]; x0?: number; x1?: number }> = ({ t, agitation, nuit, couches, x0 = -2600, x1 = 3600 }) => {
  return (
    <g>
      {couches.map((k) => {
        const f = k / (COUCHES - 1);
        const cJour = mix(A.merJour[0], A.merJour[2], f);
        const cNuit = mix(A.merNuit[0], A.merNuit[2], f);
        const base = mix(cJour, mix(cNuit, '#2A3E5E', agitation * 0.25), nuit);
        let d = `M ${x0} ${hauteurVague(k, x0, t, agitation).toFixed(1)}`;
        for (let x = x0 + 30; x <= x1; x += 30) d += ` L ${x} ${hauteurVague(k, x, t, agitation).toFixed(1)}`;
        const crete = d;
        d += ` L ${x1} 4200 L ${x0} 4200 Z`;
        return (
          <g key={k}>
            <path d={d} fill={base} />
            <path d={crete} fill="none" stroke={mix('#BFE0FF', '#7F9CC4', nuit)} strokeWidth={3 + k * 1.5} opacity={0.25 + agitation * 0.5}
              strokeDasharray={agitation > 0.3 ? `${40 + k * 20} ${60 + k * 30}` : `${120 + k * 40} ${200}`} strokeDashoffset={-t * (40 + k * 25)} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};

// ------------------------------------------------------------------ grosse vague (4 m)
export const GrosseVague: React.FC<{ x: number; base: number; h: number; t: number; nuit: number; sens?: 1 | -1 }> = ({ x, base, h, t, nuit, sens = 1 }) => {
  if (h <= 0.01) return null;
  const H = 560 * h;
  const s = sens;
  const corps = `M ${x - 700 * s} ${base} C ${x - 360 * s} ${base} ${x - 260 * s} ${base - H * 0.55} ${x - 90 * s} ${base - H * 0.95}
    C ${x - 10 * s} ${base - H * 1.06} ${x + 110 * s} ${base - H * 1.02} ${x + 150 * s} ${base - H * 0.86}
    C ${x + 120 * s} ${base - H * 0.9} ${x + 70 * s} ${base - H * 0.82} ${x + 90 * s} ${base - H * 0.7}
    C ${x + 200 * s} ${base - H * 0.42} ${x + 400 * s} ${base} ${x + 760 * s} ${base} Z`;
  const ecume = `M ${x - 140 * s} ${base - H * 0.88} C ${x - 40 * s} ${base - H * 1.03} ${x + 90 * s} ${base - H * 1.02} ${x + 150 * s} ${base - H * 0.86}`;
  return (
    <g>
      <path d={corps} fill={mix('#2B5C96', '#16284A', nuit)} />
      <path d={corps} fill="none" stroke={mix('#5E93CF', '#2F4A78', nuit)} strokeWidth="10" opacity="0.6" />
      <path d={ecume} fill="none" stroke="#EAF4FF" strokeWidth="26" strokeLinecap="round" opacity={0.85} strokeDasharray="70 26" strokeDashoffset={-t * 120} />
      {Array.from({ length: 9 }).map((_, i) => (
        <circle key={i} cx={x + (-120 + i * 32) * s + Math.sin(t * 3 + i) * 10} cy={base - H * (0.98 + 0.08 * Math.sin(t * 5 + i * 2))} r={8 + (i % 3) * 5} fill="#EAF4FF" opacity="0.8" />
      ))}
    </g>
  );
};

// ------------------------------------------------------------------ falaise
export const Falaise: React.FC<{ nuit: number }> = ({ nuit }) => {
  const face = mix(A.falaiseJour[0], A.falaiseNuit[0], nuit);
  const ombre = mix(A.falaiseJour[1], A.falaiseNuit[1], nuit);
  const herbe = mix('#5E7F4E', '#1D2A22', nuit);
  return (
    <g>
      <path d="M -1300 610 L -950 600 L -700 588 L -520 618 L -420 598 L -250 604 L -150 640 L -60 700 L 10 780 L 40 880 L 72 1000 L 92 1150 L 124 1500 L -1300 1500 Z" fill={face} />
      <path d="M -150 640 L -60 700 L 10 780 L 40 880 L 72 1000 L 92 1150 L 124 1500 L -70 1500 L -110 1150 L -170 980 L -230 820 L -250 700 Z" fill={ombre} />
      <path d="M -1300 612 L -950 602 L -700 590 L -520 620 L -420 600 L -250 606 L -150 642 L -168 660 L -260 628 L -420 622 L -520 640 L -700 612 L -950 626 L -1300 636 Z" fill={herbe} />
      <path d="M -780 760 L -700 900 M -560 840 L -520 980 M -420 720 L -380 800" stroke={ombre} strokeWidth="10" strokeLinecap="round" opacity="0.7" />
      {/* rochers au pied de la falaise */}
      {[[150, 1010, 70], [250, 1032, 48], [70, 1048, 90], [330, 1045, 34]].map(([x, y, r], i) => (
        <g key={i}>
          <path d={`M ${x - r} ${y + 20} L ${x - r * 0.6} ${y - r * 0.6} L ${x + r * 0.1} ${y - r * 0.9} L ${x + r * 0.8} ${y - r * 0.3} L ${x + r} ${y + 20} Z`} fill={ombre} />
          <path d={`M ${x - r * 0.6} ${y - r * 0.6} L ${x + r * 0.1} ${y - r * 0.9} L ${x + r * 0.2} ${y + 10} L ${x - r * 0.4} ${y + 12} Z`} fill={face} opacity="0.6" />
        </g>
      ))}
    </g>
  );
};

// ------------------------------------------------------------------ phare
/**
 * allume : 0 → 1 (lampe) ; angle : rotation du faisceau en radians ;
 * casse : vitres brisées (phare abandonné) ; silhouette : 0 → 1 (quelqu'un dans la lanterne).
 */
export const Phare: React.FC<{ nuit: number; allume: number; angle: number; casse?: number; silhouette?: number; id?: string }> = ({ nuit, allume, angle, casse = 1, silhouette = 0, id = 'phare' }) => {
  const { x, sol } = PHARE;
  const L = PHARE.lampe;
  const creme = mix('#EDE3D2', '#5A5B70', nuit * 0.8);
  const ombre = mix('#CFC2AE', '#3A3B50', nuit * 0.8);
  const rouge = mix(C.rouge, '#6A1D2A', nuit * 0.7);
  const metal = mix('#3B4158', '#161A28', nuit);
  const vitre = mix(mix('#3D4A66', '#0B0F1C', nuit), '#FFF3C4', allume);
  const dx = Math.cos(angle);
  const vers = Math.sin(angle); // > 0 : le faisceau pointe vers nous
  const longueur = 2600 * Math.abs(dx);
  const ouverture = 150 + 90 * (1 - Math.abs(dx));
  const eblouissement = allume * Math.pow(Math.max(0, vers) * (1 - Math.abs(dx)), 2.2);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-faisceau`} x1={L.x} y1={L.y} x2={L.x + longueur * Math.sign(dx || 1)} y2={L.y} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFF0BE" stopOpacity={0.75 * allume} />
          <stop offset="0.5" stopColor="#FFE9A8" stopOpacity={0.25 * allume} />
          <stop offset="1" stopColor="#FFE9A8" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}-halo`}>
          <stop offset="0" stopColor="#FFF6D8" stopOpacity="1" />
          <stop offset="0.35" stopColor="#FFE9A8" stopOpacity="0.45" />
          <stop offset="1" stopColor="#FFE9A8" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* tour */}
      <path d={`M ${x - 85} ${sol} L ${x - 55} 300 L ${x + 55} 300 L ${x + 85} ${sol} Z`} fill={creme} />
      <path d={`M ${x + 15} ${sol} L ${x + 18} 300 L ${x + 55} 300 L ${x + 85} ${sol} Z`} fill={ombre} />
      <path d={`M ${x - 62} 382 L ${x - 58} 335 L ${x + 58} 335 L ${x + 62} 382 Z`} fill={rouge} />
      <path d={`M ${x - 14} ${sol} L ${x - 14} 566 A 14 14 0 0 1 ${x + 14} 566 L ${x + 14} ${sol} Z`} fill={metal} />
      <rect x={x - 9} y={460} width={18} height={30} rx={9} fill={metal} />
      {/* galerie */}
      <rect x={x - 88} y={292} width={176} height={16} rx={4} fill={metal} />
      {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={x - 84 + i * 20.5} y={268} width={4} height={26} fill={metal} />)}
      <rect x={x - 88} y={266} width={176} height={6} fill={metal} />
      {/* lanterne */}
      <rect x={x - 50} y={202} width={100} height={70} fill={vitre} />
      {silhouette > 0.01 && (
        <g opacity={silhouette}>
          <circle cx={x + 4} cy={224} r={13} fill="#141826" />
          <path d={`M ${x - 18} 272 L ${x - 12} 246 Q ${x + 4} 234 ${x + 20} 246 L ${x + 26} 272 Z`} fill="#141826" />
          <path d={`M ${x - 10} 240 Q ${x + 4} 250 ${x + 18} 240 L ${x + 34} 266 L ${x + 24} 269 L ${x + 12} 250 Z`} fill={C.rouge} />
        </g>
      )}
      {[-25, 0, 25].map((dxm) => <rect key={dxm} x={x + dxm - 2} y={202} width={4} height={70} fill={metal} />)}
      {casse > 0.5 && allume < 0.5 && (
        <path d={`M ${x - 46} 210 L ${x - 32} 236 L ${x - 40} 262 M ${x - 32} 236 L ${x - 14} 244 M ${x + 30} 206 L ${x + 38} 230 L ${x + 30} 250`} stroke={mix('#8090B0', '#3A4560', nuit)} strokeWidth="3" fill="none" />
      )}
      <path d={`M ${x - 58} 204 Q ${x} 140 ${x + 58} 204 Z`} fill={metal} />
      <circle cx={x} cy={146} r={9} fill={metal} />
      {/* lumière */}
      {allume > 0.01 && (
        <g style={{ mixBlendMode: 'screen' }}>
          <path d={`M ${L.x} ${L.y - 14} L ${L.x + longueur * Math.sign(dx || 1)} ${L.y - ouverture} L ${L.x + longueur * Math.sign(dx || 1)} ${L.y + ouverture} L ${L.x} ${L.y + 14} Z`} fill={`url(#${id}-faisceau)`} />
          <circle cx={L.x} cy={L.y} r={170 * allume} fill={`url(#${id}-halo)`} />
          <circle cx={L.x} cy={L.y} r={900 * eblouissement} fill={`url(#${id}-halo)`} opacity={eblouissement} />
        </g>
      )}
    </g>
  );
};
