// Visuels de marque rendus en images fixes : photo de profil, bannières, logo.
//   npx remotion still Marque-Avatar marque/avatar.png
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, POLICES } from '../systeme/theme';
import { Logo } from '../systeme/gabarits';

const Fond: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, ${C.marine} 0%, ${C.nuit} 55%, ${C.encre} 100%)` }}>
    {children}
  </AbsoluteFill>
);

// Boucle du fil rouge, motif de la marque (coordonnées 0–1000).
const FIL = 'M -50 620 C 90 620 180 600 240 530 C 300 460 280 350 205 360 C 120 372 130 510 250 565 C 410 640 760 610 1050 610';

export const Avatar: React.FC = () => (
  <Fond>
    <svg width="1080" height="1080" viewBox="0 0 1000 1000" style={{ position: 'absolute' }}>
      <path d={FIL} fill="none" stroke={C.rouge} strokeWidth="34" strokeLinecap="round" />
    </svg>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 270, textAlign: 'center', fontFamily: POLICES.titre, fontWeight: 800, color: C.creme, lineHeight: 0.86, letterSpacing: -10 }}>
      <div style={{ fontSize: 250 }}>FIL</div>
      <div style={{ fontSize: 190, marginTop: 175 }}>ROUGE</div>
    </div>
  </Fond>
);

export const BanniereYouTube: React.FC = () => (
  <Fond>
    <svg width="2560" height="1440" viewBox="0 0 2560 1440" style={{ position: 'absolute' }}>
      {/* Le fil arrive du bord gauche et se raccorde au départ du fil du logo. */}
      <path d="M -40 785 L 772 785" fill="none" stroke={C.rouge} strokeWidth="16.5" />
    </svg>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center' }}>
      <Logo echelle={1.5} />
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 850, textAlign: 'center', fontFamily: POLICES.texte, fontWeight: 700, fontSize: 44, color: C.creme, letterSpacing: 2 }}>
      Des histoires courtes qui ne vous lâchent pas · <span style={{ color: C.ambre }}>une nouvelle chaque soir</span>
    </div>
  </Fond>
);

export const CouvertureFacebook: React.FC = () => (
  <Fond>
    <svg width="1640" height="624" viewBox="0 0 1640 624" style={{ position: 'absolute' }}>
      <path d="M -40 350 L 414 350" fill="none" stroke={C.rouge} strokeWidth="13.2" />
    </svg>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', justifyContent: 'center' }}>
      <Logo echelle={1.2} />
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 430, textAlign: 'center', fontFamily: POLICES.texte, fontWeight: 700, fontSize: 34, color: C.creme, letterSpacing: 1.5 }}>
      Histoires originales en deux parties · Partie 1 le soir, la suite le lendemain
    </div>
  </Fond>
);

export const LogoSeul: React.FC = () => (
  <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.encre }}>
    <Logo echelle={2} />
  </AbsoluteFill>
);
