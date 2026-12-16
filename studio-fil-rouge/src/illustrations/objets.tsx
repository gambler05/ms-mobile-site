// Objets et schémas animés : icônes d'appareils, carte vue du dessus, boussole, morse.
import React from 'react';
import { C, POLICES, mix } from '../systeme/theme';
import { E, anim, hasard, prog, ressort } from '../systeme/temps';

// ------------------------------------------------------------------ icônes d'appareils (180 × 180)
export const IconeMoteur = (t: number, panne: number) => {
  const tremble = panne < 1 ? Math.sin(t * 70) * 3 * (1 - panne) : 0;
  const aiguille = -130 + (1 - panne) * (150 + Math.sin(t * 30) * 8);
  return (
    <g>
      <g transform={`translate(${tremble} 0)`}>
        <rect x="45" y="40" width="70" height="60" rx="14" fill={mix('#5A6380', '#3A3F52', panne)} />
        <rect x="70" y="100" width="20" height="50" fill={mix('#5A6380', '#3A3F52', panne)} />
        <path d="M 60 150 L 110 150 L 100 166 L 62 166 Z" fill={mix('#5A6380', '#3A3F52', panne)} />
      </g>
      {/* fumée quand il s'étouffe */}
      {[0, 1, 2].map((i) => {
        const k = ((t * 0.9 + i / 3) % 1);
        return panne > 0.05 && <circle key={i} cx={120 + k * 30} cy={50 - k * 40} r={8 + k * 16} fill="#9AA3B8" opacity={(1 - k) * 0.6 * Math.min(1, panne * 2)} />;
      })}
      {/* compte-tours */}
      <g transform="translate(140 140)">
        <circle r="30" fill={C.encre} stroke={mix(C.menthe, C.rouge, panne)} strokeWidth="5" />
        <line x1="0" y1="0" x2="22" y2="0" stroke={C.creme} strokeWidth="5" strokeLinecap="round" transform={`rotate(${aiguille})`} />
      </g>
    </g>
  );
};

export const IconeRadio = (t: number, panne: number) => {
  let d = 'M 30 110';
  for (let x = 30; x <= 150; x += 4) {
    const amp = (1 - panne) * (18 + hasard(Math.floor(t * 30) + x) * 22);
    d += ` L ${x} ${110 + (hasard(x * 7 + Math.floor(t * 24)) - 0.5) * amp * 2}`;
  }
  return (
    <g>
      <rect x="25" y="50" width="130" height="110" rx="16" fill="#3B4158" />
      <line x1="120" y1="50" x2="150" y2="14" stroke="#5A6380" strokeWidth="6" strokeLinecap="round" />
      <circle cx="150" cy="14" r="6" fill={mix(C.menthe, C.rouge, panne)} />
      <rect x="32" y="72" width="116" height="76" rx="8" fill={C.encre} />
      <path d={d} stroke={mix(C.menthe, '#5B6788', panne)} strokeWidth="3" fill="none" />
    </g>
  );
};

export const IconeGPS = (t: number, panne: number) => {
  const eteint = panne > 0.5;
  const bip = Math.floor(t * 3) % 2;
  return (
    <g>
      <rect x="30" y="20" width="120" height="150" rx="18" fill="#3B4158" />
      <rect x="40" y="32" width="100" height="112" rx="8" fill={eteint ? '#05070D' : '#1E3A5A'} />
      {!eteint && (
        <g>
          <path d="M 40 90 Q 70 70 90 96 Q 110 120 140 100" stroke="#3E6A92" strokeWidth="10" fill="none" />
          <path d="M 60 32 L 66 144 M 104 32 L 98 144" stroke="#2A4C70" strokeWidth="3" />
          <circle cx="90" cy="88" r={bip ? 11 : 7} fill={C.rouge} />
          <circle cx="90" cy="88" r="20" fill="none" stroke={C.rouge} strokeWidth="2" opacity={bip ? 0.6 : 0} />
        </g>
      )}
      {eteint && <text x="90" y="96" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="20" fill="#3A4258">AUCUN</text>}
      {eteint && <text x="90" y="118" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="20" fill="#3A4258">SIGNAL</text>}
      <circle cx="90" cy="157" r="7" fill={mix(C.menthe, C.rouge, panne)} />
    </g>
  );
};

// ------------------------------------------------------------------ carte vue du dessus
export const CarteDerive: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0, t1 }) => {
  const p = prog(t, t0, t1, E.douce);
  const bateau: [number, number] = [anim(t, t0, t1 + 1, 640, 470), anim(t, t0, t1 + 1, 1250, 800)];
  const distance = Math.round(anim(t, t0, t1, 300, 120, E.douce));
  const lignes: React.ReactNode[] = [];
  for (let i = 0; i < 14; i++) {
    const y = 180 + i * 120;
    let d = `M -40 ${y}`;
    for (let x = -40; x <= 1120; x += 40) d += ` L ${x} ${y + Math.sin(x / 90 + i) * 10}`;
    lignes.push(<path key={i} d={d} stroke="#1D3156" strokeWidth="4" fill="none" />);
  }
  const fleches: React.ReactNode[] = [];
  for (let i = 0; i < 9; i++) {
    const x = 180 + (i % 3) * 280 + (i > 2 ? 60 : 0);
    const y = 820 + Math.floor(i / 3) * 300;
    const k = (t * 0.8 + i * 0.27) % 1;
    fleches.push(
      <g key={i} transform={`translate(${x - k * 60} ${y - k * 120}) rotate(-62)`} opacity={Math.sin(k * Math.PI) * 0.8}>
        <path d="M 0 0 L 70 0 M 52 -16 L 70 0 L 52 16" stroke={C.menthe} strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>,
    );
  }
  const rochers = [[300, 640, 60], [380, 590, 44], [230, 700, 38], [460, 640, 30], [160, 610, 52]];
  const trajet = `M 640 1250 C 600 1100 540 950 400 690`;
  const ecran = ressort(t, t0, 200, 18);
  return (
    <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}>
      <rect width="1080" height="1920" fill="#0C1A33" />
      {lignes}
      {/* grille de carte */}
      {Array.from({ length: 6 }).map((_, i) => <line key={`v${i}`} x1={i * 216} y1="0" x2={i * 216} y2="1920" stroke="#24385E" strokeWidth="2" strokeDasharray="10 14" />)}
      {Array.from({ length: 10 }).map((_, i) => <line key={`h${i}`} x1="0" y1={i * 216} x2="1080" y2={i * 216} stroke="#24385E" strokeWidth="2" strokeDasharray="10 14" />)}
      {/* côte et rochers */}
      <path d="M -20 -20 L 1100 -20 L 1100 300 Q 900 360 760 330 Q 600 300 520 420 Q 420 520 260 470 Q 120 430 -20 520 Z" fill="#2A2438" />
      {rochers.map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r + 18 + Math.sin(t * 4 + i) * 6} fill="none" stroke="#DDEBFF" strokeWidth="5" opacity="0.5" />
          <path d={`M ${x - r} ${y} L ${x - r * 0.4} ${y - r} L ${x + r * 0.6} ${y - r * 0.8} L ${x + r} ${y + r * 0.2} L ${x + r * 0.2} ${y + r} L ${x - r * 0.7} ${y + r * 0.7} Z`} fill="#4A3B52" />
        </g>
      ))}
      {fleches}
      {/* trajectoire de dérive = le fil rouge */}
      <path d={trajet} stroke={C.rouge} strokeWidth="10" fill="none" strokeDasharray="4 22" strokeLinecap="round" opacity={p > 0 ? 1 : 0} pathLength={1} />
      <path d={trajet} stroke={C.rouge} strokeWidth="14" fill="none" strokeLinecap="round" pathLength={1000} strokeDasharray="1000 1000" strokeDashoffset={1000 * (1 - p)} />
      {/* bateau vu du dessus */}
      <g transform={`translate(${bateau[0]} ${bateau[1]}) rotate(-25) scale(${ecran})`}>
        <path d="M 0 -60 Q 34 -20 30 50 L -30 50 Q -34 -20 0 -60 Z" fill={C.creme} />
        <rect x="-18" y="-6" width="36" height="34" rx="6" fill={C.rouge} />
        <circle r={70 + ((t * 60) % 60)} fill="none" stroke={C.creme} strokeWidth="3" opacity={1 - ((t * 60) % 60) / 60} />
      </g>
      {/* distance */}
      <g transform="translate(540 1030)" opacity={prog(t, t0 + 0.3, t0 + 0.6)}>
        <rect x="-230" y="-58" width="460" height="104" rx="52" fill="rgba(10,13,24,.75)" />
        <text x="0" y="12" textAnchor="middle" fontFamily={POLICES.titre} fontWeight="800" fontSize="54" fill={distance < 180 ? C.rouge : C.creme}>ROCHERS · {distance} m</text>
      </g>
    </svg>
  );
};

// ------------------------------------------------------------------ boussole affolée
export const Boussole: React.FC<{ t: number; t0: number; t1: number; x: number; y: number }> = ({ t, t0, t1, x, y }) => {
  if (t < t0 || t > t1 + 0.4) return null;
  const p = ressort(t, t0, 220, 16);
  const o = 1 - prog(t, t1, t1 + 0.35);
  const angle = Math.sin(t * 5.3) * 140 + Math.sin(t * 13.1) * 40;
  return (
    <svg width="300" height="300" viewBox="-150 -150 300 300" style={{ position: 'absolute', left: x - 150, top: y - 150, opacity: o, transform: `scale(${p})` }}>
      <circle r="130" fill="rgba(10,13,24,.7)" stroke={C.creme} strokeWidth="8" />
      {['N', 'E', 'S', 'O'].map((l, i) => (
        <text key={l} x={Math.sin((i * Math.PI) / 2) * 96} y={-Math.cos((i * Math.PI) / 2) * 96 + 14} textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="38" fill={C.creme} opacity="0.85">{l}</text>
      ))}
      <g transform={`rotate(${angle})`}>
        <path d="M 0 -80 L 16 0 L -16 0 Z" fill={C.rouge} />
        <path d="M 0 80 L 16 0 L -16 0 Z" fill={C.creme} />
      </g>
      <circle r="10" fill={C.encre} />
      <text x="0" y="200" />
    </svg>
  );
};

// ------------------------------------------------------------------ morse (· · · — — — · · ·)
export const Morse: React.FC<{ t: number; signaux: Array<{ a: number; long: boolean }>; y: number; fusion: number; t1: number }> = ({ t, signaux, y, fusion, t1 }) => {
  if (t < signaux[0].a - 0.1 || t > t1) return null;
  const o = 1 - prog(t, t1 - 0.4, t1);
  const largeurs = signaux.map((s) => (s.long ? 74 : 30));
  const total = largeurs.reduce((a, b) => a + b, 0) + (signaux.length - 1) * 22;
  let x = 540 - total / 2;
  const lettres = ['S', 'O', 'S'];
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: o }}>
      <svg width="1080" height="1920" style={{ position: 'absolute' }}>
        {signaux.map((s, i) => {
          const w = largeurs[i];
          const cx = x;
          x += w + 22;
          const p = ressort(t, s.a, 400, 20);
          if (p <= 0) return null;
          const groupe = Math.floor(i / 3);
          const cible = 540 + (groupe - 1) * 250;
          const gx = cx + (cible - (cx + w / 2)) * fusion;
          return (
            <rect key={i} x={gx} y={y - 15} width={w} height={30} rx={15} fill={C.creme} opacity={1 - fusion}
              transform={`scale(${p})`} style={{ transformOrigin: `${cx + w / 2}px ${y}px` }} />
          );
        })}
        {fusion > 0 && <line x1={540 - 380} y1={y + 120} x2={540 - 380 + 760 * fusion} y2={y + 120} stroke={C.rouge} strokeWidth="10" strokeLinecap="round" />}
      </svg>
      {fusion > 0 && (
        <div style={{ position: 'absolute', top: y - 110, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 70 }}>
          {lettres.map((l, i) => (
            <div key={i} style={{ fontFamily: POLICES.titre, fontWeight: 800, fontSize: 230, lineHeight: 1, color: C.creme, transform: `scale(${0.4 + 0.6 * fusion})`, opacity: fusion, textShadow: `0 0 60px rgba(255,233,168,${0.6 * fusion})` }}>{l}</div>
          ))}
        </div>
      )}
    </div>
  );
};
