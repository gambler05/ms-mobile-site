# 3. Marque

## Dix noms possibles

| # | Nom | Idée | Risque |
|---|---|---|---|
| 1 | **Fil Rouge** | le fil qui relie chaque histoire ; motif visuel immédiat (une ligne rouge) | expression courante : prendre un identifiant composé |
| 2 | La Suite ? | joue sur l'attente de la partie 2 | trop générique, peu mémorisable |
| 3 | Point de Bascule | le moment où tout change | long à taper |
| 4 | Hors Champ | ce qu'on ne voit pas encore | déjà utilisé par des médias cinéma |
| 5 | Minute Frisson | promesse claire | enferme dans l'horreur |
| 6 | Sans Retour | survie, tension | trop sombre pour les histoires tendres |
| 7 | Dernière Lumière | poétique, nocturne | proche de titres de films |
| 8 | Ligne de Fuite | graphisme + évasion | abstrait |
| 9 | L'Envers du Récit | promesse de rebondissement | long |
| 10 | Récits Courts | descriptif, bon référencement | sans personnalité |

## Recommandation : **FIL ROUGE**

- Deux mots courts, français, faciles à dire à voix haute (« t'as vu le dernier Fil Rouge ? »).
- Couvre tous les genres (survie, mystère, émotion) : chaque épisode suit un fil.
- Le nom **est** un élément d'animation : la ligne rouge souligne les mots clés, trace les
  trajectoires, ouvre les transitions et dessine le logo. On reconnaît la chaîne sans le logo.
- Signature sonore assortie : 4 notes de cloche (Ré-La-Fa-Mi), `public/sons/signature.mp3`.

### Identifiants à vérifier (je n'ai pas pu tester la disponibilité depuis ici)

Les plateformes bloquent les vérifications automatiques ; à tester à la main, dans cet
ordre, en gardant **le même identifiant partout** :

1. `@filrouge.histoires`
2. `@filrouge_recits`
3. `@lefilrouge.fr`
4. `@filrouge.officiel`

Vérifier aussi qu'aucune marque déposée identique n'existe dans l'audiovisuel
(base INPI, recherche gratuite en ligne) avant d'imprimer quoi que ce soit.

## Identité visuelle

- **Logo** : `FIL ROUGE` en Bricolage Grotesque 800, crème sur nuit ; un fil rouge
  arrive de la gauche, fait une boucle et souligne le nom (`marque/logo.svg`, vectoriel).
- **Photo de profil** : « FIL / ROUGE » empilé sur la boucle rouge, lisible à 110 px
  (`marque/avatar.png`).
- **Bannières** : YouTube 2560 × 1440 (texte dans la zone sûre centrale 1546 × 423),
  Facebook 1640 × 624 (`marque/banniere-youtube.png`, `marque/couverture-facebook.png`).
- **Palette, typographies, mouvement** : voir `02-guide-style-motion.md`.
- **Miniatures d'épisode** : illustration de l'histoire + titre en deux lignes + pastille
  rouge « PARTIE 1 / 2 », dans le tiers central (visible dans la grille du profil).

## Biographies

**TikTok** (80 caractères max)
> Histoires inventées qui ne vous lâchent pas. Partie 1 ce soir, la suite demain.

**Instagram / Facebook** (150 caractères max)
> Des histoires courtes et originales, racontées en animation. Partie 1 le soir, la suite le lendemain à 18 h 30. Fiction 100 % maison.

**YouTube — description de chaîne**
> Fil Rouge raconte des histoires courtes et originales en motion design : survie, mystère,
> rebondissements et émotions. Chaque histoire tient en deux épisodes d'une minute : la
> partie 1 se termine sur un suspense, la partie 2 arrive le lendemain.
> Toutes nos histoires sont des fictions écrites par l'équipe ; les lieux et les personnages
> sont inventés. Nouvel épisode chaque soir à 18 h 30.

## Stratégie de croissance (organique)

1. **Le format en deux parties est le moteur** : la partie 1 finit sur une réplique, la
   partie 2 sort 24 h plus tard ; on épingle en commentaire « La partie 2 sort demain 18 h 30 ».
   Quand la partie 2 sort, on répond au commentaire épinglé de la partie 1 avec le lien.
2. **Les 3 premières secondes** : l'accroche contient toujours un chiffre ou un paradoxe
   (« un phare éteint depuis 20 ans »). On mesure la rétention à 3 s dans les statistiques ;
   en dessous de 60 %, on réécrit l'accroche des épisodes suivants.
3. **Régularité** : un épisode chaque soir à heure fixe ; les algorithmes récompensent la
   constance plus que le volume.
4. **Séries et listes de lecture** : fonction « Séries » de TikTok, playlist par histoire
   sur YouTube, « collection » sur Facebook.
5. **Commentaires** : finir les parties 2 par une question (« Vous seriez montés au phare ? »)
   et répondre aux 20 premiers commentaires dans l'heure.
6. **Fichiers propres par plateforme** : jamais de vidéo avec le filigrane d'une autre
   application (TikTok et Instagram le pénalisent) : on exporte depuis le studio.
7. **Recyclage** : chaque mois, une compilation « 3 histoires » en format long (YouTube)
   à partir des épisodes existants.
8. **Mesure hebdomadaire** : rétention moyenne, taux de vues complètes, abonnés gagnés par
   épisode ; on garde les genres qui performent pour la saison suivante.

## Calendrier de publication

- **Rythme** : 1 épisode par jour, 18 h 30 (heure de Paris) ; partie 1 le jour J,
  partie 2 le jour J+1. 30 histoires = **60 jours**.
- **Ordre** : on alterne les genres pour ne pas lasser (voir `histoires/catalogue.json`, champ `ordre`).
- **Production** : produire avec **une semaine d'avance** (7 épisodes en stock).

| Semaine | Lun | Mar | Mer | Jeu | Ven | Sam | Dim |
|---|---|---|---|---|---|---|---|
| 1 | S01 P1 | S01 P2 | S02 P1 | S02 P2 | S03 P1 | S03 P2 | S04 P1 |
| 2 | S04 P2 | S05 P1 | S05 P2 | S06 P1 | S06 P2 | S07 P1 | S07 P2 |
| 3–9 | même schéma : une histoire tous les deux jours | | | | | | |

Le calendrier complet, jour par jour, est généré dans `docs/calendrier.csv`.
