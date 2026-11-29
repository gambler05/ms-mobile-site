// ─────────────────────────────────────────────────────────────────────────────
//  MS-MOBILE — textes de la publicité en boutique
//
//  C'est le SEUL fichier à modifier pour changer les messages.
//  "duree" = secondes à l'écran pour chaque carte (environ 1 s par 12 caractères).
//  La durée totale s'ajuste toute seule : 5 s d'intro + les cartes + 10 s de fin.
//
//  icone (facultatif) : "securite", "protection", "deplacement", "reussite",
//                       "pro", "reparation", "vente", "reconditionnement",
//                       "accessoires", "telephone", "etoile"
//
//  Après modification : node render.cjs   (refabrique toutes les vidéos MP4)
// ─────────────────────────────────────────────────────────────────────────────
window.MS_CONFIG = {
  cartes: [
    { titre: "Vos données personnelles sont traitées en toute confidentialité.",         icone: "securite",    duree: 5 },
    { titre: "Protection d’écran garantie à vie.",                                        icone: "protection",  duree: 4.5 },
    { titre: "Intervention à domicile ou sur site, et réparation sur rendez-vous.",       icone: "deplacement", duree: 5.5 },
    { titre: "83 % des pannes résolues par nos techniciens.",                             icone: "reussite",    duree: 4.5 },
    { titre: "Tarifs préférentiels pour les professionnels sur l’ensemble des réparations.", icone: "pro",      duree: 5.5 },
  ],
  // Dernier texte : affiché à côté du logo, en conclusion.
  final: "Rachat de vos téléphones d’occasion : sur rendez-vous auprès de notre service d’achat, ou directement en boutique.",
};
