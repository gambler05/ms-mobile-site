// ─────────────────────────────────────────────────────────────────────────────
//  MS-MOBILE — Reel n°14 « Vitre arrière cassée ? 5 raisons de la réparer » (9:16)
//  Même fonctionnement que conseils-textes.js.
//  Après modification : node render.cjs --reel dos
// ─────────────────────────────────────────────────────────────────────────────
window.MS_CONFIG = {
  accroche: "Vitre arrière cassée ? 5\u00A0raisons de la réparer",
  accrocheAccent: "5 raisons",
  accrocheScene: "dos_casse",
  accrocheDuree: 4.66,     // calé sur la voix off (« Un… » arrive à 4,8 s)
  finDuree: 6.25,
  audio: "assets/voix-dos.mp3",   // voix off générée via l’API ElevenLabs (Hugo)
  etiquette: "RAISON",
  effets: true,
  cartes: [
    { titre: "Les éclats coupent", accent: "coupent", scene: "eclats", style: "zoom", duree: 5.48,
      sousTitre: "De petits morceaux de verre peuvent vous blesser les doigts." },
    { titre: "L’eau et la poussière entrent", accent: "L’eau et la poussière", scene: "infiltration", style: "mots", duree: 5.61,
      sousTitre: "Les fissures laissent passer l’humidité jusqu’aux composants." },
    { titre: "La recharge sans fil faiblit", accent: "sans fil", scene: "sans_fil", style: "glisse", duree: 4.3,
      sousTitre: "Une vitre arrière fissurée peut perturber la charge sans fil." },
    { titre: "La fissure s’aggrave", accent: "s’aggrave", scene: "aggrave", style: "zoom", duree: 6.94,
      sousTitre: "Jour après jour, elle s’étend et le verre se détache." },
    { titre: "Il perd de la valeur", accent: "valeur", scene: "revente", style: "machine", duree: 7.65,
      sousTitre: "MS-MOBILE remplace la vitre arrière : votre téléphone retrouve son allure." },
  ],
  final: "Vitre arrière cassée ? MS-MOBILE s’en occupe.",
  finalAccent: "MS-MOBILE",
  finalSous: "Abonnez-vous pour recevoir d’autres conseils.",
};
