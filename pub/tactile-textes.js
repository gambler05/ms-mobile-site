// ─────────────────────────────────────────────────────────────────────────────
//  MS-MOBILE — Reel n°16 « Votre écran tactile ne répond plus ? 5 causes » (9:16)
//  Même fonctionnement que conseils-textes.js.
//  Après modification : node render.cjs --reel tactile
// ─────────────────────────────────────────────────────────────────────────────
window.MS_CONFIG = {
  accroche: "Votre écran tactile ne répond plus ? 5\u00A0causes",
  accrocheAccent: "5 causes",
  accrocheScene: "tactile",
  accrocheDuree: 3.83,     // calé sur la voix off (« Un… » arrive à 4,0 s)
  finDuree: 5.27,
  audio: "assets/voix-tactile.mp3",   // voix off générée via l’API ElevenLabs (Hugo)
  etiquette: "CAUSE",
  effets: true,
  cartes: [
    { titre: "Un écran sale ou mouillé", accent: "sale ou mouillé", scene: "ecran_sale", style: "zoom", duree: 5.58,
      sousTitre: "Essuyez-le avec un chiffon doux et séchez vos mains." },
    { titre: "Un verre trempé mal posé", accent: "mal posé", scene: "bulles", style: "mots", duree: 6.61,
      sousTitre: "Bulles et décollements gênent le tactile : nous le posons proprement en boutique." },
    { titre: "Un bug du système", accent: "bug", scene: "redemarrer", style: "glisse", duree: 5.42,
      sousTitre: "Un simple redémarrage règle souvent le problème." },
    { titre: "Le tactile abîmé par une chute", accent: "abîmé", scene: "tactile_casse", style: "zoom", duree: 6.46,
      sousTitre: "Une zone ne répond plus : MS-MOBILE remplace l’écran." },
    { titre: "Un écran de mauvaise qualité", accent: "mauvaise qualité", scene: "fantome", style: "machine", duree: 7.3,
      sousTitre: "Appuis fantômes, applis qui s’ouvrent seules : nous posons des écrans de qualité." },
  ],
  final: "Tactile en panne ? MS-MOBILE s’en occupe.",
  finalAccent: "MS-MOBILE",
  finalSous: "Abonnez-vous pour recevoir d’autres conseils.",
};
