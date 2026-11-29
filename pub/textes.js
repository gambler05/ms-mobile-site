// ─────────────────────────────────────────────────────────────────────────────
//  MS-MOBILE — textes de la publicité en boutique
//
//  C'est le SEUL fichier à modifier pour changer les messages.
//  Chaque carte reste 4 secondes à l'écran (modifiable avec "duree").
//  La durée totale s'ajuste toute seule : 5 s d'intro + les cartes + 7 s de fin.
//
//  icone (facultatif) : "reparation", "vente", "reconditionnement",
//                       "accessoires", "telephone", "etoile"
//  sousTitre (facultatif) : une deuxième ligne, plus petite, sous le titre.
//
//  Après modification : node render.cjs   (refabrique toutes les vidéos MP4)
// ─────────────────────────────────────────────────────────────────────────────
window.MS_CONFIG = {
  cartes: [
    { titre: "Réparation",            icone: "reparation" },
    { titre: "Vente",                 icone: "vente" },
    { titre: "Reconditionnement",     icone: "reconditionnement" },
    { titre: "Accessoires high-tech", icone: "accessoires" },
  ],
  // Texte affiché à côté du logo, en conclusion.
  final: "Réparation · Vente · Reconditionnement · Accessoires high-tech",
};
