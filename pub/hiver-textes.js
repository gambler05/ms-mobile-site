// ─────────────────────────────────────────────────────────────────────────────
//  MS-MOBILE — Reel n°12 « Votre téléphone et le froid : 5 conseils » (9:16)
//  Même fonctionnement que conseils-textes.js.  neige: true → flocons en fond
//  Après modification : node render.cjs --reel hiver
// ─────────────────────────────────────────────────────────────────────────────
window.MS_CONFIG = {
  accroche: "Votre téléphone et le froid : 5 conseils pour l’hiver",
  accrocheAccent: "5 conseils",
  accrocheScene: "hiver",
  accrocheDuree: 4.99,     // calé sur la voix off (« Un… » arrive à 5,1 s)
  finDuree: 6.06,
  audio: "assets/voix-hiver.mp3",   // voix off générée via l’API ElevenLabs (Hugo)
  etiquette: "CONSEIL",
  effets: true,
  neige: true,
  cartes: [
    { titre: "Gardez-le au chaud", accent: "au chaud", scene: "poche", style: "zoom", duree: 5.98,
      sousTitre: "Le froid vide la batterie : rangez-le dans une poche intérieure." },
    { titre: "Jamais sur un radiateur", accent: "Jamais", scene: "radiateur", style: "mots", duree: 5.96,
      sousTitre: "Un choc de température abîme la batterie : laissez-le se réchauffer doucement." },
    { titre: "Attention à la condensation", accent: "condensation", scene: "condensation", style: "glisse", duree: 6.21,
      sousTitre: "En rentrant du froid, attendez qu’il soit à température avant de le charger." },
    { titre: "Protégez l’écran", accent: "l’écran", scene: "verglas", style: "zoom", duree: 7.21,
      sousTitre: "Les chutes sur le verglas sont fréquentes : notre verre trempé est garanti à vie." },
    { titre: "Il s’éteint au froid ?", accent: "au froid", scene: "coupure", style: "machine", duree: 5.92,
      sousTitre: "C’est souvent le signe d’une batterie usée : MS-MOBILE la remplace." },
  ],
  final: "Un souci cet hiver ? MS-MOBILE s’en occupe.",
  finalAccent: "MS-MOBILE",
  finalSous: "Abonnez-vous pour recevoir d’autres conseils.",
};
