# Publicité animée MS-MOBILE (écrans et iPad de la boutique)

Boucle silencieuse de 38,5 s qui se raccorde sans coupure : intro du logo (5 s), quatre messages de 5,5 à 6 s chacun avec sa propre scène animée et son propre style de texte, transitions en bandes diagonales, puis conclusion de 10 s avec le logo.

| Fichier | Rôle |
|---|---|
| `textes.js` | **Les messages affichés**, avec pour chacun la scène animée, le style d'apparition du texte et les mots mis en valeur. Seul fichier à modifier. |
| `publicite.html` | L'animation. Ouverte dans un navigateur (iPad compris), elle tourne en boucle ; un toucher passe en plein écran. |
| `assets/logo-ms-mobile-contour.png` | Logo officiel détouré avec contour blanc et bleu (produit par `prep_logo.py`). |
| `render.cjs` | Fabrique directement les MP4 dans `videos/`. |

## Refaire les vidéos après un changement de texte

```bash
node render.cjs                 # les 5 versions
node render.cjs paysage-1080p   # une seule
node render.cjs --apercu        # images fixes de contrôle
```

Il faut Node, Playwright (Chromium) et ffmpeg. La durée s'ajuste au nombre de messages.

Versions produites : `paysage-1080p` (1920×1080), `paysage-4k` (3840×2160), `vertical-9x16` (1080×1920),
`ipad-paysage` (2048×1536), `ipad-portrait` (1536×2048). Toutes en H.264, 30 i/s, sans piste audio.

## Reel « conseils » (9:16 pour Instagram, Facebook, TikTok)

`conseils.html` réutilise le même moteur. Les conseils se modifient dans `conseils-textes.js`
(titre, explication, scène animée, style du texte, mots mis en valeur), puis :

```bash
node render.cjs --conseils            # → videos/ms-mobile-conseils-reel.mp4 (1080×1920)
node render.cjs --conseils --apercu   # images fixes de contrôle
```

La voix off (`assets/voix-conseils.mp3`, ElevenLabs) est intégrée au MP4 si `audio` est renseigné dans
`conseils-textes.js` ; son volume est normalisé pour les réseaux sociaux (−14 LUFS). Les durées des cartes et
de l'accroche y sont calées sur la voix : avec un nouvel enregistrement, il faut les réajuster.

## Autres Reels

Chaque Reel a son fichier de textes `<nom>-textes.js` (même format), rendu avec `node render.cjs --reel <nom>` :

| Reel | Fichier | Vidéo |
|---|---|---|
| 6 conseils pour faire durer votre téléphone | `conseils-textes.js` | `videos/ms-mobile-conseils-reel.mp4` |
| Téléphone tombé dans l'eau ? 5 réflexes | `eau-textes.js` | `videos/ms-mobile-eau-reel.mp4` |
| Votre batterie est-elle fatiguée ? 5 signes | `batterie-textes.js` | `videos/ms-mobile-batterie-reel.mp4` |
| Vous vendez votre téléphone ? 5 étapes avant | `vente-textes.js` | `videos/ms-mobile-vente-reel.mp4` |
| Téléphone lent ? 5 astuces pour le booster | `lent-textes.js` | `videos/ms-mobile-lent-reel.mp4` |
| Écran cassé ? 5 erreurs à éviter | `ecran-textes.js` | `videos/ms-mobile-ecran-reel.mp4` |
| Votre téléphone ne charge plus ? 5 causes | `charge-textes.js` | `videos/ms-mobile-charge-reel.mp4` |
| Téléphone d’occasion ? 5 pièges à éviter | `occasion-textes.js` | `videos/ms-mobile-occasion-reel.mp4` |
| Un téléphone à offrir pour Noël ? 5 conseils | `noel-textes.js` | `videos/ms-mobile-noel-reel.mp4` |
| Vos photos sont floues ? 5 causes | `photo-textes.js` | `videos/ms-mobile-photo-reel.mp4` |
| Plus de son sur votre téléphone ? 5 causes | `son-textes.js` | `videos/ms-mobile-son-reel.mp4` |
| Votre téléphone et le froid : 5 conseils pour l’hiver | `hiver-textes.js` | `videos/ms-mobile-hiver-reel.mp4` |
| Coque personnalisée : l’idée cadeau de Noël (publicité) | `coque-textes.js` | `videos/ms-mobile-coque-reel.mp4` |
| Vitre arrière cassée ? 5 raisons de la réparer | `dos-textes.js` | `videos/ms-mobile-dos-reel.mp4` |
| Votre téléphone redémarre tout seul ? 5 causes | `reboot-textes.js` | `videos/ms-mobile-reboot-reel.mp4` |
| Votre écran tactile ne répond plus ? 5 causes | `tactile-textes.js` | `videos/ms-mobile-tactile-reel.mp4` |
