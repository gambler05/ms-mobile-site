// ─────────────────────────────────────────────────────────────────────────────
//  MS-MOBILE — Reel n°2 « Téléphone tombé dans l'eau ? 5 réflexes » (9:16)
//  Même fonctionnement que conseils-textes.js.
//  Après modification : node render.cjs --reel eau
// ─────────────────────────────────────────────────────────────────────────────
window.MS_CONFIG = {
  accroche: "Téléphone tombé dans l’eau ? 5 réflexes",
  accrocheAccent: "5 réflexes",
  accrocheScene: "chute",
  accrocheDuree: 3.75,     // calé sur la voix off (« Un… » arrive à 3,9 s)
  finDuree: 5,
  audio: "assets/voix-eau.mp3",   // voix off ElevenLabs intégrée au MP4
  etiquette: "RÉFLEXE",
  cartes: [
    { titre: "Éteignez-le tout de suite", accent: "tout de suite", scene: "eteindre", style: "zoom", duree: 4.0,
      sousTitre: "Ne le rallumez pas pour vérifier qu’il fonctionne : le courant peut endommager les composants mouillés." },
    { titre: "Ne le chargez surtout pas", accent: "surtout pas", scene: "pas_charger", style: "mots", duree: 3.78,
      sousTitre: "Brancher un téléphone mouillé peut provoquer un court-circuit." },
    { titre: "Retirez la coque et la carte SIM", accent: "la coque et la carte SIM", scene: "secher", style: "glisse", duree: 4.2,
      sousTitre: "Puis séchez l’extérieur avec un chiffon doux, sans enfoncer d’objet dans les ports." },
    { titre: "Ni riz, ni sèche-cheveux", accent: "Ni riz, ni sèche-cheveux", scene: "pas_riz", style: "mots", duree: 4.08,
      sousTitre: "Le riz laisse de la poussière dans les ports, et la chaleur abîme les composants." },
    { titre: "Direction le réparateur, vite", accent: "le réparateur", scene: "urgence", style: "machine", duree: 4.79,
      sousTitre: "L’oxydation peut commencer en quelques heures : un nettoyage rapide sauve souvent le téléphone." },
  ],
  final: "Tombé dans l’eau ? MS-MOBILE s’en occupe.",
  finalAccent: "MS-MOBILE",
  finalSous: "Abonnez-vous pour recevoir d’autres conseils.",
};
