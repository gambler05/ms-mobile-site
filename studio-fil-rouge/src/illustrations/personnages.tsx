// Personnages vectoriels (style papier découpé, sans contour) : bateau avec Nora et Malo,
// gros plans de visages, main tenant la lampe. Chaque pose est pilotée par des paramètres 0 → 1.
import React from 'react';
import { C, mix } from '../systeme/theme';

const PEAU_NORA = '#E0A983';
const PEAU_MALO = '#C88A63';
const JAUNE = '#F2B93B';
const JAUNE_OMBRE = '#D99A22';
const BONNET = '#E06A3A';
const VESTE = '#2E3A5C';
const BARBE = '#4A3128';

// ------------------------------------------------------------------ bateau
export type PoseBateau = {
  nuit: number;
  noraPointe?: number; // 0 → 1 : bras tendu vers le haut à gauche
  maloBras?: number; // 0 → 1 : bras levé avec la lampe
  lampe?: number; // intensité du faisceau de la lampe de poche
  lampeAngle?: number; // degrés (−90 = vers le haut)
  lanterne?: number; // petite lampe du mât
  demiTour?: number; // 0 → 1 : le bateau se retourne (miroir)
  peur?: number;
};

export const Bateau: React.FC<{ x: number; y: number; angle: number; pose: PoseBateau; id?: string }> = ({ x, y, angle, pose, id = 'bateau' }) => {
  const { nuit, noraPointe = 0, maloBras = 0, lampe = 0, lampeAngle = -115, lanterne = 0, demiTour = 0, peur = 0 } = pose;
  const coque = mix('#F1E6D3', '#5E6178', nuit * 0.75);
  const coqueOmbre = mix('#D2C3AA', '#3E4158', nuit * 0.75);
  const rouge = mix(C.rouge, '#7A2230', nuit * 0.6);
  const sombre = mix('#2B3350', '#111526', nuit);
  const vitre = mix('#9CC9E8', '#25304A', nuit);
  const sx = Math.cos(demiTour * Math.PI); // 1 → −1 : retournement
  const tenue = (c: string) => mix(c, '#20263A', nuit * 0.55);
  const peau = (c: string) => mix(c, '#5B4A4A', nuit * 0.55);
  // bras de Malo
  const epaule = [14, -118];
  const main = [14 + 18 * (1 - maloBras) + 26 * maloBras, -78 * (1 - maloBras) - 192 * maloBras];
  // bras de Nora
  const epauleN = [-66, -92];
  const mainN = [-66 - 8 * (1 - noraPointe) - 62 * noraPointe, -70 * (1 - noraPointe) - 160 * noraPointe];
  const rad = (lampeAngle * Math.PI) / 180;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <defs>
        <linearGradient id={`${id}-cone`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFF4CC" stopOpacity="0.85" />
          <stop offset="1" stopColor="#FFF4CC" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}-halo`}>
          <stop offset="0" stopColor="#FFF4CC" stopOpacity="1" />
          <stop offset="1" stopColor="#FFF4CC" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g transform={`scale(${sx === 0 ? 0.001 : sx} 1)`}>
        {/* mât et lanterne */}
        <rect x="96" y="-214" width="7" height="100" fill={sombre} />
        {lanterne > 0.01 && <circle cx="100" cy="-214" r={60} fill={`url(#${id}-halo)`} opacity={lanterne * 0.8} />}
        <rect x="91" y="-226" width="18" height="18" rx="4" fill={mix(sombre, '#FFE7A0', lanterne)} />
        {/* cabine */}
        <path d="M 40 -46 L 46 -128 L 128 -128 L 136 -46 Z" fill={coque} />
        <rect x="58" y="-114" width="56" height="34" rx="6" fill={vitre} />
        <rect x="40" y="-134" width="100" height="12" rx="4" fill={rouge} />
        {/* Malo */}
        <g transform={`translate(0 ${peur * 4})`}>
          <path d="M -18 -46 L -14 -122 Q 0 -134 14 -134 Q 30 -134 38 -122 L 42 -46 Z" fill={tenue(VESTE)} />
          <circle cx="12" cy="-152" r="23" fill={peau(PEAU_MALO)} />
          <path d="M -11 -150 Q -10 -122 12 -120 Q 34 -122 35 -150 Q 30 -136 12 -136 Q -6 -136 -11 -150 Z" fill={BARBE} />
          <path d="M -12 -158 Q -10 -184 12 -186 Q 34 -184 36 -158 Z" fill={tenue(BONNET)} />
          <rect x="-14" y="-162" width="52" height="9" rx="4" fill={mix(tenue(BONNET), '#000', 0.2)} />
          <circle cx="5" cy="-151" r="2.6" fill={C.encre} />
          <circle cx="20" cy="-151" r="2.6" fill={C.encre} />
          <line x1={epaule[0]} y1={epaule[1]} x2={main[0]} y2={main[1]} stroke={tenue(VESTE)} strokeWidth="14" strokeLinecap="round" />
          <circle cx={main[0]} cy={main[1]} r="7.5" fill={peau(PEAU_MALO)} />
          {maloBras > 0.2 && (
            <g transform={`translate(${main[0]} ${main[1]}) rotate(${lampeAngle})`}>
              {lampe > 0.01 && <path d="M 10 -6 L 900 -170 L 900 170 L 10 6 Z" fill={`url(#${id}-cone)`} opacity={lampe} style={{ mixBlendMode: 'screen' }} />}
              <rect x="-10" y="-6" width="24" height="12" rx="3" fill="#3A3F52" />
              <rect x="12" y="-8" width="6" height="16" rx="2" fill={mix('#8A91A8', '#FFF4CC', lampe)} />
              {lampe > 0.01 && <circle cx="16" cy="0" r={46} fill={`url(#${id}-halo)`} opacity={lampe} />}
            </g>
          )}
        </g>
        {/* Nora */}
        <g>
          <path d="M -88 -46 L -82 -98 Q -66 -110 -50 -98 L -44 -46 Z" fill={tenue(JAUNE)} />
          <circle cx="-66" cy="-118" r="19" fill={tenue(JAUNE)} />
          <circle cx="-64" cy="-116" r="13.5" fill={peau(PEAU_NORA)} />
          <path d="M -77 -122 Q -64 -134 -51 -122 Q -58 -127 -64 -126 Q -72 -126 -77 -122 Z" fill="#5A3825" />
          <circle cx="-69" cy="-115" r="2.2" fill={C.encre} />
          <circle cx="-59" cy="-115" r="2.2" fill={C.encre} />
          <line x1={epauleN[0]} y1={epauleN[1]} x2={mainN[0]} y2={mainN[1]} stroke={tenue(JAUNE_OMBRE)} strokeWidth="10" strokeLinecap="round" />
          <circle cx={mainN[0]} cy={mainN[1]} r="5.5" fill={peau(PEAU_NORA)} />
        </g>
        {/* moteur hors-bord */}
        <rect x="-196" y="-92" width="34" height="44" rx="8" fill={sombre} />
        <rect x="-186" y="-50" width="12" height="70" fill={sombre} />
        {/* coque */}
        <path d="M -172 -48 L 176 -48 Q 162 18 116 36 L -128 36 Q -160 14 -172 -48 Z" fill={coque} />
        <path d="M -150 14 Q -130 30 -128 36 L 116 36 Q 140 26 156 4 Z" fill={coqueOmbre} />
        <path d="M -170 -36 L 174 -36 L 171 -24 L -167 -24 Z" fill={rouge} />
        <text x="-20" y="6" fontFamily="Rubik" fontWeight="800" fontSize="20" fill={mix('#2B3350', '#1A1F30', nuit)} opacity="0.4" textAnchor="middle">MARIE-NORA</text>
      </g>
    </g>
  );
};

// ------------------------------------------------------------------ gros plan : Nora
export const VisageNora: React.FC<{ surprise: number; lumiere: number; pointe: number; t: number }> = ({ surprise, lumiere, pointe, t }) => {
  const cligne = (t % 3.1) < 0.1 && surprise < 0.3 ? 0.15 : 1;
  const sourcils = -surprise * 26;
  const pupille = 14 + surprise * 3;
  const regard = [-surprise * 10, -surprise * 14];
  const peau = mix('#8F6A5A', PEAU_NORA, 0.35 + lumiere * 0.65);
  return (
    <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <radialGradient id="nora-lum" cx="0.15" cy="0.1" r="0.9">
          <stop offset="0" stopColor="#FFE7A6" stopOpacity={0.55 * lumiere} />
          <stop offset="1" stopColor="#FFE7A6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g transform="translate(540 960)">
        {/* corps / ciré */}
        <path d="M -330 560 Q -300 220 0 200 Q 300 220 330 560 Z" fill={mix('#6E5520', JAUNE, 0.4 + lumiere * 0.6)} />
        {/* capuche */}
        <path d="M -300 60 Q -320 -330 0 -360 Q 320 -330 300 60 Q 300 250 0 270 Q -300 250 -300 60 Z" fill={mix('#6E5520', JAUNE, 0.4 + lumiere * 0.6)} />
        <path d="M -232 40 Q -240 -250 0 -270 Q 240 -250 232 40 Q 230 200 0 215 Q -230 200 -232 40 Z" fill={peau} />
        <path d="M -232 -40 Q -220 -262 0 -272 Q 220 -262 232 -40 Q 150 -150 40 -150 Q 60 -190 0 -200 Q -120 -170 -232 -40 Z" fill="#5A3825" />
        {/* yeux */}
        {[-95, 95].map((ex) => (
          <g key={ex} transform={`translate(${ex} 0) scale(1 ${cligne})`}>
            <ellipse cx="0" cy="0" rx={42 + surprise * 8} ry={48 + surprise * 12} fill="#FBF6EE" />
            <circle cx={regard[0]} cy={regard[1]} r={pupille + 10} fill="#3A2A22" />
            <circle cx={regard[0]} cy={regard[1]} r={pupille} fill={C.encre} />
            <circle cx={regard[0] - 10} cy={regard[1] - 12} r={7 + lumiere * 7} fill="#FFFFFF" opacity={0.6 + lumiere * 0.4} />
          </g>
        ))}
        {[-95, 95].map((ex, i) => (
          <path key={ex} d={`M ${ex - 45} ${-78 + sourcils + (i ? 4 : 0)} Q ${ex} ${-100 + sourcils} ${ex + 45} ${-78 + sourcils}`} stroke="#4A2E20" strokeWidth="14" fill="none" strokeLinecap="round" />
        ))}
        {/* joues et bouche */}
        <ellipse cx="-150" cy="80" rx="34" ry="20" fill="#E98A7A" opacity="0.45" />
        <ellipse cx="150" cy="80" rx="34" ry="20" fill="#E98A7A" opacity="0.45" />
        <ellipse cx="0" cy={110} rx={26 + surprise * 8} ry={6 + surprise * 30} fill="#5A2A2A" />
        {/* gouttes de pluie sur la capuche */}
        {[[-250, -150], [220, -210], [-180, -290], [260, 0]].map(([gx, gy], i) => (
          <ellipse key={i} cx={gx} cy={gy + ((t * 60 + i * 37) % 40)} rx="7" ry="11" fill="#FFFFFF" opacity="0.35" />
        ))}
        <rect x="-540" y="-960" width="1080" height="1920" fill="url(#nora-lum)" style={{ mixBlendMode: 'screen' }} />
      </g>
      {/* bras qui montre « là-haut » */}
      {pointe > 0.01 && (
        <g transform={`translate(${1040 - pointe * 150} ${1980 - pointe * 960}) rotate(${-32})`}>
          <rect x="-48" y="-20" width="96" height="560" rx="44" fill={mix('#6E5520', JAUNE, 0.5 + lumiere * 0.5)} />
          <circle cx="0" cy="-30" r="46" fill={PEAU_NORA} />
          <rect x="-12" y="-120" width="26" height="90" rx="13" fill={PEAU_NORA} />
        </g>
      )}
    </svg>
  );
};

// ------------------------------------------------------------------ gros plan : Malo
export const VisageMalo: React.FC<{ inquietude: number; balayage: number; t: number }> = ({ inquietude, balayage, t }) => {
  const sourcils = inquietude;
  const peau = mix('#6B5048', PEAU_MALO, 0.45 + balayage * 0.55);
  const cligne = (t % 2.7) < 0.09 ? 0.15 : 1;
  return (
    <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}>
      <g transform="translate(540 980)">
        <path d="M -380 600 Q -340 230 0 210 Q 340 230 380 600 Z" fill={mix('#141A2C', VESTE, 0.6 + balayage * 0.4)} />
        <path d="M -250 40 Q -255 -250 0 -265 Q 255 -250 250 40 Q 245 240 0 255 Q -245 240 -250 40 Z" fill={peau} />
        {/* barbe */}
        <path d="M -252 0 Q -250 230 0 262 Q 250 230 252 0 Q 210 120 110 100 Q 40 60 0 80 Q -40 60 -110 100 Q -210 120 -252 0 Z" fill={BARBE} />
        <path d="M -60 120 Q 0 100 60 120" stroke="#2A1A15" strokeWidth={10} fill="none" strokeLinecap="round" />
        {/* bonnet */}
        <path d="M -268 -110 Q -260 -380 0 -390 Q 260 -380 268 -110 Z" fill={mix('#5A2A1E', BONNET, 0.5 + balayage * 0.5)} />
        <rect x="-280" y="-140" width="560" height="62" rx="26" fill={mix('#4A2218', '#C2552C', 0.5 + balayage * 0.5)} />
        {/* yeux */}
        {[-100, 100].map((ex) => (
          <g key={ex} transform={`translate(${ex} -20) scale(1 ${cligne * (1 - sourcils * 0.25)})`}>
            <ellipse rx="40" ry="34" fill="#F6EFE4" />
            <circle cx={-8} cy="-2" r="20" fill={C.encre} />
            <circle cx={-15} cy="-10" r={5 + balayage * 6} fill="#FFFFFF" opacity={0.5 + balayage * 0.5} />
          </g>
        ))}
        {/* sourcils : l'extrémité intérieure remonte avec l'inquiétude */}
        {[-100, 100].map((ex, i) => (
          <line key={ex} x1={ex - 52} y1={-84} x2={ex + 52} y2={-84} stroke="#2E1E18" strokeWidth="18" strokeLinecap="round"
            transform={`rotate(${sourcils * 15 * (i === 0 ? -1 : 1)} ${ex} -84)`} />
        ))}
        {/* rides d'inquiétude */}
        <path d="M -40 -170 Q 0 -180 40 -170" stroke="#8A5E48" strokeWidth="6" fill="none" opacity={sourcils * 0.8} />
        <path d="M -30 -150 Q 0 -158 30 -150" stroke="#8A5E48" strokeWidth="6" fill="none" opacity={sourcils * 0.8} />
      </g>
      {/* le faisceau du phare balaie son visage */}
      <rect x={-600 + ((t * 0.9) % 1) * 2400} y="0" width="420" height="1920" fill="#FFE9A8" opacity={0.22 * balayage} transform="skewX(-14)" style={{ mixBlendMode: 'screen' }} />
    </svg>
  );
};

// ------------------------------------------------------------------ gros plan : main + lampe
export const MainLampe: React.FC<{ allume: number; appui: number; t: number }> = ({ allume, appui }) => (
  <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}>
    <defs>
      <linearGradient id="cone-gp" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#FFF4CC" stopOpacity="0.9" />
        <stop offset="1" stopColor="#FFF4CC" stopOpacity="0" />
      </linearGradient>
      <radialGradient id="halo-gp">
        <stop offset="0" stopColor="#FFF4CC" stopOpacity="1" />
        <stop offset="1" stopColor="#FFF4CC" stopOpacity="0" />
      </radialGradient>
    </defs>
    <g transform="translate(380 1180) rotate(-58)">
      {allume > 0.01 && <path d="M 330 -60 L 1700 -520 L 1700 520 L 330 60 Z" fill="url(#cone-gp)" opacity={allume} style={{ mixBlendMode: 'screen' }} />}
      <rect x="-60" y="-62" width="330" height="124" rx="30" fill="#2F3448" />
      <rect x="250" y="-86" width="90" height="172" rx="22" fill="#3B4158" />
      <rect x="332" y="-74" width="18" height="148" rx="6" fill={mix('#8A91A8', '#FFF4CC', allume)} />
      <rect x="60" y={-86 + appui * 10} width="60" height="30" rx="10" fill={C.rouge} />
      {allume > 0.01 && <circle cx="345" cy="0" r={180} fill="url(#halo-gp)" opacity={allume} />}
      {/* main */}
      <path d="M -40 -96 Q 120 -120 190 -70 L 200 80 Q 100 130 -40 100 Z" fill={PEAU_MALO} />
      {[-50, -8, 34, 76].map((dy, i) => <rect key={i} x="40" y={dy} width="170" height="38" rx="19" fill={i % 2 ? '#B97C57' : PEAU_MALO} />)}
      <path d="M -400 -110 L -40 -110 L -40 110 L -400 110 Z" fill={VESTE} />
    </g>
  </svg>
);
