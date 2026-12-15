// ─────────────────────────────────────────────────────────────────────────────
//  MS-MOBILE — Reel n°11 « Plus de son ? 5 causes » (9:16)
//  Même fonctionnement que conseils-textes.js.
//  Après modification : node render.cjs --reel son
// ─────────────────────────────────────────────────────────────────────────────
window.MS_CONFIG = {
  accroche: "Plus de son sur votre téléphone ? 5 causes",
  accrocheAccent: "5 causes",
  accrocheScene: "muet",
  accrocheDuree: 3.68,     // calé sur la voix off (« Un… » arrive à 3,8 s)
  finDuree: 5.85,
  audio: "assets/voix-son.mp3",   // voix off générée via l’API ElevenLabs (Hugo)
  etiquette: "CAUSE",
  effets: true,
  cartes: [
    { titre: "Le mode silencieux est activé", accent: "silencieux", scene: "silencieux", style: "zoom", duree: 6.16,
      sousTitre: "Vérifiez aussi qu’un écouteur Bluetooth n’est pas resté connecté." },
    { titre: "La grille est encrassée", accent: "encrassée", scene: "grille", style: "mots", duree: 7.03,
      sousTitre: "La poussière étouffe le son : nous la nettoyons en boutique, sans risque." },
    { titre: "Le haut-parleur est abîmé", accent: "abîmé", scene: "hp_abime", style: "glisse", duree: 6.86,
      sousTitre: "Il grésille ou sature après une chute ou de l’eau : MS-MOBILE le remplace." },
    { titre: "Le micro ne capte plus", accent: "micro", scene: "micro", style: "zoom", duree: 5.86,
      sousTitre: "Vos correspondants ne vous entendent plus : le micro se répare en boutique." },
    { titre: "L’écouteur des appels faiblit", accent: "L’écouteur", scene: "ecouteur", style: "machine", duree: 5.03,
      sousTitre: "Vous entendez mal pendant vos appels : l’écouteur interne se remplace." },
  ],
  final: "Problème de son ? MS-MOBILE s’en occupe.",
  finalAccent: "MS-MOBILE",
  finalSous: "Abonnez-vous pour recevoir d’autres conseils.",
};
