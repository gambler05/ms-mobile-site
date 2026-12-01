// ─────────────────────────────────────────────────────────────────────────────
//  MS-MOBILE — Reel « conseils » (format 9:16 pour Instagram, Facebook, TikTok)
//
//  C'est le SEUL fichier à modifier pour changer les conseils.
//  titre    : phrase courte, en gros         sousTitre : explication (1 à 2 lignes)
//  scene    : "batterie", "chaleur", "chargeur", "luminosite", "majs", "ecran",
//             "donnees", "domicile", "pro"
//  style    : "mots", "glisse", "zoom", "reveal", "machine"
//  accent   : passage du titre mis en valeur en bleu (doit figurer tel quel dans le titre)
//  duree    : secondes à l'écran (ici calées sur la voix off : chaque conseil démarre sur l'annonce de son numéro)
//
//  Après modification : node render.cjs --conseils
// ─────────────────────────────────────────────────────────────────────────────
window.MS_CONFIG = {
  accroche: "6 conseils pour faire durer votre téléphone",
  accrocheAccent: "6 conseils",
  accrocheDuree: 2.5,       // calé sur la voix off (« Un… » arrive à 2,6 s)
  finDuree: 6,
  audio: "assets/voix-conseils.mp3",   // voix off ElevenLabs intégrée au MP4 (supprimer la ligne pour une vidéo muette)
  cartes: [
    { titre: "Chargez entre 20 % et 80 %", accent: "20 % et 80 %", scene: "batterie", style: "mots", duree: 5.0,
      sousTitre: "Les charges complètes de 0 à 100 % usent la batterie plus vite. Activez la recharge optimisée." },
    { titre: "Évitez la chaleur", accent: "la chaleur", scene: "chaleur", style: "zoom", duree: 4.7,
      sousTitre: "Ne laissez pas votre téléphone au soleil ou dans la voiture : la chaleur abîme la batterie." },
    { titre: "Chargeur et câble certifiés", accent: "certifiés", scene: "chargeur", style: "glisse", duree: 5.4,
      sousTitre: "Un chargeur de mauvaise qualité peut endommager la batterie et le port de charge." },
    { titre: "Mode sombre et luminosité auto", accent: "Mode sombre", scene: "luminosite", style: "mots", duree: 5.05,
      sousTitre: "Sur les écrans OLED, ils réduisent nettement la consommation de la batterie." },
    { titre: "Faites les mises à jour", accent: "mises à jour", scene: "majs", style: "machine", duree: 4.8,
      sousTitre: "Elles corrigent les failles de sécurité et améliorent souvent les performances." },
    { titre: "Verre trempé et coque", accent: "Verre trempé", scene: "ecran", style: "glisse", duree: 3.9,
      sousTitre: "Ils protègent votre écran et votre téléphone des chocs et des rayures." },
  ],
  final: "Un souci avec votre téléphone ? MS-MOBILE s’en occupe.",
  finalAccent: "MS-MOBILE",
  finalSous: "Abonnez-vous pour recevoir d’autres conseils.",
};
