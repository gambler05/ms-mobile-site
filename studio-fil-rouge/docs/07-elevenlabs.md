# 07 — Voix off avec ElevenLabs

## Sécurité de la clé API

- La clé se met **uniquement** dans le fichier `.env` (copie de `.env.example`), sur ton Mac.
- `.env` est exclu de git (`.gitignore`) : il ne part jamais sur GitHub.
- Les scripts lisent la variable `ELEVENLABS_API_KEY` et ne l'affichent jamais, ni dans le terminal,
  ni dans un fichier, ni dans la vidéo. La clé n'est utilisée que par les scripts Node en local,
  jamais dans une page web.
- Sur elevenlabs.io → Developers → API Keys, donne à la clé seulement ce qu'il faut :
  **Text to Speech**, **Voices (lecture)**, **Speech to Text** (vérification), et **User (lecture)**
  si tu veux que `npm run verifier` affiche tes crédits restants.
- Si la clé a fuité un jour (capture d'écran, message…), supprime-la dans ElevenLabs et crée-en une autre.

## Commandes

```bash
npm run voix -- s01e01 --estimer       # compte les caractères, n'appelle pas l'API, ne coûte rien
npm run voix -- s01e01                 # génère seulement les phrases qui manquent (cache)
npm run voix -- s01e01 --beat vague    # régénère une seule phrase (prise ratée)
npm run voix -- s01e01 --tout          # régénère tout l'épisode
```

Chaque phrase (« beat ») est générée séparément avec la phrase précédente et la suivante en contexte,
pour garder une intonation continue. Le résultat est mis en cache (`public/audio/<épisode>/phrases/`) :
relancer la commande ne recoûte rien tant que le texte et les réglages ne changent pas.
L'API renvoie l'heure de chaque caractère ; le script en déduit l'heure de chaque mot, assemble la
piste (`narration.wav`) et écrit le minutage utilisé par l'animation et les sous-titres.

**Aperçu et reprise** : écoute `public/audio/s01e01/phrases/NN-<beat>.mp3` (ou l'épisode dans
`npm run studio`). Si une phrase sonne mal, modifie son texte ou sa ponctuation dans le JSON, puis
`--beat <id>` : l'animation se recale seule sur le nouveau minutage.

## Distribution des voix (`config/voix.json`)

Modèle : `eleven_multilingual_v2` (1 crédit par caractère). C'est le seul modèle utilisé pour le pilote.

| Rôle | Voix | Utilisation |
|---|---|---|
| `narrateur` | Florian — French Male Narrator | Toutes les narrations (vitesse 1,1, stabilité 0,42) |
| `femme_agee` | Justine — Serene French Woman | Jeanne (S01 partie 2) |
| `homme` | Kevin — Young, Clear and Serious | Personnages masculins jeunes |
| `femme` | Nelly — French | Personnages féminins |
| `vieil_homme` | Olivier — Eccentric and Aged | Personnages âgés |

Seule la voix du narrateur a été générée et écoutée dans un épisode (le pilote). Les autres voix ont
été choisies dans la bibliothèque mais pas encore utilisées. Pour faire parler un personnage, ajoute
`"role": "femme_agee"` à son beat (voir `histoires/s01-le-phare-eteint/episode-2.json`).
Changer un `id` dans `config/voix.json` change la voix partout, de façon cohérente.

## Consommation réelle et estimation

Mesuré sur le pilote :

- Partie 1 : **883 caractères** facturés pour la version finale (une première version plus longue
  avait consommé 919 caractères) → environ **1 800 crédits** dépensés au total pour le pilote.
- Vérification : la piste finale a été retranscrite par la reconnaissance vocale d'ElevenLabs
  (Speech to Text) ; la transcription correspond mot pour mot au script.
- Partie 2 (script écrit, pas encore générée) : **808 caractères** d'après `--estimer`.

Estimation pour les 60 épisodes (≈ 850 caractères par épisode, 1 crédit par caractère avec
`eleven_multilingual_v2`) :

| | Crédits |
|---|---|
| 60 épisodes, une seule prise | ≈ 51 000 |
| Marge de 30 % pour les reprises | ≈ 15 000 |
| **Total sur 2 mois** | **≈ 66 000**, soit ≈ 33 000 par mois au rythme d'un épisode par jour |

## Prix (à confirmer sur la page officielle)

La page des tarifs d'ElevenLabs n'était pas accessible depuis l'environnement de travail. Ces chiffres
viennent de la page officielle telle qu'indexée par les moteurs de recherche et d'un article de
2026 ; **vérifie-les sur <https://elevenlabs.io/pricing> avant de t'abonner**.

| Offre | Prix mensuel | Crédits / mois | Pour ce projet |
|---|---|---|---|
| Free | 0 $ | 10 000 | Tests seulement : pas de licence commerciale, attribution exigée |
| Starter | 6 $ | 30 000 | Juste trop court pour un épisode par jour avec reprises |
| **Creator** | 22 $ (11 $ le premier mois) | 121 000 | **Recommandé** : large marge, voix de qualité supérieure |
| Pro | 99 $ | 600 000 | Inutile à ce rythme |

**Limites de ton compte** : la clé utilisée pendant la création n'avait pas la permission de lire
l'abonnement, donc ton forfait et tes crédits restants n'ont pas pu être lus. Ajoute la permission
« User (lecture) » à ta clé, puis lance `npm run verifier` : il affichera ton forfait, les crédits
utilisés, ceux qui restent et le nombre d'épisodes que cela représente.

## Sources

- <https://elevenlabs.io/pricing/api>
- <https://elevenlabs.io/de/pricing>
- <https://dev.to/techsifted/elevenlabs-pricing-2026-plans-credits-and-api-costs-explained-1549>
