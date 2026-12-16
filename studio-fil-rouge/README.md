# Studio FIL ROUGE

Studio de motion design pour des histoires courtes et originales en français, au format vertical
(Facebook Reels, TikTok, YouTube Shorts). Chaque histoire est une **fiction** en deux parties :
la partie 1 finit sur un cliffhanger, la partie 2 révèle la suite le lendemain.

Tout est animé en vrai motion design (illustrations vectorielles, caméra, typographie, transitions),
sans image ni vidéo générée par IA. La voix off vient d'ElevenLabs.

> Ce dossier est indépendant du site MS-MOBILE qui l'entoure : il a ses propres dépendances.
> Il pourra être déplacé dans son propre dépôt sans rien changer.

## Ce qui existe déjà

| | Où |
|---|---|
| Analyse de la vidéo de référence | `docs/01-analyse-reference.md` |
| Guide de style motion design | `docs/02-guide-style-motion.md` |
| Marque : noms, logo, palette, bios, stratégie, calendrier | `docs/03-marque.md`, `marque/` |
| 30 histoires (accroche, cliffhanger, révélation, chute) | `histoires/catalogue.json` → `docs/04-catalogue.md` |
| Calendrier de publication (60 épisodes) | `docs/calendrier.csv` |
| Pilote, partie 1 : script, voix, animation, rendu | `histoires/s01-le-phare-eteint/`, `src/episodes/S01E01.tsx` |
| Pilote, partie 2 : script et storyboard (voix et animation à faire) | `episode-2.json`, `docs/05-storyboard-s01.md` |
| Outils, coûts, installation | `docs/06-outils-pipeline.md` |
| Voix ElevenLabs : sécurité, commandes, coûts | `docs/07-elevenlabs.md` |
| Titres, légendes et hashtags du pilote | `docs/08-publication.md` |

Les vidéos rendues (`exports/videos/`) ne sont pas versionnées (trop lourdes) : on les régénère avec
`npm run rendu`. La voix, les sons, les couvertures et les sous-titres sont versionnés, donc
re-rendre le pilote ne consomme aucun crédit ElevenLabs.

## Démarrer sur Mac

1. Installer **Node.js LTS** : <https://nodejs.org> (paquet .pkg).
2. Dans le Terminal, depuis ce dossier :
   ```bash
   npm install          # installe Remotion et les polices (≈ 1 min)
   npm run verifier     # contrôle le Mac et la clé ElevenLabs
   npm run studio       # ouvre l'aperçu interactif dans le navigateur
   ```
3. Pour la voix : copier `.env.example` en `.env`, puis y coller la clé ElevenLabs.
   **Ne jamais** mettre la clé ailleurs que dans `.env` (il est ignoré par git).

## Commandes

| Commande | Effet |
|---|---|
| `npm run studio` | Aperçu interactif (lecture, image par image) |
| `npm run voix -- s01e01` | Génère la voix et le minutage mot à mot (`--estimer` : coût sans appel) |
| `npm run apercu -- S01E01-le-phare-eteint-p1 10 25.5` | Images fixes aux instants donnés |
| `npm run rendu -- S01E01-le-phare-eteint-p1` | Vidéo finale 1080 × 1920, 30 i/s, H.264 + AAC, −14 LUFS (`--brouillon` : demi-résolution) |
| `npm run sous-titres -- s01e01` | Fichier `.srt` |
| `npm run marque` | Photo de profil, bannières, logo, couvertures d'épisodes |
| `npm run catalogue` | Fiches des histoires + calendrier à partir de `histoires/catalogue.json` |
| `npm run sons` | Recrée la bibliothèque de sons (Python + numpy + scipy) |
| `npm run verifier` | Vérifie l'ordinateur, les outils et la clé |

## Fabriquer un nouvel épisode

1. Écrire `histoires/sNN-titre/episode-1.json` : une liste de phrases (« beats »), mots clés entre
   `*astérisques*` (ils s'affichent en couleur dans les sous-titres), `"role"` pour un personnage.
2. `npm run voix -- sNNe01 --estimer`, puis `npm run voix -- sNNe01`.
3. Créer `src/episodes/SNNE01.tsx` en partant de `S01E01.tsx` : les animations s'accrochent aux mots
   (`M('beat', 'mot')`), donc elles suivent la voix même si elle change.
4. Déclarer la composition dans `src/Racine.tsx`, vérifier avec `npm run apercu`, rendre avec `npm run rendu`.

## Dossiers

```
config/        distribution des voix
docs/          analyse, style, marque, catalogue, storyboard, outils, voix, publication
histoires/     catalogue + scripts des épisodes
marque/        logo (SVG + PNG), photo de profil, bannières
public/        audio (voix, sons), grain
scripts/       voix, rendu, aperçus, sous-titres, sons, visuels, catalogue, vérification
src/systeme/   système d'animation réutilisable (caméra, temps, effets, interface, gabarits)
src/illustrations/   décors, personnages, objets
src/episodes/  un fichier par épisode + son minutage
exports/       vidéos, couvertures, sous-titres
```

## Licences

- Remotion : gratuit pour une personne seule ou une entreprise de 3 personnes maximum (usage commercial
  compris) ; licence payante au-delà — <https://www.remotion.dev/docs/license>.
- Polices Rubik et Bricolage Grotesque : SIL Open Font License (usage commercial autorisé).
- Sons et musiques : synthétisés par `scripts/sons.py`, aucun fichier tiers.
- Voix : générées avec ElevenLabs ; l'usage commercial demande une offre payante (voir `docs/07-elevenlabs.md`).
- Histoires : fictions originales. Ne jamais les présenter comme des faits réels.
