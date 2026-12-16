// Toutes les compositions du studio : épisodes, miniatures, visuels de marque.
import React from 'react';
import { Composition, Still } from 'remotion';
import './systeme/polices';
import { FPS, HAUTEUR, LARGEUR } from './systeme/theme';
import { CouvertureS01E01, DUREE_S01E01, S01E01 } from './episodes/S01E01';
import { Avatar, BanniereYouTube, CouvertureFacebook, LogoSeul } from './marque/Marque';

export const Racine: React.FC = () => (
  <>
    {/* Épisodes */}
    <Composition id="S01E01-le-phare-eteint-p1" component={S01E01} durationInFrames={DUREE_S01E01} fps={FPS} width={LARGEUR} height={HAUTEUR} />
    {/* Miniatures */}
    <Still id="S01E01-couverture" component={CouvertureS01E01} width={LARGEUR} height={HAUTEUR} defaultProps={{ partie: 1 }} />
    {/* Marque */}
    <Still id="Marque-Avatar" component={Avatar} width={1080} height={1080} />
    <Still id="Marque-Banniere-YouTube" component={BanniereYouTube} width={2560} height={1440} />
    <Still id="Marque-Couverture-Facebook" component={CouvertureFacebook} width={1640} height={624} />
    <Still id="Marque-Logo" component={LogoSeul} width={1800} height={600} />
  </>
);
