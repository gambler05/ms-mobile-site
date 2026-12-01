#!/usr/bin/env node
/*  Fabrique directement les vidéos MP4 de la publicité MS-MOBILE.
    Usage :
      node render.cjs                 → toutes les versions
      node render.cjs paysage-1080p   → une seule version
      node render.cjs --apercu        → quelques images fixes PNG (contrôle rapide)
      node render.cjs --conseils      → le Reel « conseils » (9:16), avec ou sans --apercu
      node render.cjs --reel eau      → le Reel décrit par eau-textes.js (9:16), avec ou sans --apercu
    Besoin : Node, Playwright (Chromium) et ffmpeg. Sortie : dossier videos/      */
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path'), http = require('http');

const FPS = 30;
const ri = process.argv.indexOf('--reel');
const REEL = ri > 0 ? process.argv[ri + 1] : (process.argv.includes('--conseils') ? 'conseils' : null);
const CONSEILS = !!REEL;
const PAGE_FILE = CONSEILS ? `conseils.html?textes=${REEL}-textes.js&` : 'publicite.html?';
const VERSIONS = CONSEILS ? { [`${REEL}-reel`]: [1080, 1920] } : {
  'paysage-1080p':  [1920, 1080],
  'paysage-4k':     [3840, 2160],
  'vertical-9x16':  [1080, 1920],
  'ipad-paysage':   [2048, 1536],
  'ipad-portrait':  [1536, 2048],
};
const OUT = path.join(__dirname, 'videos');
let PAGE;
// Mini-serveur local : permet de lire l'image du canevas directement (plus rapide qu'une capture d'écran).
const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.png':'image/png' };
function serve(){ return new Promise(res => { const srv = http.createServer((q, r) => {
    const f = path.join(__dirname, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(__dirname) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  }).listen(0, '127.0.0.1', () => { PAGE = `http://127.0.0.1:${srv.address().port}/${PAGE_FILE}`; res(srv); }); }); }

async function open(browser, w, h){
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  page.on('pageerror', e => { console.error('Erreur dans la page :', e.message); process.exitCode = 1; });
  await page.goto(`${PAGE}w=${w}&h=${h}&capture=1`);
  await page.evaluate(() => window.MS_READY);
  return page;
}

async function renderVideo(browser, name){
  const [w, h] = VERSIONS[name];
  const page = await open(browser, w, h);
  const T = await page.evaluate(() => window.MS_DURATION);
  const n = Math.round(T * FPS);
  const file = path.join(OUT, `ms-mobile-${name}.mp4`);
  // H.264 compatible partout, lecture immédiate. Sans piste audio, sauf si la page déclare une voix off (MS_AUDIO).
  const audio = await page.evaluate(() => window.MS_AUDIO);
  const aIn = audio ? ['-i', path.join(__dirname, audio)] : [];
  const aOut = audio ? ['-map', '0:v', '-map', '1:a', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,apad', '-shortest', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000']
                     : ['-an'];
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', ...aIn,
    ...aOut, '-c:v', 'libx264', '-preset', 'fast', '-crf', w > 3000 ? '18' : '16', '-pix_fmt', 'yuv420p',
    '-profile:v', 'high', '-movflags', '+faststart', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', c => c ? rej(new Error('ffmpeg ' + c)) : res()));
  const t0 = Date.now();
  for (let i = 0; i < n; i++){
    await page.evaluate(t => window.MS_RENDER(t), i / FPS);
    const b64 = await page.evaluate(() => document.getElementById('c').toDataURL('image/jpeg', 0.97).slice(23));
    const buf = Buffer.from(b64, 'base64');
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`  ${name} : ${i}/${n} images`);
  }
  ff.stdin.end(); await done; await page.close();
  console.log(`✔ ${file}  (${T.toFixed(0)} s, ${w}×${h}, ${((Date.now()-t0)/1000).toFixed(0)} s de rendu)`);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const args = process.argv.slice(2).filter((a, i, all) => a !== '--conseils' && a !== '--reel' && all[i-1] !== '--reel');
  const srv = await serve();
  const browser = await chromium.launch();
  try {
    if (args.includes('--apercu')){
      const dir = path.join(OUT, 'apercu'); fs.mkdirSync(dir, { recursive: true });
      for (const name of (CONSEILS ? [`${REEL}-reel`] : ['paysage-1080p', 'vertical-9x16', 'ipad-paysage'])){
        const [w, h] = VERSIONS[name]; const page = await open(browser, w, h);
        const T = await page.evaluate(() => window.MS_DURATION);
        for (const t of (process.env.TIMES ? process.env.TIMES.split(',').map(Number) : [2.0, 4.6, 7.5, 12, 16.5, 21.5, 26.5, T-8.5, T-6, T-2, T-0.6])){
          await page.evaluate(x => window.MS_RENDER(x), t);
          await page.screenshot({ path: path.join(dir, `${name}_${t.toFixed(1).padStart(5,'0')}.jpg`), type: 'jpeg', quality: 85 });
        }
        await page.close();
      }
      console.log('Aperçus dans', dir); return;
    }
    const list = args.length ? args : Object.keys(VERSIONS);
    for (const name of list){ if (!VERSIONS[name]) throw new Error('Version inconnue : ' + name); }
    for (const name of list) await renderVideo(browser, name);
  } finally { await browser.close(); srv.close(); }
})().catch(e => { console.error(e); process.exit(1); });
