// ─────────────────────────────────────────────────────────────────────────────
//  MS-MOBILE — Reel n°3 « Votre batterie est-elle fatiguée ? 5 signes » (9:16)
//  Même fonctionnement que conseils-textes.js.
//  Après modification : node render.cjs --reel batterie
// ─────────────────────────────────────────────────────────────────────────────
window.MS_CONFIG = {
  accroche: "Votre batterie est-elle fatiguée ? 5 signes",
  accrocheAccent: "5 signes",
  accrocheScene: "batterie_vide",
  accrocheDuree: 3.5,
  finDuree: 5.5,
  etiquette: "SIGNE",
  cartes: [
    { titre: "Elle se vide à vue d’œil", accent: "à vue d’œil", scene: "decharge", style: "zoom", duree: 5,
      sousTitre: "Vous rechargez plusieurs fois par jour alors que votre usage n’a pas changé." },
    { titre: "Il s’éteint tout seul", accent: "tout seul", scene: "coupure", style: "mots", duree: 5,
      sousTitre: "Votre téléphone se coupe à 20 ou 30 %, surtout quand il fait froid." },
    { titre: "Il chauffe sans raison", accent: "sans raison", scene: "chauffe", style: "glisse", duree: 5,
      sousTitre: "Une chaleur anormale, même au repos, peut venir d’une batterie usée." },
    { titre: "L’écran se soulève", accent: "se soulève", scene: "gonflee", style: "zoom", duree: 5,
      sousTitre: "Batterie gonflée : arrêtez de le charger et faites-le vérifier sans attendre." },
    { titre: "Santé de la batterie sous 80 %", accent: "sous 80 %", scene: "sante", style: "machine", duree: 5,
      sousTitre: "Vérifiez l’état de la batterie dans les réglages : sous 80 %, pensez à la remplacer." },
  ],
  final: "Batterie fatiguée ? MS-MOBILE s’en occupe.",
  finalAccent: "MS-MOBILE",
  finalSous: "Abonnez-vous pour recevoir d’autres conseils.",
};
