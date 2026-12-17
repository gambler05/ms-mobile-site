// ─────────────────────────────────────────────────────────────────────────────
//  MS-MOBILE — Reel n°13 « Coque personnalisée : l’idée cadeau de Noël » (9:16)
//  Publicité : photos réelles de la boutique (assets/coque-noel*.jpg).
//  Après modification : node render.cjs --reel coque
// ─────────────────────────────────────────────────────────────────────────────
window.MS_CONFIG = {
  photos: ["assets/coque-noel.jpg", "assets/coque-noel-design.jpg", "assets/logo-la-poste.png", "assets/logo-post-lux.png", "assets/logo-mondial-relay.png"],
  site: "www.msmobile.fr",
  accroche: "Idée cadeau de Noël : la coque personnalisée",
  accrocheAccent: "coque personnalisée",
  accrocheScene: "coque_photo",
  accrocheDuree: 2.75,     // calé sur la voix off (« Un… » arrive à 2,9 s)
  finDuree: 7.06,
  audio: "assets/voix-coque.mp3",   // voix off générée via l’API ElevenLabs (Hugo)
  etiquette: "CADEAU",
  effets: true,
  neige: true,
  cartes: [
    { titre: "Votre photo, votre design", accent: "votre design", scene: "impression", style: "zoom", duree: 6.2,
      sousTitre: "Une photo souvenir ou le visuel de votre choix, imprimé en haute qualité." },
    { titre: "19 € — tous modèles", accent: "19 €", scene: "prix", style: "mots", duree: 5.95,
      sousTitre: "Prix spécial Noël : iPhone, Samsung, Xiaomi, Oppo, Huawei… on fait tout." },
    { titre: "Prête en quelques minutes", accent: "quelques minutes", scene: "minutes", style: "glisse", duree: 3.35,
      sousTitre: "Vous repartez avec votre coque, directement en boutique." },
    { titre: "Commandez sur msmobile.fr", accent: "msmobile.fr", scene: "site", style: "zoom", duree: 7.7,
      sousTitre: "Rubrique Boutique : ajoutez votre photo et payez directement en ligne." },
    { titre: "Livraison par la poste ou Mondial Relay", accent: "Mondial Relay", scene: "envoi", style: "machine", duree: 4.35,
      sousTitre: "Vous êtes loin ou ne pouvez pas vous déplacer ? On vous l’envoie." },
  ],
  final: "Votre imagination, notre impression ! MS-MOBILE, Bettembourg.",
  finalAccent: "MS-MOBILE",
  finalSous: "www.msmobile.fr · rubrique Boutique",
};
