// ─────────────────────────────────────────────────────────────────────────────
//  MS-MOBILE — Reel n°15 « Votre téléphone redémarre tout seul ? 5 causes » (9:16)
//  Même fonctionnement que conseils-textes.js.
//  Après modification : node render.cjs --reel reboot
// ─────────────────────────────────────────────────────────────────────────────
window.MS_CONFIG = {
  accroche: "Votre téléphone redémarre tout seul ? 5\u00A0causes",
  accrocheAccent: "5 causes",
  accrocheScene: "boucle",
  accrocheDuree: 4.74,     // calé sur la voix off (« Un… » arrive à 4,9 s)
  finDuree: 5.52,
  audio: "assets/voix-reboot.mp3",   // voix off générée via l’API ElevenLabs (Hugo)
  etiquette: "CAUSE",
  effets: true,
  cartes: [
    { titre: "Une mise à jour en attente", accent: "mise à jour", scene: "majs_s", style: "zoom", duree: 5.88,
      sousTitre: "Installez-la : elle corrige souvent les bugs qui font redémarrer le téléphone." },
    { titre: "Un stockage plein", accent: "plein", scene: "stockage", style: "mots", duree: 6.63,
      sousTitre: "Sans espace libre, le système plante : faites un peu de ménage." },
    { titre: "Un bouton d’allumage coincé", accent: "coincé", scene: "bouton", style: "glisse", duree: 7.57,
      sousTitre: "Il reste enfoncé et relance le téléphone : MS-MOBILE le répare." },
    { titre: "Une batterie usée", accent: "usée", scene: "fin_batt", style: "zoom", duree: 6.32,
      sousTitre: "Elle n’arrive plus à fournir assez d’énergie : il est temps de la remplacer." },
    { titre: "Une chute ou de l’eau", accent: "chute ou de l’eau", scene: "carte_mere", style: "machine", duree: 6.37,
      sousTitre: "La carte mère peut être touchée : nous faisons le diagnostic en boutique." },
  ],
  final: "Il redémarre tout seul ? MS-MOBILE s’en occupe.",
  finalAccent: "MS-MOBILE",
  finalSous: "Abonnez-vous pour recevoir d’autres conseils.",
};
