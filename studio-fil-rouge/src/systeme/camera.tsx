// Caméra virtuelle : on dessine un « monde » en coordonnées libres et la caméra
// choisit quelle partie montrer (position, zoom, rotation, tremblement, flou de bougé).
import React from 'react';
import { noise2D } from '@remotion/noise';
import { FPS, HAUTEUR, LARGEUR } from './theme';
import { E, cles } from './temps';

export type Cam = { x: number; y: number; zoom: number; rot?: number };
export type CleCam = [number, Partial<Cam> & { x: number; y: number; zoom: number }];

/** Caméra animée par clés : [[t, {x, y, zoom, rot}], ...]. */
export const camera = (t: number, k: CleCam[], courbe = E.douce): Cam => ({
  x: cles(t, k.map(([a, c]) => [a, c.x]), courbe),
  y: cles(t, k.map(([a, c]) => [a, c.y]), courbe),
  zoom: Math.exp(cles(t, k.map(([a, c]) => [a, Math.log(c.zoom)]), courbe)),
  rot: cles(t, k.map(([a, c]) => [a, c.rot ?? 0]), courbe),
});

/** Ajoute un tremblement organique (bruit de Perlin) d'amplitude `force` px écran. */
export const secouer = (c: Cam, t: number, force: number, vitesse = 6): Cam =>
  force <= 0 ? c : {
    ...c,
    x: c.x + (noise2D('cx', t * vitesse, 0) * force) / c.zoom,
    y: c.y + (noise2D('cy', 0, t * vitesse) * force) / c.zoom,
    rot: (c.rot ?? 0) + noise2D('cr', t * vitesse * 0.5, 3) * force * 0.03,
  };

/** Position écran d'un point du monde. */
export const versEcran = (c: Cam, x: number, y: number): [number, number] => [
  (x - c.x) * c.zoom + LARGEUR / 2,
  (y - c.y) * c.zoom + HAUTEUR / 2,
];

/** Le monde vu par la caméra. `precedente` (caméra 1 image plus tôt) active le flou de bougé. */
export const Monde: React.FC<{ cam: Cam; precedente?: Cam; children: React.ReactNode; id?: string }> = ({ cam, precedente, children, id = 'monde' }) => {
  const w = LARGEUR / cam.zoom;
  const h = HAUTEUR / cam.zoom;
  let flou: [number, number] | null = null;
  if (precedente) {
    const vx = Math.abs(cam.x - precedente.x) * cam.zoom;
    const vy = Math.abs(cam.y - precedente.y) * cam.zoom;
    const vz = Math.abs(Math.log(cam.zoom / precedente.zoom)) * 900;
    if (vx + vy + vz > 10) flou = [(vx * 0.45 + vz * 0.2) / cam.zoom, (vy * 0.45 + vz * 0.2) / cam.zoom];
  }
  return (
    <svg width={LARGEUR} height={HAUTEUR} viewBox={`${cam.x - w / 2} ${cam.y - h / 2} ${w} ${h}`} style={{ position: 'absolute', inset: 0 }}>
      {flou && (
        <defs>
          <filter id={`${id}-flou`} x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur stdDeviation={`${flou[0].toFixed(1)} ${flou[1].toFixed(1)}`} />
          </filter>
        </defs>
      )}
      <g transform={`rotate(${cam.rot ?? 0} ${cam.x} ${cam.y})`} filter={flou ? `url(#${id}-flou)` : undefined}>{children}</g>
    </svg>
  );
};

/** Couche de profondeur : p < 1 bouge moins vite que la caméra (lointain), p > 1 plus vite (premier plan). */
export const Couche: React.FC<{ cam: Cam; p: number; ref?: [number, number]; children: React.ReactNode }> = ({ cam, p, ref = [540, 960], children }) => (
  <g transform={`translate(${((cam.x - ref[0]) * (1 - p)).toFixed(2)} ${((cam.y - ref[1]) * (1 - p)).toFixed(2)})`}>{children}</g>
);

/** Caméra d'il y a une image, pour le flou de bougé. */
export const camPrecedente = (fn: (t: number) => Cam, t: number) => fn(t - 1 / FPS);
