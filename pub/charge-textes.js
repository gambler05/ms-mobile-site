// ─────────────────────────────────────────────────────────────────────────────
//  MS-MOBILE — Reel n°7 « Votre téléphone ne charge plus ? 5 causes » (9:16)
//  Même fonctionnement que conseils-textes.js.
//  Après modification : node render.cjs --reel charge
// ─────────────────────────────────────────────────────────────────────────────
window.MS_CONFIG = {
  accroche: "Votre téléphone ne charge plus ? 5 causes",
  accrocheAccent: "5 causes",
  accrocheScene: "pas_charge",
  accrocheDuree: 3.34,     // calé sur la voix off (« Un… » arrive à 3,5 s)
  finDuree: 5.03,
  audio: "assets/voix-charge.mp3",   // voix off ElevenLabs intégrée au MP4
  etiquette: "CAUSE",
  effets: true,
  cartes: [
    { titre: "Un câble abîmé", accent: "abîmé", scene: "cable", style: "zoom", duree: 6.54,
      sousTitre: "Gaine déchirée, fils à nu : il charge mal et peut être dangereux. Câbles de qualité disponibles en boutique." },
    { titre: "Un chargeur bas de gamme", accent: "bas de gamme", scene: "chargeur2", style: "mots", duree: 5.28,
      sousTitre: "Il chauffe, charge lentement et use la batterie. Préférez un chargeur certifié." },
    { titre: "Un port de charge encrassé", accent: "encrassé", scene: "port", style: "glisse", duree: 6.45,
      sousTitre: "Surtout pas d’aiguille ni de trombone : nous le nettoyons en boutique, sans risque." },
    { titre: "Un connecteur usé", accent: "usé", scene: "connecteur", style: "zoom", duree: 6.39,
      sousTitre: "Faux contact, câble qui bouge : MS-MOBILE remplace le connecteur de charge." },
    { titre: "Une batterie en fin de vie", accent: "en fin de vie", scene: "fin_batt", style: "machine", duree: 5.46,
      sousTitre: "La charge bloque ou retombe d’un coup : il est temps de la remplacer, en boutique." },
  ],
  final: "Il ne charge plus ? MS-MOBILE s’en occupe.",
  finalAccent: "MS-MOBILE",
  finalSous: "Abonnez-vous pour recevoir d’autres conseils.",
};
