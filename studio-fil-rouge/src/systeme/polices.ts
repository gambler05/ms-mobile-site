// Polices libres (licence SIL OFL), embarquées localement via @fontsource :
// aucun appel réseau au rendu, même hors ligne.
import '@fontsource/rubik/500.css';
import '@fontsource/rubik/700.css';
import '@fontsource/rubik/800.css';
import '@fontsource/rubik/900.css';
import '@fontsource/bricolage-grotesque/600.css';
import '@fontsource/bricolage-grotesque/800.css';
import { continueRender, delayRender } from 'remotion';

if (typeof document !== 'undefined') {
  const attente = delayRender('Chargement des polices');
  Promise.all([
    document.fonts.load("500 40px 'Rubik'"),
    document.fonts.load("700 40px 'Rubik'"),
    document.fonts.load("800 40px 'Rubik'"),
    document.fonts.load("900 40px 'Rubik'"),
    document.fonts.load("600 40px 'Bricolage Grotesque'"),
    document.fonts.load("800 40px 'Bricolage Grotesque'"),
  ])
    .then(() => continueRender(attente))
    .catch(() => continueRender(attente));
}
