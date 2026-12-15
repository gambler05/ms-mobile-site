// ─────────────────────────────────────────────────────────────────────────────
//  MS-MOBILE — Reel n°10 « Vos photos sont floues ? 5 causes » (9:16)
//  Même fonctionnement que conseils-textes.js.
//  Après modification : node render.cjs --reel photo
// ─────────────────────────────────────────────────────────────────────────────
window.MS_CONFIG = {
  accroche: "Vos photos sont floues ? 5 causes",
  accrocheAccent: "5 causes",
  accrocheScene: "flou",
  accrocheDuree: 3.6,     // calé sur la voix off (« Un… » arrive à 3,75 s)
  finDuree: 5.35,
  audio: "assets/voix-photo.mp3",   // voix off générée via l’API ElevenLabs (Hugo)
  etiquette: "CAUSE",
  effets: true,
  cartes: [
    { titre: "Un objectif sale", accent: "sale", scene: "objectif_sale", style: "zoom", duree: 6.99,
      sousTitre: "Une trace de doigt suffit à tout flouter : essuyez-le avec un chiffon doux." },
    { titre: "La coque gêne l’objectif", accent: "la coque", scene: "coque", style: "mots", duree: 6.63,
      sousTitre: "Une coque mal ajustée crée des ombres et des reflets sur vos photos." },
    { titre: "La vitre de l’objectif est fissurée", accent: "fissurée", scene: "lentille", style: "glisse", duree: 9.09,
      sousTitre: "Traînées, halos, flou : MS-MOBILE remplace la vitre de l’objectif." },
    { titre: "Le stabilisateur est abîmé", accent: "stabilisateur", scene: "stabilisateur", style: "zoom", duree: 8.23,
      sousTitre: "Après une chute ou des vibrations, l’image tremble : le module photo doit être réparé." },
    { titre: "De la buée dans l’objectif", accent: "buée", scene: "buee", style: "machine", duree: 7.14,
      sousTitre: "C’est l’humidité qui est entrée : faites-le vérifier en boutique avant l’oxydation." },
  ],
  final: "Photos floues ? MS-MOBILE s’en occupe.",
  finalAccent: "MS-MOBILE",
  finalSous: "Abonnez-vous pour recevoir d’autres conseils.",
};
