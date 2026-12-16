// Charte « Fil Rouge » : couleurs, polices, zones sûres.
// Toute animation du studio pioche ici, pour que les 60 épisodes se ressemblent.

export const FPS = 30;
export const LARGEUR = 1080;
export const HAUTEUR = 1920;

export const C = {
  encre: '#0A0D18',
  nuit: '#0F1424',
  marine: '#1B2440',
  ardoise: '#2B3657',
  brume: '#5B6788',
  creme: '#F4EBDD',
  sable: '#E9D9BF',
  rouge: '#E5383B', // le fil rouge : signature de la marque
  rougeSombre: '#A61E2A',
  ambre: '#F4B43C', // mots clés dans les sous-titres
  menthe: '#5ED3B5', // étiquettes d'information
  lumiere: '#FFE9A8',
  blanc: '#FFFFFF',
} as const;

// Ambiances : chaque histoire choisit une palette d'atmosphère.
export const AMBIANCES = {
  phare: {
    cielJour: ['#F6B98E', '#F8D9B0', '#F3E7CF'],
    cielTempete: ['#1A2033', '#2A3048', '#3B4158'],
    cielNuit: ['#05070F', '#0B1020', '#131A30'],
    merJour: ['#3F86C8', '#2D69A8', '#1F4E86'],
    merNuit: ['#1A2E52', '#122240', '#0A1530'],
    falaiseJour: ['#5A4A63', '#46394F'],
    falaiseNuit: ['#1E1A2A', '#151220'],
  },
} as const;

export const POLICES = {
  titre: "'Bricolage Grotesque', 'Rubik', sans-serif",
  texte: "'Rubik', 'Inter', sans-serif",
} as const;

// Zones sûres Reels / TikTok / Shorts (en pixels, sur 1080 × 1920).
// Rien d'important sous BAS (légende + boutons) ni à droite de DROITE (boutons).
export const SURE = {
  haut: 250,
  bas: 1460,
  gauche: 70,
  droite: 930,
  sousTitresY: 1235, // centre vertical des sous-titres
} as const;

export const mix = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const k = Math.max(0, Math.min(1, t));
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - k) + ((pb >> s) & 255) * k);
  return `#${((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1)}`;
};
