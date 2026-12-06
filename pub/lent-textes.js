// ─────────────────────────────────────────────────────────────────────────────
//  MS-MOBILE — Reel n°5 « Téléphone lent ? 5 solutions » (9:16)
//  Même fonctionnement que conseils-textes.js.
//  effets: true → animations enrichies (entrée 3D, orbite, flottement, sortie zoom)
//  Après modification : node render.cjs --reel lent
// ─────────────────────────────────────────────────────────────────────────────
window.MS_CONFIG = {
  accroche: "Téléphone lent ? 5 solutions",
  accrocheAccent: "5 solutions",
  accrocheScene: "lent",
  accrocheDuree: 3.5,
  finDuree: 5.5,
  etiquette: "ASTUCE",
  effets: true,
  cartes: [
    { titre: "Redémarrez-le régulièrement", accent: "Redémarrez-le", scene: "redemarrer", style: "zoom", duree: 5.5,
      sousTitre: "Une fois par semaine, c’est le geste simple qui relance tout ce qui bloque." },
    { titre: "Libérez du stockage", accent: "du stockage", scene: "stockage", style: "mots", duree: 5.5,
      sousTitre: "Un téléphone plein ralentit : transférez vos photos et vidéos." },
    { titre: "Une batterie usée bride le téléphone", accent: "batterie usée", scene: "perf", style: "glisse", duree: 5.5,
      sousTitre: "MS-MOBILE la remplace rapidement : votre téléphone retrouve sa vitesse." },
    { titre: "Faites-le diagnostiquer", accent: "diagnostiquer", scene: "diagnostic", style: "zoom", duree: 5.5,
      sousTitre: "En boutique, nous trouvons la cause du problème et vous proposons la bonne solution." },
    { titre: "Trop vieux ? Passez au reconditionné", accent: "reconditionné", scene: "upgrade", style: "machine", duree: 5.5,
      sousTitre: "MS-MOBILE reprend votre ancien téléphone et vous propose un modèle reconditionné." },
  ],
  final: "Toujours lent ? MS-MOBILE s’en occupe.",
  finalAccent: "MS-MOBILE",
  finalSous: "Abonnez-vous pour recevoir d’autres conseils.",
};
