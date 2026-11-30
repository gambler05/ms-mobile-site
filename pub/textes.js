// ─────────────────────────────────────────────────────────────────────────────
//  MS-MOBILE — textes de la publicité en boutique
//
//  C'est le SEUL fichier à modifier pour changer les messages.
//  duree  : secondes à l'écran pour la carte.
//  scene  : animation illustrée — "donnees", "ecran", "domicile", "compteur", "pro"
//  style  : apparition du texte — "machine" (frappe), "glisse", "mots", "reveal", "zoom"
//  accent : passage du texte mis en valeur en bleu et souligné (doit figurer tel quel dans le titre)
//  La durée totale s'ajuste toute seule : 5 s d'intro + les cartes + 10 s de fin.
//
//  Après modification : node render.cjs   (refabrique toutes les vidéos MP4)
// ─────────────────────────────────────────────────────────────────────────────
window.MS_CONFIG = {
  cartes: [
    { titre: "Vos données personnelles sont traitées en toute confidentialité.",
      scene: "donnees",  style: "machine", accent: "en toute confidentialité", duree: 6 },
    { titre: "Protection d’écran garantie à vie.",
      scene: "ecran",    style: "glisse",  accent: "garantie à vie",           duree: 5.5 },
    { titre: "Intervention à domicile ou sur site, et réparation sur rendez-vous.",
      scene: "domicile", style: "mots",    accent: "à domicile ou sur site",   duree: 6 },
    { titre: "83 % des pannes résolues par nos techniciens.",
      scene: "compteur", style: "reveal",  accent: "83 %",                     duree: 5.5 },
    { titre: "Tarifs préférentiels pour les professionnels sur l’ensemble des réparations.",
      scene: "pro",      style: "zoom",    accent: "Tarifs préférentiels",     duree: 6 },
  ],
  // Dernier texte : affiché à côté du logo, en conclusion.
  final: "Rachat de vos téléphones d’occasion : sur rendez-vous auprès de notre service d’achat, ou directement en boutique.",
  finalAccent: "Rachat de vos téléphones d’occasion",
};
