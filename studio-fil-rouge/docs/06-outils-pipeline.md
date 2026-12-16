# 06 — Outils et chaîne de production

## Ce qui a été vérifié, et ce qui ne l'a pas été

- **Ton Mac n'a pas pu être inspecté** : aucun dossier de ton ordinateur n'était relié à la session.
  Tout a été construit et testé dans un environnement Linux en ligne. Pour contrôler ton Mac,
  lance `npm run verifier` (puce, mémoire, disque, Node.js, ffmpeg, Python, clé ElevenLabs).
- Le pilote a été rendu là-bas en **6 min 26 s** pour 72 s de vidéo (4 cœurs Xeon).
  Un Mac Apple Silicon devrait aller au moins aussi vite, mais ce n'est pas mesuré.

## Le choix : du vrai motion design, écrit en code

Chaque plan est une illustration vectorielle animée image par image (React + SVG rendu par Remotion).
Aucune image ni vidéo générée par IA : décors, personnages, caméra, transitions et typographie
sont dessinés et animés dans `src/`. Seule la voix vient d'ElevenLabs (synthèse vocale).

| Outil | Rôle | Statut | Prix |
|---|---|---|---|
| **Node.js LTS** | Fait tourner Remotion et les scripts | **Essentiel** | Gratuit |
| **Remotion** (déjà dans `package.json`) | Animation, aperçu (`npm run studio`), rendu MP4 | **Essentiel** | Gratuit pour une personne seule ou une entreprise de 3 personnes maximum, usage commercial compris ; licence entreprise payante au-delà |
| **ffmpeg** | Mesure et normalisation du son, encodage final | **Essentiel**, mais déjà fourni par Remotion | Gratuit |
| **ElevenLabs** (API) | Voix off française | **Essentiel** | Payant au-delà de l'offre gratuite (voir `07-elevenlabs.md`) |
| Polices Rubik + Bricolage Grotesque (`@fontsource`) | Titres et sous-titres | Essentiel, déjà installé | Gratuit (licence SIL OFL, usage commercial autorisé) |
| Python 3 + numpy + scipy | Recréer la bibliothèque de sons (`npm run sons`) | Optionnel : les sons sont déjà fournis | Gratuit |
| ffmpeg complet (Homebrew) | Planches d'aperçu (`npm run apercu`) | Optionnel | Gratuit |
| fonttools (Python) | Régénérer `marque/logo.svg` | Optionnel | Gratuit |
| Adobe Illustrator / Figma | Dessiner de nouveaux décors en SVG, puis les coller dans un composant | Optionnel | Illustrator payant ; Figma a une offre gratuite |
| Adobe After Effects | Alternative « à la main » à Remotion | **Non nécessaire** | Payant (abonnement) |
| Blender | 3D | **Non nécessaire** pour ce style 2D | Gratuit |
| DaVinci Resolve / CapCut | Retouche manuelle d'un export | Optionnel | Offre gratuite |

**Pourquoi pas After Effects ?** Pour 60 épisodes, l'essentiel du travail est répétitif : caler les
animations sur la voix, poser les sous-titres, changer textes et couleurs. Ici tout est piloté par
le script et par le minutage mot à mot de la voix : changer une phrase et relancer la voix suffit pour
que l'animation et les sous-titres se recalent. Pas d'abonnement, pas de rendu manuel.

## Installation sur Mac (une seule fois)

1. Installe **Node.js LTS** depuis [nodejs.org](https://nodejs.org) (paquet .pkg, comme une appli).
2. Ouvre le Terminal dans le dossier `studio-fil-rouge`, puis :
   ```bash
   npm install
   npm run verifier
   ```
3. Copie `.env.example` en `.env` et colle ta clé ElevenLabs (voir `07-elevenlabs.md`).
4. Optionnel : `pip3 install numpy scipy` pour recréer les sons ; `brew install ffmpeg` pour les planches d'aperçu.

Au premier rendu, Remotion télécharge son propre navigateur (Chrome headless). Il faut une connexion
internet une seule fois.

## La chaîne, étape par étape

```
histoires/sNN-…/episode-N.json   ← script découpé en phrases (« beats »), mots clés entre *astérisques*
        │  npm run voix -- s01e01
        ▼
public/audio/s01e01/narration.wav + src/episodes/s01e01.minutage.json   ← temps de chaque mot
        │  (l'épisode lit ce minutage : chaque animation est accrochée à un mot)
        ▼
src/episodes/S01E01.tsx   ← plans, caméra, décors, sous-titres, bande-son
        │  npm run studio            → aperçu interactif dans le navigateur
        │  npm run apercu -- <id> 12 30.5   → images fixes à des instants précis
        ▼
npm run rendu -- S01E01-le-phare-eteint-p1
        ▼
exports/videos/S01E01-le-phare-eteint-p1.mp4   ← 1080 × 1920, 30 i/s, H.264, AAC, −14 LUFS
npm run sous-titres -- s01e01  → exports/sous-titres/s01e01.srt
npm run marque                 → marque/*.png, exports/couvertures/*.jpg
npm run catalogue              → docs/04-catalogue.md, docs/calendrier.csv
```

## Système d'animation réutilisable (`src/systeme/`)

| Fichier | Contenu |
|---|---|
| `theme.ts` | Palette, polices, zones sûres (haut 250 px, bas 1460 px, marges 70 px), ambiances de décor |
| `temps.ts` | Courbes d'accélération, ressorts, images clés, lecteur de minutage (`M('beat', 'mot')`) |
| `camera.tsx` | Caméra virtuelle (position, zoom, rotation), secousse, parallaxe, flou de mouvement |
| `effets.tsx` | Pluie, éclairs, grain, vignette, projecteur, flash, montage avec transitions (coupe, fil rouge, vague, noir, flash, iris), sons |
| `ui.tsx` | Sous-titres mot à mot, étiquettes de personnage, lieu, cartes météo, jauges, états d'appareils, annotations, tampons, compteurs |
| `gabarits.tsx` | Logo animé, titre d'épisode, écran de fin (partie 1 → « La suite », partie 2 → abonnement), mot choc |

Les gabarits du brief correspondent ainsi : accroche → `MotChoc` + caméra ; titre → `TitreEpisode` ;
présentation des personnages → `Etiquette` ; transitions → `Montage` ; suspense → `Jauge`, `Appareil`,
`Compteur`, `Spot` ; révélation → `Tampon`, `Annotation`, `Flash` ; typographie cinétique → `SousTitres`,
`MotChoc` ; dialogue → beats avec `role` (voix distincte) ; cliffhanger et fin → `FinEpisode`.

## Son

- Toute la bibliothèque (`public/sons/`, 27 fichiers) est **synthétisée par `scripts/sons.py`** :
  aucun fichier tiers, donc aucun problème de licence. Elle peut être régénérée à l'identique.
- Règle de mixage : la voix domine ; musique et ambiances baissent automatiquement sous la voix ;
  silences volontaires avant les révélations. Sortie normalisée à −14 LUFS intégrés (mesuré : −14,1),
  crête vraie −0,7 dBTP.
- Pour de la musique plus riche, utiliser une bibliothèque sous licence claire (par exemple la
  bibliothèque audio de YouTube, ou un abonnement de type Epidemic Sound / Artlist) et garder la
  preuve de licence dans `public/sons/LICENCES.md`.

## Sources

- Licence Remotion : <https://www.remotion.dev/docs/license/pricing> et <https://www.remotion.dev/docs/license/faq>
