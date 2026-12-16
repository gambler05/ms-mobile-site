// ─────────────────────────────────────────────────────────────────────────────
//  MS-MOBILE — Reel n°13 « Coque personnalisée : l’idée cadeau de Noël » (9:16)
//  Publicité : photos réelles de la boutique (assets/coque-noel*.jpg).
//  Après modification : node render.cjs --reel coque
// ─────────────────────────────────────────────────────────────────────────────
window.MS_CONFIG = {
  photos: ["assets/coque-noel.jpg", "assets/coque-noel-design.jpg"],
  accroche: "Idée cadeau de Noël : la coque personnalisée",
  accrocheAccent: "coque personnalisée",
  accrocheScene: "coque_photo",
  accrocheDuree: 3.17,     // calé sur la voix off (« Un… » arrive à 3,3 s)
  finDuree: 5.98,
  audio: "assets/voix-coque.mp3",   // voix off générée via l’API ElevenLabs (Hugo)
  etiquette: "CADEAU",
  effets: true,
  neige: true,
  cartes: [
    { titre: "Votre photo, votre design", accent: "votre design", scene: "impression", style: "zoom", duree: 6.72,
      sousTitre: "Une photo souvenir ou le visuel de votre choix, imprimé en haute qualité." },
    { titre: "19 € — tous modèles", accent: "19 €", scene: "prix", style: "mots", duree: 7.23,
      sousTitre: "Prix spécial Noël : iPhone, Samsung, Xiaomi, Oppo, Huawei… on fait tout." },
    { titre: "Prête en quelques minutes", accent: "quelques minutes", scene: "minutes", style: "glisse", duree: 3.68,
      sousTitre: "Vous repartez avec votre coque, directement en boutique." },
    { titre: "Emballage cadeau disponible", accent: "Emballage cadeau", scene: "emballage", style: "machine", duree: 5.46,
      sousTitre: "Un cadeau unique, prêt à offrir sous le sapin." },
  ],
  final: "Votre imagination, notre impression ! MS-MOBILE, Bettembourg.",
  finalAccent: "MS-MOBILE",
  finalSous: "Passez directement en boutique.",
};
