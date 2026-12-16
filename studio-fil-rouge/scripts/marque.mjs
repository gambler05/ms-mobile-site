#!/usr/bin/env node
// Rend les visuels fixes : identité de la chaîne (dossier marque/) et couvertures d'épisodes.
//   node scripts/marque.mjs
import fs from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import { RACINE, chargerEnv } from './lib.mjs';
import { navigateur } from './navigateur.mjs';

chargerEnv();
const VISUELS = [
  { id: 'Marque-Avatar', sortie: 'marque/avatar.png' },
  { id: 'Marque-Logo', sortie: 'marque/logo.png' },
  { id: 'Marque-Banniere-YouTube', sortie: 'marque/banniere-youtube.png' },
  { id: 'Marque-Couverture-Facebook', sortie: 'marque/couverture-facebook.png' },
  { id: 'S01E01-couverture', sortie: 'exports/couvertures/s01e01-partie-1.jpg', props: { partie: 1 } },
  { id: 'S01E01-couverture', sortie: 'exports/couvertures/s01e01-partie-2.jpg', props: { partie: 2 } },
];

const serveUrl = await bundle({ entryPoint: path.join(RACINE, 'src/index.ts'), publicDir: path.join(RACINE, 'public') });
const browserExecutable = navigateur();
for (const v of VISUELS) {
  const inputProps = v.props ?? {};
  const composition = await selectComposition({ serveUrl, id: v.id, inputProps, browserExecutable });
  const output = path.join(RACINE, v.sortie);
  fs.mkdirSync(path.dirname(output), { recursive: true });
  const jpeg = v.sortie.endsWith('.jpg');
  await renderStill({
    serveUrl, composition, inputProps, output, browserExecutable,
    imageFormat: jpeg ? 'jpeg' : 'png', ...(jpeg ? { jpegQuality: 90 } : {}),
  });
  console.log(`✔ ${v.sortie} (${composition.width} × ${composition.height})`);
}
