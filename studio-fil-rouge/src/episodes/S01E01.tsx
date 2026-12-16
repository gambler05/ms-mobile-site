// Pilote — « Le Phare éteint », partie 1/2.
// Chaque instant est accroché à un mot de la voix off (M('beat', 'mot')) : si l'on
// régénère la voix, l'animation et les sons se recalent tout seuls.
import React from 'react';
import { AbsoluteFill, Audio, staticFile } from 'remotion';
import minutage from './s01e01.minutage.json';
import { C, FPS } from '../systeme/theme';
import { E, Minutage, anim, cles, fenetre, lecteur, prog, useT } from '../systeme/temps';
import { Cam, Couche, Monde, camera, secouer, versEcran } from '../systeme/camera';
import { Eclairs, Flash, Grain, Montage, Piste, Pluie, Son, Spot, Vignette } from '../systeme/effets';
import { Annotation, Appareil, Carte, Etiquette, Jauge, Lieu, SousTitres, Tampon, TraitPointille } from '../systeme/ui';
import { FinEpisode, MotChoc, TitreEpisode } from '../systeme/gabarits';
import { Ciel, Falaise, GrosseVague, Mer, Nuages, PHARE, Phare, hauteurVague } from '../illustrations/decor';
import { Bateau, MainLampe, PoseBateau, VisageMalo, VisageNora } from '../illustrations/personnages';
import { Boussole, CarteDerive, IconeGPS, IconeMoteur, IconeRadio, Morse } from '../illustrations/objets';

const m = minutage as Minutage;
const { B, M } = lecteur(m);
export const FIN_S01E01 = m.duree + 2.4;
export const DUREE_S01E01 = Math.ceil(FIN_S01E01 * FPS);

// ------------------------------------------------------------------ repères temporels
const T = {
  lumiere: M('hook1', 'lumière'), deux: M('hook1', 'deux'),
  probleme: M('hook2', 'problème'), eteint: M('hook2', 'éteint'), vingt: M('hook2', 'vingt'),
  finHook: B('hook2').fin + 0.12,
  nora: M('intro', 'nora'), pere: M('intro', 'père'), malo: M('intro', 'malo'), large: M('intro', 'large'), bretagne: M('intro', 'bretagne'),
  meteo: M('meteo', 'météo'), calme: M('meteo', 'calme'),
  mais: M('ciel', 'mais'), dixhuit: M('ciel', 'dix-huit'), noir: M('ciel', 'noir'),
  rafales: M('tempete', 'rafales'), quatreVingtDix: M('tempete', 'quatre-vingt-dix'), vagues: M('tempete', 'vagues'), metres: M('tempete', 'mètres'),
  demiTour: M('demitour', 'demi-tour'), tropTard: M('demitour', 'trop'),
  vague: M('vague', 'vague'), frappe: M('vague', 'frappe'), moteur: M('vague', 'moteur'), arrete: M('vague', "s'arrête"),
  radio: M('panne', 'radio'), tait: M('panne', 'tait'), gps: M('panne', 'gps'), sEteint: M('panne', "s'éteint"),
  nuit: M('noir', 'nuit'), plus: M('noir', 'plus'),
  courant: M('derive', 'courant'), rochers: M('derive', 'rochers'),
  attrape: M('lampe', 'attrape'), lampe: M('lampe', 'lampe'), envoie: M('lampe', 'envoie'),
  courts1: M('lampe', 11), longs: M('lampe', 13), courts2: M('lampe', 15), // « trois » ×3
  sos: B('sos').debut, personne: B('silence').debut,
  crie: M('cri', 'crie'), papa: M('cri', 'papa'), lahaut: M('cri', 'là-haut'),
  falaise: M('allume', 'falaise'), lumiere2: M('allume', 'lumière'), sallumer: M('allume', "s'allumer"), phare: M('allume', 'phare'),
  sauf: B('twist').debut, eteint2: M('twist', 'éteint'), vingt2: M('twist', 'vingt'), finTwist: B('twist').fin,
  suite: B('suite').debut,
};
// Signaux morse : trois courts, trois longs, trois courts.
const SIGNAUX = [
  ...[0, 0.2, 0.4].map((d) => ({ a: T.courts1 + d, long: false })),
  ...[0, 0.34, 0.68].map((d) => ({ a: T.longs + d, long: true })),
  ...[0, 0.2, 0.4].map((d) => ({ a: Math.max(T.courts2 + 0.05, T.longs + 1.04) + d, long: false })),
];
const lampeMorse = (t: number) => {
  if (t < SIGNAUX[0].a - 0.05) return 1;
  if (t > SIGNAUX[8].a + 0.35) return 1;
  return SIGNAUX.some((s) => t >= s.a && t < s.a + (s.long ? 0.24 : 0.1)) ? 1 : 0;
};

// ------------------------------------------------------------------ météo du monde (calme → tempête)
const meteo = (t: number) => ({
  tempete: t < T.finHook ? 1 : cles(t, [[T.mais - 0.3, 0], [T.noir + 0.6, 1]]),
  nuit: t < T.finHook ? 1 : cles(t, [[T.mais, 0], [T.noir + 0.8, 0.55], [T.frappe, 0.75], [T.nuit, 1]]),
  agitation: t < T.finHook ? 0.85 : cles(t, [[T.mais, 0.12], [T.noir, 0.45], [T.metres, 1]]),
  pluie: t < T.finHook ? 0.75 : cles(t, [[T.noir - 0.3, 0], [T.rafales + 0.5, 0.65], [T.metres, 1]]),
});

const BATEAU_X = 540;
const poseBateau = (t: number, agitation: number, x = BATEAU_X) => {
  const y = hauteurVague(2, x, t, agitation) + 6;
  const pente = (hauteurVague(2, x + 70, t, agitation) - hauteurVague(2, x - 70, t, agitation)) / 140;
  return { y, angle: (Math.atan(pente) * 180) / Math.PI * 0.8 + Math.sin(t * 2.1) * (1 + agitation * 4) };
};

/** Le monde mer + phare, dessiné pour une caméra et un instant. */
const MondeMer: React.FC<{ t: number; cam: Cam; prec?: Cam; phare: { allume: number; angle: number; silhouette?: number }; bateau?: Partial<PoseBateau> & { x?: number; visible?: boolean; inclinaison?: number }; extra?: (cam: Cam) => React.ReactNode; vague?: { x: number; h: number; sens?: 1 | -1 }; regle?: number }> = ({ t, cam, prec, phare, bateau = {}, extra, vague, regle = 0 }) => {
  const w = meteo(t);
  const bx = bateau.x ?? BATEAU_X;
  const pb = poseBateau(t, w.agitation, bx);
  return (
    <Monde cam={cam} precedente={prec}>
      <Ciel cam={cam} tempete={w.tempete} nuit={w.nuit} />
      <Couche cam={cam} p={0.35}><Nuages t={t} tempete={w.tempete} nuit={w.nuit} /></Couche>
      <Mer t={t} agitation={w.agitation} nuit={w.nuit} couches={[0, 1]} />
      <Falaise nuit={w.nuit} />
      <Phare nuit={w.nuit} allume={phare.allume} angle={phare.angle} silhouette={phare.silhouette} />
      <Mer t={t} agitation={w.agitation} nuit={w.nuit} couches={[2]} />
      {vague && <GrosseVague x={vague.x} base={1130} h={vague.h} t={t} nuit={w.nuit} sens={vague.sens} />}
      {regle > 0 && vague && <Regle x={vague.x + 330} base={1130} h={vague.h} p={regle} />}
      {bateau.visible !== false && <Bateau x={bx} y={pb.y} angle={pb.angle + (bateau.inclinaison ?? 0)} pose={{ nuit: w.nuit, ...bateau }} />}
      <Mer t={t} agitation={w.agitation} nuit={w.nuit} couches={[3, 4]} />
      {extra?.(cam)}
    </Monde>
  );
};

/** Règle graduée « 4 mètres » à côté de la grosse vague. */
const Regle: React.FC<{ x: number; base: number; h: number; p: number }> = ({ x, base, h, p }) => {
  const H = 560 * h;
  return (
    <g opacity={p}>
      <line x1={x} y1={base} x2={x} y2={base - H} stroke={C.creme} strokeWidth="8" strokeLinecap="round" />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <line x1={x - 22} y1={base - (H * i) / 4} x2={x + 22} y2={base - (H * i) / 4} stroke={C.creme} strokeWidth="6" />
          {i > 0 && <text x={x + 36} y={base - (H * i) / 4 + 14} fontFamily="Rubik" fontWeight="800" fontSize="40" fill={i === 4 ? C.ambre : C.creme}>{i} m</text>}
        </g>
      ))}
    </g>
  );
};

// ------------------------------------------------------------------ plans
const angleHook = (t: number) => 0.9 + t * 1.25;
const allumeHook = (t: number) => {
  if (t < 0.7) return anim(t, 0.05, 0.7, 0, 1, E.entree);
  if (t > T.probleme && t < T.probleme + 0.7) return [1, 0.2, 0.9, 0.1, 0.8, 0.3, 1][Math.floor((t - T.probleme) * 10) % 7];
  if (t > T.eteint - 0.25) return t > T.eteint + 0.05 ? 0 : [1, 0.1, 0.7, 0][Math.floor((t - T.eteint + 0.25) * 14) % 4];
  return 1;
};
const camHook = (t: number) => secouer(camera(t, [
  [0, { x: -330, y: 238, zoom: 2.4 }],
  [2.4, { x: 130, y: 640, zoom: 0.84 }],
  [T.eteint - 0.4, { x: 150, y: 660, zoom: 0.8 }],
  [T.finHook, { x: -330, y: 330, zoom: 1.7 }],
]), t, 3);

const PlanAccroche: React.FC = () => {
  const t = useT();
  const cam = camHook(t);
  const [bx, by] = versEcran(cam, BATEAU_X, 1060);
  const anneau = fenetre(t, T.deux - 0.1, T.probleme, 0.2, 0.3);
  return (
    <AbsoluteFill>
      <MondeMer t={t} cam={cam} prec={camHook(t - 1 / FPS)} phare={{ allume: allumeHook(t), angle: angleHook(t) }} bateau={{ lanterne: 1 }} />
      <Pluie intensite={0.7} />
      <Eclairs instants={[0.55, T.probleme]} />
      <svg width="1080" height="1920" style={{ position: 'absolute' }}>
        {anneau > 0 && <circle cx={bx} cy={by} r={110 + (1 - anneau) * 60} fill="none" stroke={C.menthe} strokeWidth="6" strokeDasharray="12 14" opacity={anneau} />}
      </svg>
      <Vignette force={0.7} />
      <MotChoc texte={`${Math.round(anim(t, T.vingt - 0.1, T.vingt + 0.35, 0, 20, E.sortie))} ANS`} t0={T.vingt - 0.12} t1={T.finHook - 0.1} y={360} couleur={C.creme} taille={170} />
    </AbsoluteFill>
  );
};

const camJour = (t: number) => {
  const c = camera(t, [
    [T.finHook, { x: 540, y: 1070, zoom: 1.2 }],
    [T.nora + 0.6, { x: 490, y: 1092, zoom: 2.5 }],
    [T.pere, { x: 497, y: 1090, zoom: 2.55 }],
    [T.malo + 0.3, { x: 560, y: 1085, zoom: 2.35 }],
    [T.large - 0.1, { x: 560, y: 1084, zoom: 2.3 }],
    [T.bretagne + 0.9, { x: 110, y: 900, zoom: 0.72 }],
    [T.calme + 0.8, { x: 260, y: 930, zoom: 0.82 }],
    [T.noir, { x: 520, y: 1050, zoom: 1.0 }],
    [T.vagues - 0.2, { x: 560, y: 1060, zoom: 1.05 }],
    [T.metres + 0.3, { x: 700, y: 980, zoom: 0.78 }],
    [T.demiTour - 0.1, { x: 560, y: 1066, zoom: 1.15 }],
    [T.tropTard - 0.05, { x: 560, y: 1070, zoom: 1.2 }],
    [T.tropTard + 0.25, { x: 560, y: 1080, zoom: 1.5 }],
    [T.vague, { x: 600, y: 1030, zoom: 1.0 }],
    [T.frappe + 0.6, { x: 560, y: 1075, zoom: 1.35 }],
  ]);
  const choc = Math.max(0, 1 - Math.abs(t - T.tropTard - 0.1) * 2.5) * 22 + Math.max(0, 1 - Math.abs(t - T.frappe - 0.5) * 2) * 30;
  return secouer(c, t, meteo(t).agitation * 7 + choc);
};

const PlanJourTempete: React.FC = () => {
  const t = useT();
  const cam = camJour(t);
  const w = meteo(t);
  const vagueH = t < T.demiTour ? cles(t, [[T.vagues - 0.2, 0], [T.metres + 0.1, 1], [T.demiTour - 0.4, 1], [T.demiTour, 0]]) : cles(t, [[T.tropTard - 0.3, 0], [T.tropTard + 0.3, 0.8], [T.vague, 0.9], [T.frappe + 0.45, 1.35]]);
  const vagueX = t < T.demiTour ? 900 : cles(t, [[T.tropTard - 0.3, 1000], [T.frappe + 0.5, 640]]);
  const demi = prog(t, T.demiTour - 0.1, T.demiTour + 0.6, E.douce);
  return (
    <AbsoluteFill>
      <MondeMer t={t} cam={cam} prec={camJour(t - 1 / FPS)} phare={{ allume: 0, angle: 0 }}
        bateau={{ demiTour: demi, peur: prog(t, T.tropTard, T.tropTard + 0.3), lanterne: prog(t, T.noir, T.noir + 1), inclinaison: cles(t, [[T.frappe + 0.2, 0], [T.frappe + 0.6, -24], [T.frappe + 1.0, -12]]) }}
        vague={{ x: vagueX, h: vagueH, sens: t < T.demiTour ? -1 : -1 }} regle={t < T.demiTour ? fenetre(t, T.quatreVingtDix + 1.8, T.demiTour - 0.3, 0.3, 0.3) * prog(t, T.vagues, T.vagues + 0.3) : 0}
        extra={() => (
          <g>
            <TraitPointille d={`M 700 900 C 640 780 470 780 400 880`} t0={T.demiTour - 0.1} t1={T.demiTour + 0.6} epaisseur={12} />
          </g>
        )} />
      <Pluie intensite={w.pluie} angle={10 + w.agitation * 12} />
      <Eclairs instants={[T.noir, T.tropTard, T.frappe + 0.45]} />
      <Flash a={T.frappe + 0.5} duree={0.5} couleur="#EAF4FF" max={0.75} />
      <Vignette force={0.25 + w.nuit * 0.45} />
      {/* titre de l'épisode */}
      <TitreEpisode titre="LE PHARE ÉTEINT" partie={1} parties={2} t0={T.finHook + 0.05} t1={T.nora + 2.0} />
      {/* présentations */}
      <Etiquette nom="NORA" detail="12 ans" x={150} y={1450 - 820} t0={T.nora + 0.15} t1={T.pere - 0.15} />
      <Etiquette nom="MALO" detail="son père, marin-pêcheur" x={930} y={1450 - 820} t0={T.malo} t1={T.large + 0.3} aligne="droite" />
      <Lieu texte="Pointe de Kerlann · Bretagne" t0={T.large - 0.05} t1={T.mais - 0.2} />
      {/* météo annoncée… puis démentie */}
      <Carte x={540} y={410} t0={T.meteo - 0.1} t1={T.noir + 0.3} largeur={600} secousse={t > T.mais - 0.1 && t < T.mais + 0.4 ? 8 : 0} fond={t > T.mais + 0.05 ? '#2B1A22' : C.creme}>
        {t < T.mais + 0.05 ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
            <svg width="110" height="110" viewBox="-55 -55 110 110">
              {Array.from({ length: 8 }).map((_, i) => <line key={i} x1="0" y1="-34" x2="0" y2="-50" stroke={C.ambre} strokeWidth="8" strokeLinecap="round" transform={`rotate(${i * 45 + t * 30})`} />)}
              <circle r="24" fill={C.ambre} />
            </svg>
            <div>
              <div style={{ fontFamily: 'Rubik', fontWeight: 700, fontSize: 26, letterSpacing: 3, color: C.brume }}>MÉTÉO MARINE</div>
              <div style={{ fontFamily: 'Bricolage Grotesque', fontWeight: 800, fontSize: 56, color: C.encre, lineHeight: 1.05 }}>Mer calme</div>
              <div style={{ fontFamily: 'Rubik', fontWeight: 700, fontSize: 28, color: '#2F8F76' }}>✓ vent 10 km/h</div>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
            <svg width="110" height="110" viewBox="-55 -55 110 110">
              <path d="M -40 10 Q -40 -20 -10 -22 Q 0 -44 24 -34 Q 44 -30 42 -6 Q 52 10 36 18 L -30 18 Q -42 18 -40 10 Z" fill="#9AA3B8" />
              <path d="M 4 14 L -10 40 L 4 36 L -4 56 L 20 26 L 6 28 L 16 14 Z" fill={C.ambre} />
            </svg>
            <div>
              <div style={{ fontFamily: 'Rubik', fontWeight: 700, fontSize: 26, letterSpacing: 3, color: C.rouge }}>ALERTE</div>
              <div style={{ fontFamily: 'Bricolage Grotesque', fontWeight: 800, fontSize: 56, color: C.creme, lineHeight: 1.05 }}>Tempête</div>
              <div style={{ fontFamily: 'Rubik', fontWeight: 800, fontSize: 40, color: C.creme }}>18 h 00</div>
            </div>
          </div>
        )}
      </Carte>
      <Jauge x={540} y={380} t0={T.rafales - 0.1} t1={T.vagues - 0.1} tMontee={[T.quatreVingtDix - 0.3, T.quatreVingtDix + 0.7]} max={120} valeur={90} unite="km/h" titre="RAFALES" />
    </AbsoluteFill>
  );
};

const PlanTableau: React.FC = () => {
  const t = useT();
  const roulis = Math.sin(t * 1.4) * 2.2;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, #1E2A48 0%, ${C.nuit} 60%, ${C.encre} 100%)` }}>
      <AbsoluteFill style={{ transform: `rotate(${roulis}deg) scale(1.04)` }}>
        <Appareil y={360} t0={T.moteur - 0.25} tPanne={T.arrete + 0.25} t1={B('panne').fin + 0.6} nom="MOTEUR" enMarche="EN MARCHE" enPanne="À L'ARRÊT" icone={(p) => IconeMoteur(t, p)} />
        <Appareil y={630} t0={T.radio - 0.2} tPanne={T.tait} t1={B('panne').fin + 0.6} nom="RADIO VHF" enMarche="CANAL 16" enPanne="MUETTE" icone={(p) => IconeRadio(t, p)} />
        <Appareil y={900} t0={T.gps - 0.25} tPanne={T.sEteint} t1={B('panne').fin + 0.6} nom="GPS" enMarche="POSITION OK" enPanne="ÉTEINT" icone={(p) => IconeGPS(t, p)} />
      </AbsoluteFill>
      <Pluie intensite={0.45} angle={4} graine={9} />
      <Eclairs instants={[T.tait + 0.3]} />
      <Vignette force={0.55} />
    </AbsoluteFill>
  );
};

const camNuit = (t: number) => secouer(camera(t, [
  [T.nuit - 0.3, { x: 540, y: 1078, zoom: 1.55 }],
  [T.plus - 0.1, { x: 540, y: 1075, zoom: 1.35 }],
  [T.plus + 1.4, { x: 540, y: 1000, zoom: 0.42 }],
]), t, 5);

const PlanNuit: React.FC = () => {
  const t = useT();
  const cam = camNuit(t);
  const pb = poseBateau(t, 1);
  const [bx, by] = versEcran(cam, BATEAU_X, pb.y - 80);
  return (
    <AbsoluteFill>
      <MondeMer t={t} cam={cam} prec={camNuit(t - 1 / FPS)} phare={{ allume: 0, angle: 0 }} bateau={{ lanterne: 1, demiTour: 1, peur: 1 }} />
      <Pluie intensite={0.9} angle={22} />
      <Spot x={bx} y={by} r={420 * cam.zoom} noirceur={0.94} />
      <Boussole t={t} t0={T.plus - 0.05} t1={B('noir').fin + 0.15} x={540} y={520} />
    </AbsoluteFill>
  );
};

const PlanCarte: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <CarteDerive t={t} t0={T.courant - 0.2} t1={B('derive').fin + 0.1} />
      <Pluie intensite={0.3} angle={0} graine={4} />
      <Vignette force={0.6} />
    </AbsoluteFill>
  );
};

const PlanMainLampe: React.FC = () => {
  const t = useT();
  const allume = prog(t, T.lampe - 0.02, T.lampe + 0.06);
  return (
    <AbsoluteFill style={{ background: C.encre }}>
      <AbsoluteFill style={{ transform: `scale(${anim(t, T.attrape - 0.3, T.envoie, 1.15, 1)}) translateY(${anim(t, T.attrape - 0.3, T.attrape + 0.2, 120, 0, E.sortie)}px)` }}>
        <MainLampe allume={allume} appui={prog(t, T.lampe - 0.1, T.lampe)} t={t} />
      </AbsoluteFill>
      <Pluie intensite={0.6} angle={18} graine={6} />
      <Vignette force={0.75} />
    </AbsoluteFill>
  );
};

const camSignal = (t: number) => secouer(camera(t, [
  [T.envoie - 0.2, { x: 480, y: 1070, zoom: 1.7 }],
  [T.courts1 - 0.1, { x: 470, y: 1040, zoom: 1.25 }],
  [T.sos, { x: 480, y: 1035, zoom: 1.15 }],
  [B('silence').fin + 0.6, { x: 520, y: 980, zoom: 0.62 }],
]), t, 5);

const PlanSignal: React.FC = () => {
  const t = useT();
  const cam = camSignal(t);
  const pb = poseBateau(t, 1);
  const [bx, by] = versEcran(cam, BATEAU_X, pb.y - 120);
  const fusion = prog(t, T.sos - 0.15, T.sos + 0.35, E.sortie);
  return (
    <AbsoluteFill>
      <MondeMer t={t} cam={cam} prec={camSignal(t - 1 / FPS)} phare={{ allume: 0, angle: 0 }}
        bateau={{ lanterne: 0.6, demiTour: 1, peur: 1, maloBras: prog(t, T.envoie - 0.2, T.envoie + 0.4, E.rebond), lampe: lampeMorse(t), lampeAngle: -62 }} />
      <Pluie intensite={0.85} angle={20} />
      <Spot x={bx} y={by} r={(520 + (t > T.personne ? 0 : 140)) * cam.zoom} noirceur={0.88} />
      <Morse t={t} signaux={SIGNAUX} y={470} fusion={fusion} t1={T.personne + 0.2} />
    </AbsoluteFill>
  );
};

const PlanNora: React.FC = () => {
  const t = useT();
  const lum = prog(t, T.crie + 0.15, T.papa - 0.1, E.sortie);
  return (
    <AbsoluteFill style={{ background: '#0B1020' }}>
      <AbsoluteFill style={{ transform: `scale(${anim(t, T.crie - 0.2, B('cri').fin, 1.0, 1.12)})` }}>
        <VisageNora surprise={prog(t, T.crie + 0.2, T.papa, E.rebond)} lumiere={lum} pointe={prog(t, T.lahaut - 0.25, T.lahaut + 0.25, E.sortie)} t={t} />
      </AbsoluteFill>
      <Pluie intensite={0.6} angle={16} graine={3} />
      <Vignette force={0.65} />
    </AbsoluteFill>
  );
};

const angleRevel = (t: number) => (t < T.sallumer ? 0.35 : 0.35 + (t - T.sallumer) * 1.3);
const camPhare = (t: number) => secouer(camera(t, [
  [T.falaise - 0.45, { x: 0, y: 1150, zoom: 1.2 }],
  [T.falaise, { x: -290, y: 430, zoom: 1.0 }],
  [T.lumiere2, { x: -300, y: 380, zoom: 1.12 }],
  [B('allume').fin + 0.4, { x: -230, y: 460, zoom: 0.9 }],
], E.sortie), t, 4);

const PlanPhare: React.FC = () => {
  const t = useT();
  const cam = camPhare(t);
  const allume = t < T.lumiere2 - 0.1 ? 0.45 + Math.sin(t * 40) * 0.05 : anim(t, T.lumiere2 - 0.1, T.lumiere2 + 0.25, 0.45, 1, E.sortie);
  const [lx, ly] = versEcran(cam, PHARE.lampe.x, PHARE.lampe.y);
  return (
    <AbsoluteFill>
      <MondeMer t={t} cam={cam} prec={camPhare(t - 1 / FPS)} phare={{ allume, angle: angleRevel(t) }} bateau={{ visible: false }} />
      <Pluie intensite={0.8} angle={18} />
      <Vignette force={0.55} />
      <Annotation de={[lx + 30, ly - 40]} vers={[Math.min(760, lx + 330), Math.max(330, ly - 260)]} texte="PHARE DE KERLANN" t0={T.phare - 0.1} t1={B('allume').fin + 0.3} couleur={C.ambre} />
    </AbsoluteFill>
  );
};

const PlanMalo: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: '#0B1020' }}>
      <AbsoluteFill style={{ transform: `scale(${anim(t, T.sauf, T.eteint2, 1.0, 1.1)})` }}>
        <VisageMalo inquietude={prog(t, T.sauf + 0.4, T.sauf + 1.6)} balayage={1} t={t} />
      </AbsoluteFill>
      <Pluie intensite={0.5} angle={14} graine={8} />
      <Vignette force={0.6} />
    </AbsoluteFill>
  );
};

const camRevel = (t: number) => secouer(camera(t, [
  [T.eteint2 - 1.1, { x: -310, y: 420, zoom: 0.95 }],
  [T.eteint2 + 0.15, { x: -318, y: 340, zoom: 1.35 }],
  [T.finTwist - 0.15, { x: -326, y: 250, zoom: 2.7 }],
]), t, 2 + prog(t, T.eteint2, T.eteint2 + 0.2) * 3 * (1 - prog(t, T.vingt2 - 0.3, T.vingt2)));

const PlanRevelation: React.FC = () => {
  const t = useT();
  const cam = camRevel(t);
  const coupure = t > T.finTwist - 0.08 ? 0 : 1;
  return (
    <AbsoluteFill>
      {/* pas de flou de bougé ici : la silhouette dans la lanterne doit rester nette */}
      <MondeMer t={t} cam={cam} phare={{ allume: coupure, angle: angleRevel(t), silhouette: fenetre(t, T.vingt2 - 0.45, T.finTwist, 0.2, 0.05) }} bateau={{ visible: false }} />
      <Pluie intensite={0.8} angle={18} />
      <Vignette force={0.6} />
      <Tampon lignes={['HORS SERVICE', 'DEPUIS 2006']} t0={T.eteint2 - 0.08} t1={T.vingt2 + 0.1} y={520} />
    </AbsoluteFill>
  );
};

const PlanFin: React.FC = () => <FinEpisode t0={T.suite - 0.12} partie={1} parties={2} />;

// ------------------------------------------------------------------ sons
const BandeSon: React.FC = () => {
  const fin = FIN_S01E01;
  return (
    <>
      <Audio src={staticFile(m.audio)} volume={1} />
      {/* musiques */}
      <Piste nom="musique-tension" debut={0} fin={T.finHook + 0.6} volume={(t) => cles(t, [[0, 0.0], [0.6, 0.22], [T.finHook - 0.2, 0.22], [T.finHook + 0.5, 0]])} />
      <Piste nom="musique-calme" debut={T.finHook} fin={T.noir + 1} volume={(t) => cles(t, [[T.finHook, 0], [T.finHook + 0.8, 0.28], [T.mais - 0.2, 0.28], [T.noir, 0]])} />
      <Piste nom="musique-tension" debut={T.mais - 0.3} fin={T.finTwist + 0.2} decalage={8} volume={(t) => cles(t, [
        [T.mais - 0.3, 0], [T.noir, 0.2], [T.personne - 0.2, 0.26], [T.personne + 0.3, 0.0], [T.crie, 0.0], [T.papa, 0.3], [T.finTwist - 0.1, 0.32], [T.finTwist + 0.1, 0]])} />
      {/* ambiances */}
      <Piste nom="amb-mer-tempete" debut={0} fin={T.finHook + 0.4} volume={() => 0.35} />
      <Piste nom="amb-pluie" debut={0} fin={T.finHook + 0.4} volume={() => 0.3} />
      <Piste nom="amb-mer-calme" debut={T.finHook} fin={T.noir + 1.5} volume={(t) => cles(t, [[T.finHook, 0], [T.finHook + 0.6, 0.4], [T.mais, 0.4], [T.noir + 1.4, 0]])} />
      <Piste nom="amb-vent" debut={T.mais} fin={T.finTwist + 0.1} decalage={12} volume={(t) => cles(t, [[T.mais, 0], [T.metres, 0.35], [T.vague, 0.4], [T.frappe + 0.9, 0.18], [T.nuit, 0.35], [T.crie, 0.25], [T.finTwist, 0.3]])} />
      <Piste nom="amb-mer-tempete" debut={T.noir - 0.5} fin={T.finTwist + 0.1} decalage={20} volume={(t) => cles(t, [[T.noir - 0.5, 0], [T.metres, 0.45], [T.frappe + 0.9, 0.2], [T.nuit, 0.45], [T.finTwist, 0.4]])} />
      <Piste nom="amb-pluie" debut={T.noir} fin={T.finTwist + 0.1} decalage={30} volume={(t) => cles(t, [[T.noir, 0], [T.rafales + 0.5, 0.3], [T.metres, 0.4], [T.finTwist, 0.35]])} />
      {/* bruitages */}
      <Son nom="allumage" a={0} volume={0.35} />
      <Son nom="tonnerre" a={0.55} volume={0.5} />
      <Son nom="pop-grave" a={T.deux - 0.05} volume={0.4} />
      <Son nom="glitch" a={T.probleme} volume={0.45} />
      <Son nom="tonnerre" a={T.probleme} volume={0.35} />
      <Son nom="extinction" a={T.eteint - 0.1} volume={0.6} />
      {Array.from({ length: 10 }).map((_, i) => <Son key={i} nom="tick" a={T.vingt - 0.1 + i * 0.045} volume={0.35} />)}
      <Son nom="impact" a={T.vingt + 0.3} volume={0.55} />
      <Son nom="whoosh-long" a={T.finHook - 0.5} volume={0.55} />
      <Son nom="signature" a={T.finHook + 0.05} volume={0.25} />
      <Son nom="pop" a={T.nora + 0.15} volume={0.45} />
      <Son nom="whoosh" a={T.malo - 0.35} volume={0.3} />
      <Son nom="pop" a={T.malo} volume={0.45} />
      <Son nom="whoosh-long" a={T.large - 0.2} volume={0.35} />
      <Son nom="pop" a={T.meteo - 0.1} volume={0.45} />
      <Son nom="glitch" a={T.mais} volume={0.5} />
      <Son nom="tonnerre" a={T.noir} volume={0.7} />
      <Son nom="pop-grave" a={T.rafales - 0.1} volume={0.4} />
      <Son nom="montee" a={T.quatreVingtDix - 1.0} volume={0.35} />
      <Son nom="whoosh-long" a={T.vagues - 0.3} volume={0.45} />
      <Son nom="whoosh" a={T.demiTour - 0.1} volume={0.45} />
      <Son nom="impact" a={T.tropTard} volume={0.7} />
      <Son nom="tonnerre" a={T.tropTard} volume={0.45} />
      <Son nom="vague-choc" a={T.vague - 0.1} volume={0.8} />
      <Son nom="impact-lourd" a={T.frappe + 0.45} volume={0.55} />
      <Son nom="moteur-tousse" a={T.moteur - 0.6} volume={0.75} />
      <Son nom="extinction" a={T.arrete + 0.2} volume={0.55} />
      <Son nom="pop" a={T.radio - 0.2} volume={0.35} />
      <Son nom="statique" a={T.radio - 0.1} volume={0.5} />
      <Son nom="extinction" a={T.tait - 0.05} volume={0.5} />
      <Son nom="pop" a={T.gps - 0.25} volume={0.35} />
      <Son nom="extinction" a={T.sEteint - 0.05} volume={0.55} />
      <Son nom="impact" a={T.nuit - 0.25} volume={0.45} />
      <Son nom="coeur" a={T.nuit + 0.5} volume={0.5} />
      <Son nom="whoosh-long" a={T.plus - 0.2} volume={0.45} />
      <Son nom="whoosh" a={T.courant - 0.45} volume={0.45} />
      <Son nom="pop-grave" a={T.rochers - 0.1} volume={0.45} />
      <Son nom="whoosh" a={B('derive').fin} volume={0.4} />
      <Son nom="clic" a={T.lampe - 0.02} volume={0.7} />
      {SIGNAUX.map((s, i) => <Son key={`m${i}`} nom={s.long ? 'morse-long' : 'morse-court'} a={s.a} volume={0.3} />)}
      <Son nom="impact" a={T.sos - 0.05} volume={0.55} />
      <Son nom="coeur" a={T.personne + 0.1} volume={0.6} />
      <Son nom="coeur" a={T.personne + 1.0} volume={0.55} />
      <Son nom="montee" a={T.crie - 0.3} volume={0.4} />
      <Son nom="whoosh-long" a={T.falaise - 0.6} volume={0.5} />
      <Son nom="allumage" a={T.lumiere2 - 0.15} volume={0.6} />
      <Son nom="whoosh" a={T.sallumer + 0.55} volume={0.35} />
      <Son nom="pop" a={T.phare - 0.1} volume={0.45} />
      <Son nom="coeur" a={T.sauf + 0.2} volume={0.5} />
      <Son nom="montee" a={T.eteint2 - 1.6} volume={0.4} />
      <Son nom="impact-lourd" a={T.eteint2 - 0.08} volume={0.8} />
      <Son nom="revelation" a={T.finTwist - 0.1} volume={0.75} />
      <Son nom="signature" a={T.suite} volume={0.5} />
      <Piste nom="musique-calme" debut={T.suite + 0.8} fin={fin} decalage={0} volume={(t) => cles(t, [[T.suite + 0.8, 0], [T.suite + 1.6, 0.18], [fin - 0.6, 0.18], [fin, 0]])} />
    </>
  );
};

// ------------------------------------------------------------------ épisode
export const S01E01: React.FC = () => (
  <AbsoluteFill style={{ background: C.encre }}>
    <Montage plans={[
      { id: 'accroche', debut: 0, fin: T.finHook, rendu: () => <PlanAccroche /> },
      { id: 'jour', debut: T.finHook - 0.35, fin: T.frappe + 1.0, rendu: () => <PlanJourTempete />, entree: { type: 'filrouge', duree: 0.75 } },
      { id: 'tableau', debut: T.frappe + 0.75, fin: T.nuit, rendu: () => <PlanTableau />, entree: { type: 'vague', duree: 0.7 } },
      { id: 'nuit', debut: T.nuit - 0.45, fin: B('noir').fin, rendu: () => <PlanNuit />, entree: { type: 'noir', duree: 0.5 } },
      { id: 'carte', debut: T.courant - 0.45, fin: B('derive').fin, rendu: () => <PlanCarte />, entree: { type: 'iris', duree: 0.5, x: 540, y: 930 } },
      { id: 'main', debut: T.attrape - 0.3, fin: T.envoie, rendu: () => <PlanMainLampe />, entree: { type: 'filrouge', duree: 0.55 } },
      { id: 'signal', debut: T.envoie - 0.2, fin: T.crie - 0.25, rendu: () => <PlanSignal />, entree: { type: 'flash', duree: 0.35 } },
      { id: 'nora', debut: T.crie - 0.25, fin: T.falaise - 0.45, rendu: () => <PlanNora /> },
      { id: 'phare', debut: T.falaise - 0.45, fin: T.sauf, rendu: () => <PlanPhare /> },
      { id: 'malo', debut: T.sauf - 0.05, fin: T.eteint2 - 1.1, rendu: () => <PlanMalo /> },
      { id: 'revelation', debut: T.eteint2 - 1.1, fin: T.finTwist, rendu: () => <PlanRevelation />, entree: { type: 'flash', duree: 0.3 } },
      { id: 'fin', debut: T.finTwist, fin: FIN_S01E01, rendu: () => <PlanFin /> },
    ]} />
    <SousTitres m={m} masques={[[T.sos - 0.1, T.personne - 0.05], [T.suite - 0.15, FIN_S01E01 + 1]]} />
    <Grain force={0.07} />
    <BandeSon />
  </AbsoluteFill>
);

// ------------------------------------------------------------------ miniature (couverture du Reel)
export const CouvertureS01E01: React.FC<{ partie?: number }> = ({ partie = 1 }) => {
  const t = 59.75;
  const cam: Cam = { x: -250, y: 520, zoom: 0.95 };
  return (
    <AbsoluteFill style={{ background: C.encre }}>
      <MondeMer t={t} cam={cam} phare={{ allume: 1, angle: 0.25 }} bateau={{ visible: false }} />
      <Pluie intensite={0.7} angle={18} />
      <Vignette force={0.55} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1060, textAlign: 'center' }}>
        <div style={{ fontFamily: 'Bricolage Grotesque', fontWeight: 800, fontSize: 118, lineHeight: 0.95, letterSpacing: -4, color: C.creme, textShadow: '0 8px 0 rgba(10,13,24,.5), 0 0 50px rgba(10,13,24,.8)' }}>LE PHARE<br />ÉTEINT</div>
        <div style={{ margin: '26px auto 0', display: 'inline-block', fontFamily: 'Rubik', fontWeight: 900, fontSize: 46, letterSpacing: 6, color: C.creme, background: C.rouge, padding: '10px 34px', borderRadius: 40 }}>PARTIE {partie}</div>
      </div>
      <Grain force={0.07} />
    </AbsoluteFill>
  );
};
