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
    { titre: "Traitement de données sécurisé.",                                  icone: "securite",    duree: 4.5 },
    { titre: "Protection écran garantie à vie.",                                 icone: "protection",  duree: 4.5 },
    { titre: "Déplacement pour dépannage, réparation sur rendez-vous (RDV).",    icone: "deplacement", duree: 5.5 },
    { titre: "Problème résolu à 83 % (pourcentage à confirmer).",                icone: "reussite",    duree: 5 },
    { titre: "Remise de prix pour les réparations destinées aux professionnels.", icone: "pro",         duree: 5.5 },
  ],
  // Dernier texte : affiché à côté du logo, en conclusion.
  final: "Achat de téléphones d’occasion : voir avec le service d’achat, sur rendez-vous, avec possibilité d’achat sur place.",
};
