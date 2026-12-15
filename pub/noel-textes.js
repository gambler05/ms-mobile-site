// ─────────────────────────────────────────────────────────────────────────────
//  MS-MOBILE — Reel n°9 « Un téléphone à offrir pour Noël ? 5 conseils » (9:16)
//  Même fonctionnement que conseils-textes.js.  neige: true → flocons en fond
//  Après modification : node render.cjs --reel noel
// ─────────────────────────────────────────────────────────────────────────────
window.MS_CONFIG = {
  accroche: "Un téléphone à offrir pour Noël ? 5 conseils",
  accrocheAccent: "5 conseils",
  accrocheScene: "cadeau",
  accrocheDuree: 4.13,     // calé sur la voix off (« Un… » arrive à 4,3 s)
  finDuree: 5.56,
  audio: "assets/voix-noel.mp3",   // voix off ElevenLabs intégrée au MP4
  etiquette: "CONSEIL",
  effets: true,
  neige: true,
  cartes: [
    { titre: "Pensez au reconditionné", accent: "reconditionné", scene: "recond", style: "zoom", duree: 7.32,
      sousTitre: "Le même téléphone, pour un budget plus léger. Les nôtres sont vérifiés et testés." },
    { titre: "Assez de stockage", accent: "stockage", scene: "stockage_go", style: "mots", duree: 5.87,
      sousTitre: "Photos, vidéos, applis : visez au moins 128 Go pour être tranquille." },
    { titre: "Ajoutez la protection", accent: "la protection", scene: "verre", style: "glisse", duree: 5.59,
      sousTitre: "Coque et verre trempé dès le premier jour : notre protection d’écran est garantie à vie." },
    { titre: "Revendez l’ancien", accent: "l’ancien", scene: "upgrade", style: "zoom", duree: 5.53,
      sousTitre: "MS-MOBILE rachète votre ancien téléphone : de quoi alléger le prix du cadeau." },
    { titre: "Faites-vous conseiller", accent: "conseiller", scene: "boutique", style: "machine", duree: 4.88,
      sousTitre: "Venez en boutique : nous vous aidons à choisir le téléphone qui lui correspond." },
  ],
  final: "Votre cadeau de Noël ? Trouvez-le chez MS-MOBILE.",
  finalAccent: "MS-MOBILE",
  finalSous: "Abonnez-vous pour recevoir d’autres conseils.",
};
