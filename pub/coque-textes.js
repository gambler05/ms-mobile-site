// ─────────────────────────────────────────────────────────────────────────────
//  MS-MOBILE — Reel n°13 « Coque personnalisée : l’idée cadeau de Noël » (9:16)
//  Publicité : photos réelles de la boutique (assets/coque-noel*.jpg).
//  Après modification : node render.cjs --reel coque
// ─────────────────────────────────────────────────────────────────────────────
window.MS_CONFIG = {
  photos: ["assets/coque-noel.jpg", "assets/coque-noel-design.jpg"],
  email: "msmobile.lu@gmail.com",
  accroche: "Idée cadeau de Noël : la coque personnalisée",
  accrocheAccent: "coque personnalisée",
  accrocheScene: "coque_photo",
  accrocheDuree: 2.96,     // calé sur la voix off (« Un… » arrive à 3,1 s)
  finDuree: 5.53,
  audio: "assets/voix-coque.mp3",   // voix off générée via l’API ElevenLabs (Hugo)
  etiquette: "CADEAU",
  effets: true,
  neige: true,
  cartes: [
    { titre: "Votre photo, votre design", accent: "votre design", scene: "impression", style: "zoom", duree: 6.44,
      sousTitre: "Une photo souvenir ou le visuel de votre choix, imprimé en haute qualité." },
    { titre: "19 € — tous modèles", accent: "19 €", scene: "prix", style: "mots", duree: 6.78,
      sousTitre: "Prix spécial Noël : iPhone, Samsung, Xiaomi, Oppo, Huawei… on fait tout." },
    { titre: "Prête en quelques minutes", accent: "quelques minutes", scene: "minutes", style: "glisse", duree: 3.69,
      sousTitre: "Vous repartez avec votre coque, directement en boutique." },
    { titre: "Loin de la boutique ? On vous l’envoie", accent: "On vous l’envoie", scene: "envoi", style: "zoom", duree: 6.83,
      sousTitre: "Paiement par virement, livraison par la poste ou en Mondial Relay." },
    { titre: "Envoyez-nous votre photo", accent: "votre photo", scene: "email", style: "machine", duree: 6.65,
      sousTitre: "Par e-mail à msmobile.lu@gmail.com" },
  ],
  final: "Votre imagination, notre impression ! MS-MOBILE, Bettembourg.",
  finalAccent: "MS-MOBILE",
  finalSous: "msmobile.lu@gmail.com",
};
