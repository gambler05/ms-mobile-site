# 2. Guide de style motion design — Fil Rouge

Le système vit dans `src/systeme/` : chaque règle ci-dessous correspond à du code
réutilisable. Un nouvel épisode ne redessine pas l'interface, il la **paramètre**.

## Principes

1. **Chaque plan raconte quelque chose.** Pas de diaporama : un plan sans mouvement
   de sens (caméra, jauge, personnage, lumière) est refusé.
2. **Le danger se mesure.** Jauge, compteur, règle, distance, batterie : le spectateur
   voit l'enjeu monter ou descendre.
3. **Tout se cale sur la voix.** Les animations sont accrochées aux mots (`M('beat','mot')`)
   et non à des numéros d'image : on régénère la voix, tout se recale.
4. **Le fil rouge relie.** Une ligne rouge revient dans chaque épisode : soulignement des mots
   clés, trajectoires, transitions, logo. C'est la signature visuelle de la marque.
5. **Lumière = émotion.** Chaud et doré pour l'espoir, bleu nuit pour la peur, noir total
   pour le silence.

## Couleurs (`theme.ts`)

| Rôle | Nom | Hex |
|---|---|---|
| Fond le plus sombre | encre | `#0A0D18` |
| Nuit | nuit | `#0F1424` |
| Panneaux | ardoise | `#2B3657` |
| Texte principal | crème | `#F4EBDD` |
| **Signature** | rouge fil | `#E5383B` |
| Mots clés | ambre | `#F4B43C` |
| Informations | menthe | `#5ED3B5` |
| Lumière | lumière | `#FFE9A8` |

Chaque histoire ajoute une **ambiance** (ciel jour / tempête / nuit, mer, roche) dans
`AMBIANCES` ; l'interface (sous-titres, étiquettes, jauges) ne change jamais.

## Typographies (licence libre SIL OFL, embarquées)

- **Bricolage Grotesque 800** : titres, noms, chiffres choc, logo.
- **Rubik 700–900** : sous-titres et étiquettes (lisible en petit, arrondie, accents français).

## Sous-titres

- Blocs de **1 à 4 mots, 20 caractères maximum**, ~1 s chacun, découpés automatiquement
  (programmation dynamique : jamais un article ou un nombre en fin de bloc).
- Centre vertical à **1 235 px**, largeur utile 820 px, taille 70 px (réduite si besoin).
- Apparition « pop » (ressort rapide, 4 images) ; mots pas encore prononcés à 50 %.
- Mot clé en **ambre** + soulignement **rouge** qui se dessine.
- Masqués quand un grand texte animé occupe l'écran (SOS, écran de fin).

## Zones sûres (Reels, TikTok, Shorts)

- Haut : rien de lisible au-dessus de **250 px**.
- Bas : rien d'important sous **1 460 px** (légende et boutons des applications).
- Droite : rien de lisible à droite de **930 px** dans la moitié basse (boutons j'aime/partage).

## Mouvement

| Courbe | Usage |
|---|---|
| `E.sortie` (0.16, 1, 0.3, 1) | apparitions, arrivée douce |
| `E.douce` (0.65, 0, 0.35, 1) | mouvements de caméra |
| `E.entree` | sorties, accélération vers une coupe |
| `ressort()` | pops avec léger dépassement (étiquettes, cartes, mots) |

- **Caméra virtuelle** (`camera.tsx`) : position, zoom (interpolé en logarithme pour une
  vitesse perçue constante), rotation, **tremblement organique** (bruit de Perlin) et
  **flou de bougé** automatique quand la caméra va vite.
- **Parallaxe** : `Couche p={0.35}` pour les nuages, 1 pour le décor principal.
- Les personnages bougent par **poses paramétrées 0 → 1** (bras levé, surprise,
  inquiétude, demi-tour), jamais par images clés dessinées à la main.

## Transitions (`effets.tsx` → `Montage`)

| Type | Quand |
|---|---|
| `filrouge` | changement de temps ou de lieu (accroche → récit) — bande rouge diagonale |
| `vague` | impact physique, eau, chute |
| `iris` | passage d'un personnage à une carte / un schéma |
| `flash` | révélation, éblouissement |
| `noir` | coupure brutale du moral (« nuit noire ») |
| `coupe` | dialogue, réaction (gros plan) |

## Gabarits (`gabarits.tsx`, `ui.tsx`)

| Gabarit | Composant |
|---|---|
| Accroche (chiffre choc) | `MotChoc` |
| Titre d'épisode | `TitreEpisode` |
| Présentation de personnage | `Etiquette` |
| Lieu | `Lieu` (machine à écrire + épingle rouge) |
| Info / météo / alerte | `Carte` |
| Jauge à aiguille | `Jauge` |
| Appareil qui tombe en panne | `Appareil` |
| Annotation pointillée | `Annotation` |
| Rebondissement | `Tampon` |
| Trajectoire / lien | `TraitRouge`, `TraitPointille` |
| Écran de fin partie 1 / partie 2 | `FinEpisode` |

## Son

- Voix : −14 LUFS au mix final, toujours dominante (musique 0,18–0,32, ambiances 0,3–0,45).
- Chaque événement visuel fort a son bruitage (pop d'étiquette, whoosh de caméra, impact
  de tampon, tic de compteur, extinction d'appareil).
- La musique suit l'arc : calme → tension → **silence** au moment le plus angoissant →
  retour → accord grave de révélation → signature sonore de la marque (4 notes).
- Tous les sons sont **synthétisés par `scripts/sons.py`** : aucun droit à gérer.
