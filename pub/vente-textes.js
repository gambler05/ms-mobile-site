// ─────────────────────────────────────────────────────────────────────────────
//  MS-MOBILE — Reel n°4 « Vous vendez votre téléphone ? 5 étapes avant » (9:16)
//  Même fonctionnement que conseils-textes.js.
//  Après modification : node render.cjs --reel vente
// ─────────────────────────────────────────────────────────────────────────────
window.MS_CONFIG = {
  accroche: "Vous vendez votre téléphone ? 5 étapes avant",
  accrocheAccent: "5 étapes",
  accrocheScene: "vente",
  accrocheDuree: 3.32,     // calé sur la voix off (« Un… » arrive à 3,5 s)
  finDuree: 5.0,
  audio: "assets/voix-vente.mp3",   // voix off ElevenLabs intégrée au MP4
  etiquette: "ÉTAPE",
  cartes: [
    { titre: "Sauvegardez vos données", accent: "vos données", scene: "sauvegarde", style: "zoom", duree: 5.76,
      sousTitre: "Photos, contacts, messages : faites une copie sur le cloud ou sur votre ordinateur." },
    { titre: "Déconnectez vos comptes", accent: "vos comptes", scene: "deconnexion", style: "mots", duree: 7.42,
      sousTitre: "Désactivez « Localiser » et retirez votre compte iCloud ou Google, sinon le téléphone reste bloqué." },
    { titre: "Retirez la carte SIM", accent: "la carte SIM", scene: "sim", style: "glisse", duree: 3.92,
      sousTitre: "Sans oublier la carte mémoire, si votre téléphone en possède une." },
    { titre: "Réinitialisez-le", accent: "Réinitialisez-le", scene: "reinitialiser", style: "zoom", duree: 3.68,
      sousTitre: "Effacez tout le contenu et les réglages pour protéger votre vie privée." },
    { titre: "Faites-le estimer", accent: "estimer", scene: "estimation", style: "machine", duree: 6.33,
      sousTitre: "Chez MS-MOBILE : rachat sur rendez-vous ou directement en boutique." },
  ],
  final: "Vous voulez le vendre ? MS-MOBILE le rachète.",
  finalAccent: "MS-MOBILE",
  finalSous: "Abonnez-vous pour recevoir d’autres conseils.",
};
