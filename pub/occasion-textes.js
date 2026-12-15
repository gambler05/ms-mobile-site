// ─────────────────────────────────────────────────────────────────────────────
//  MS-MOBILE — Reel n°8 « Téléphone d'occasion ? 5 pièges à éviter » (9:16)
//  Même fonctionnement que conseils-textes.js.
//  Après modification : node render.cjs --reel occasion
// ─────────────────────────────────────────────────────────────────────────────
window.MS_CONFIG = {
  accroche: "Téléphone d’occasion ? 5 pièges à éviter",
  accrocheAccent: "5 pièges",
  accrocheScene: "occasion",
  accrocheDuree: 3.72,     // calé sur la voix off (« Un… » arrive à 3,9 s)
  finDuree: 5.17,
  audio: "assets/voix-occasion.mp3",   // voix off ElevenLabs intégrée au MP4
  etiquette: "PIÈGE",
  effets: true,
  cartes: [
    { titre: "Bloqué par l’ancien propriétaire", accent: "Bloqué", scene: "compte_bloque", style: "zoom", duree: 6.96,
      sousTitre: "Si son compte iCloud ou Google est encore actif, le téléphone est inutilisable." },
    { titre: "Un téléphone signalé volé", accent: "signalé volé", scene: "imei", style: "mots", duree: 5.52,
      sousTitre: "Son IMEI peut être bloqué par les opérateurs : plus d’appels ni de réseau." },
    { titre: "Une batterie usée cachée", accent: "usée cachée", scene: "batt_cachee", style: "glisse", duree: 5.91,
      sousTitre: "Il brille à l’extérieur, mais la batterie peut être à bout de souffle." },
    { titre: "Des pièces de mauvaise qualité", accent: "mauvaise qualité", scene: "piece_inconnue", style: "zoom", duree: 4.67,
      sousTitre: "Écran ou batterie bas de gamme : le téléphone affiche « Pièce inconnue »." },
    { titre: "La solution : achetez chez un pro", accent: "chez un pro", scene: "boutique", style: "machine", duree: 8.13,
      sousTitre: "Chez MS-MOBILE, nos téléphones reconditionnés sont vérifiés, testés et vendus avec facture." },
  ],
  final: "Un téléphone fiable ? Venez chez MS-MOBILE.",
  finalAccent: "MS-MOBILE",
  finalSous: "Abonnez-vous pour recevoir d’autres conseils.",
};
