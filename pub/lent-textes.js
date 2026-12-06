// ─────────────────────────────────────────────────────────────────────────────
//  MS-MOBILE — Reel n°5 « Téléphone lent ? 5 astuces pour le booster » (9:16)
//  Même fonctionnement que conseils-textes.js.
//  effets: true → animations enrichies (entrée 3D, orbite, flottement, sortie zoom)
//  Après modification : node render.cjs --reel lent
// ─────────────────────────────────────────────────────────────────────────────
window.MS_CONFIG = {
  accroche: "Téléphone lent ? 5 astuces pour le booster",
  accrocheAccent: "5 astuces",
  accrocheScene: "lent",
  accrocheDuree: 3.5,
  finDuree: 5.5,
  etiquette: "ASTUCE",
  effets: true,
  cartes: [
    { titre: "Redémarrez-le régulièrement", accent: "Redémarrez-le", scene: "redemarrer", style: "zoom", duree: 5.5,
      sousTitre: "Une fois par semaine : cela vide la mémoire vive et relance les processus bloqués." },
    { titre: "Libérez du stockage", accent: "du stockage", scene: "stockage", style: "mots", duree: 5.5,
      sousTitre: "Un téléphone plein ralentit : supprimez les vidéos lourdes et les doublons." },
    { titre: "Supprimez les applis inutiles", accent: "applis inutiles", scene: "applis", style: "glisse", duree: 5.5,
      sousTitre: "Elles occupent de la place et tournent souvent en arrière-plan." },
    { titre: "Videz le cache", accent: "le cache", scene: "cache", style: "zoom", duree: 5.5,
      sousTitre: "Sur Android, dans les réglages de chaque application ; sur iPhone, dans les réglages de Safari." },
    { titre: "Vérifiez la batterie", accent: "la batterie", scene: "perf", style: "machine", duree: 5.5,
      sousTitre: "Une batterie usée peut brider les performances : la remplacer redonne de la vitesse." },
  ],
  final: "Toujours lent ? MS-MOBILE s’en occupe.",
  finalAccent: "MS-MOBILE",
  finalSous: "Abonnez-vous pour recevoir d’autres conseils.",
};
