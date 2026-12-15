// ─────────────────────────────────────────────────────────────────────────────
//  MS-MOBILE — Reel n°6 « Écran cassé ? 5 erreurs à éviter » (9:16)
//  Même fonctionnement que conseils-textes.js.
//  Après modification : node render.cjs --reel ecran
// ─────────────────────────────────────────────────────────────────────────────
window.MS_CONFIG = {
  accroche: "Écran cassé ? 5\u00A0erreurs à éviter",
  accrocheAccent: "5 erreurs",
  accrocheScene: "casse",
  accrocheDuree: 4.12,     // calé sur la voix off (« Un… » arrive à 4,3 s)
  finDuree: 5.05,
  audio: "assets/voix-ecran.mp3",   // voix off ElevenLabs intégrée au MP4
  etiquette: "ERREUR",
  effets: true,
  cartes: [
    { titre: "Attendre avant de le réparer", accent: "Attendre", scene: "fissure", style: "zoom", duree: 6.14,
      sousTitre: "La fissure s’étend, l’humidité s’infiltre et le tactile finit par lâcher : la réparation coûte alors plus cher." },
    { titre: "Mettre du scotch dessus", accent: "du scotch", scene: "scotch", style: "mots", duree: 4.82,
      sousTitre: "Il ne protège rien et laisse de la colle sur l’écran." },
    { titre: "Le réparer soi-même avec un kit", accent: "soi-même", scene: "kit", style: "glisse", duree: 5.96,
      sousTitre: "Une nappe arrachée ou une batterie percée, et la réparation devient bien plus lourde." },
    { titre: "Choisir un écran bas de gamme", accent: "bas de gamme", scene: "pieces", style: "zoom", duree: 7.07,
      sousTitre: "Couleurs ternes, tactile capricieux : chez MS-MOBILE, nous posons des écrans de qualité." },
    { titre: "Oublier la protection après", accent: "la protection", scene: "verre", style: "machine", duree: 5.33,
      sousTitre: "Verre trempé posé en boutique : la protection d’écran MS-MOBILE est garantie à vie." },
  ],
  final: "Écran cassé ? MS-MOBILE le répare.",
  finalAccent: "MS-MOBILE",
  finalSous: "Abonnez-vous pour recevoir d’autres conseils.",
};
