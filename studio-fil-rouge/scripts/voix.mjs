#!/usr/bin/env node
// Génère la voix off d'un épisode avec l'API ElevenLabs, phrase par phrase (« beat »),
// puis assemble la piste et calcule le minutage de chaque mot pour caler
// l'animation et les sous-titres.
//
//   node scripts/voix.mjs s01e01                 → génère ce qui manque (cache)
//   node scripts/voix.mjs s01e01 --beat vague    → régénère une seule phrase
//   node scripts/voix.mjs s01e01 --tout          → régénère tout l'épisode
//   node scripts/voix.mjs s01e01 --estimer       → compte les caractères sans appeler l'API
//
// La clé est lue dans la variable d'environnement ELEVENLABS_API_KEY (fichier .env
// local, jamais versionné). Elle n'est jamais affichée ni écrite dans un fichier.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { RACINE, chargerEnv, trouverEpisode, executer, ecrireJSON, relancerSiProxy } from './lib.mjs';

relancerSiProxy();

const TAUX = 44100;
const args = process.argv.slice(2);
const cible = args.find((a) => !a.startsWith('--'));
const opt = (n) => args.includes(`--${n}`);
const beatCible = args.includes('--beat') ? args[args.indexOf('--beat') + 1] : null;

chargerEnv();
const { fichier, data: ep } = trouverEpisode(cible);
const cast = JSON.parse(fs.readFileSync(path.join(RACINE, 'config/voix.json'), 'utf8'));
const dossierAudio = path.join(RACINE, 'public/audio', ep.id);
const dossierCache = path.join(dossierAudio, 'phrases');
fs.mkdirSync(dossierCache, { recursive: true });

const texteParle = (t) => t.replace(/\*/g, '');
const totalCaracteres = ep.beats.reduce((n, b) => n + texteParle(b.texte).length, 0);

if (opt('estimer')) {
  console.log(`${ep.id} : ${ep.beats.length} phrases, ${totalCaracteres} caractères à synthétiser.`);
  console.log(`Modèle ${cast.modele} : environ ${totalCaracteres} crédits (1 crédit par caractère).`);
  process.exit(0);
}

function reglages(role) {
  const r = cast.roles[role];
  if (!r) throw new Error(`Rôle de voix inconnu : ${role} (voir config/voix.json)`);
  return r;
}

function empreinte(b, i) {
  const r = reglages(b.role || 'narrateur');
  const contexte = [ep.beats[i - 1]?.texte ?? '', ep.beats[i + 1]?.texte ?? ''].map(texteParle);
  return crypto.createHash('sha1')
    .update(JSON.stringify([texteParle(b.texte), r, cast.modele, contexte]))
    .digest('hex').slice(0, 10);
}

async function synthetiser(b, i) {
  const cle = process.env.ELEVENLABS_API_KEY;
  if (!cle) {
    throw new Error('ELEVENLABS_API_KEY manquante. Copie .env.example en .env et colle ta clé dedans.');
  }
  const r = reglages(b.role || 'narrateur');
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${r.id}/with-timestamps?output_format=${cast.format}`;
  const corps = {
    text: texteParle(b.texte),
    model_id: cast.modele,
    voice_settings: {
      stability: r.stabilite, similarity_boost: r.similarite, style: r.style,
      use_speaker_boost: true, speed: r.vitesse,
    },
    previous_text: i > 0 ? texteParle(ep.beats[i - 1].texte) : undefined,
    next_text: i < ep.beats.length - 1 ? texteParle(ep.beats[i + 1].texte) : undefined,
  };
  for (let essai = 1; essai <= 3; essai++) {
    const rep = await fetch(url, {
      method: 'POST',
      headers: { 'xi-api-key': cle, 'content-type': 'application/json' },
      body: JSON.stringify(corps),
    });
    if (rep.ok) {
      const json = await rep.json();
      return { audio: Buffer.from(json.audio_base64, 'base64'), alignement: json.alignment };
    }
    const detail = await rep.text();
    if (rep.status === 429 || rep.status >= 500) {
      await new Promise((ok) => setTimeout(ok, 2000 * essai));
      continue;
    }
    throw new Error(`ElevenLabs a refusé la phrase « ${b.id} » (HTTP ${rep.status}) : ${detail.slice(0, 400)}`);
  }
  throw new Error(`ElevenLabs indisponible pour la phrase « ${b.id} » après 3 essais.`);
}

// Décodage en PCM mono 16 bits pour un assemblage précis à l'échantillon près.
function decoderPCM(mp3) {
  const sortie = executer('ffmpeg', ['-v', 'error', '-i', mp3, '-ac', '1', '-ar', String(TAUX), '-f', 's16le', '-'], { binaire: true });
  return new Int16Array(sortie.buffer, sortie.byteOffset, sortie.length / 2);
}

// Découpe l'alignement caractère par caractère en mots.
function motsDepuisAlignement(al) {
  const mots = [];
  let courant = null;
  al.characters.forEach((c, k) => {
    if (/\s/.test(c)) { if (courant) mots.push(courant); courant = null; return; }
    if (!courant) courant = { t: '', debut: al.character_start_times_seconds[k], fin: 0 };
    courant.t += c;
    courant.fin = al.character_end_times_seconds[k];
  });
  if (courant) mots.push(courant);
  return mots;
}

// Rattache la ponctuation isolée (« ? », « ! », « : », « » ») au mot voisin.
function fusionnerPonctuation(mots) {
  const res = [];
  for (let k = 0; k < mots.length; k++) {
    const m = { ...mots[k] };
    if (/^[«“(]$/.test(m.t) && k + 1 < mots.length) {
      mots[k + 1] = { ...mots[k + 1], t: `${m.t}\u00a0${mots[k + 1].t}`, debut: m.debut };
      continue;
    }
    if (/^[?!:;»”)…]+$/.test(m.t) && res.length) {
      res[res.length - 1].t += `\u00a0${m.t}`;
      continue;
    }
    res.push(m);
  }
  return res;
}

// Mots qui ne doivent pas finir un sous-titre : forts (déterminants, nombres…) et faibles (prépositions…).
const LIES_FORTS = new Set(['le', 'la', 'les', 'un', 'une', 'de', 'du', 'des', 'au', 'aux', 'son', 'sa', 'ses', 'ce', 'cette', 'ces', "d'un", "d'une", 'mon', 'ma', 'mes', 'ton', 'ta', 'tes', 'leur', 'leurs', 'il', 'elle', 'ils', 'elles', 'se', 'ne', "qu'il", "qu'elle", 'est', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'vingt', 'cent', 'mille']);
const LIES_FAIBLES = new Set(['à', 'a', 'et', 'en', 'vers', 'sur', 'dans', 'par', 'pour', 'avec', 'plus', 'puis', 'mais', 'que', 'sans', 'sous', 'chez', 'où', 'qui']);
const FIN_PHRASE = /[.?!:»…]$/;

// Découpe une phrase en sous-titres courts (≤ 3 mots, ≤ 20 caractères, ~1 s chacun)
// par programmation dynamique : on choisit les coupures qui coûtent le moins
// (bloc trop long, mot outil en fin de bloc, mot isolé, virgule au milieu, durée).
function decouperSousTitres(mots) {
  const resultat = [];
  // 1. Phrases (coupures obligatoires après . ? ! : »)
  const phrases = [];
  let p = [];
  mots.forEach((m) => { p.push(m); if (FIN_PHRASE.test(m.t)) { phrases.push(p); p = []; } });
  if (p.length) phrases.push(p);
  // 2. Coût d'un bloc mots[j..i[
  const nu = (t) => t.replace(/[^\p{L}\p{N}'’-]/gu, '').toLowerCase();
  for (const ph of phrases) {
    const n = ph.length;
    const cout = (j, i) => {
      const bloc = ph.slice(j, i);
      const texte = bloc.map((m) => m.t).join(' ');
      let c = 6;
      if (bloc.length > 4 || (bloc.length === 4 && texte.length > 20)) c += 1000;
      if (bloc.length === 4) c += 12;
      if (texte.length > 20 && bloc.length > 1) c += 1000;
      const dernier = nu(bloc[bloc.length - 1].t);
      if (i < n && LIES_FORTS.has(dernier)) c += 70;
      if (i < n && LIES_FAIBLES.has(dernier)) c += 22;
      if (bloc.length === 1 && nu(bloc[0].t).length < 7) c += bloc[0].emph ? 12 : 30;
      bloc.slice(0, -1).forEach((m) => { if (/,$/.test(m.t)) c += 35; });
      const duree = bloc[bloc.length - 1].fin - bloc[0].debut;
      c += Math.pow(Math.max(0, duree - 1.1), 2) * 25 + Math.pow(Math.max(0, 0.45 - duree), 2) * 20;
      return c;
    };
    const meilleur = new Array(n + 1).fill(Infinity);
    const choix = new Array(n + 1).fill(0);
    meilleur[0] = 0;
    for (let i = 1; i <= n; i++) {
      for (let j = Math.max(0, i - 5); j < i; j++) {
        const v = meilleur[j] + cout(j, i);
        if (v < meilleur[i]) { meilleur[i] = v; choix[i] = j; }
      }
    }
    const blocs = [];
    for (let i = n; i > 0; i = choix[i]) blocs.unshift(ph.slice(choix[i], i));
    resultat.push(...blocs);
  }
  return resultat;
}

// Retire la ponctuation finale faible, sauf pour les sigles (« S.O.S. »).
const nettoyerAffichage = (t) => (/^(\p{Lu}\.){2,}$/u.test(t) ? t : t.replace(/[.,;]+$/u, ''));

async function main() {
  const pistes = [];
  let appels = 0;
  let caracteresFactures = 0;
  for (let i = 0; i < ep.beats.length; i++) {
    const b = ep.beats[i];
    const h = empreinte(b, i);
    const mp3 = path.join(dossierCache, `${String(i + 1).padStart(2, '0')}-${b.id}.mp3`);
    const meta = mp3.replace(/\.mp3$/, '.json');
    const doitGenerer = opt('tout') || beatCible === b.id || !fs.existsSync(meta)
      || JSON.parse(fs.readFileSync(meta, 'utf8')).empreinte !== h;
    if (doitGenerer) {
      process.stdout.write(`→ ${b.id} … `);
      const { audio, alignement } = await synthetiser(b, i);
      fs.writeFileSync(mp3, audio);
      ecrireJSON(meta, { empreinte: h, texte: texteParle(b.texte), alignement });
      appels++;
      caracteresFactures += texteParle(b.texte).length;
      console.log('ok');
    }
    const { alignement } = JSON.parse(fs.readFileSync(meta, 'utf8'));
    pistes.push({ b, mp3, alignement });
  }

  // Assemblage : chaque phrase est rognée juste après son dernier mot, puis suivie de sa pause.
  const morceaux = [];
  const beats = {};
  const tousMots = [];
  let curseur = 0; // en échantillons
  const AMORCE = Math.round(0.25 * TAUX);
  morceaux.push(new Int16Array(AMORCE));
  curseur += AMORCE;
  for (const { b, mp3, alignement } of pistes) {
    const pcm = decoderPCM(mp3);
    const motsBruts = motsDepuisAlignement(alignement);
    const premier = motsBruts[0]?.debut ?? 0;
    const dernier = motsBruts[motsBruts.length - 1]?.fin ?? pcm.length / TAUX;
    const debutCoupe = Math.max(0, Math.round((premier - 0.06) * TAUX));
    const finCoupe = Math.min(pcm.length, Math.round((dernier + 0.22) * TAUX));
    const extrait = pcm.slice(debutCoupe, finCoupe);
    const fondu = Math.min(Math.round(0.04 * TAUX), extrait.length);
    for (let s = 0; s < fondu; s++) extrait[extrait.length - 1 - s] = Math.round(extrait[extrait.length - 1 - s] * (s / fondu));
    const decalage = curseur / TAUX - debutCoupe / TAUX;
    morceaux.push(extrait);

    // Mots affichés : même découpage que le texte source, pour retrouver les mots en *gras*.
    const motsSource = b.texte.split(/\s+/).filter(Boolean);
    const motsAudio = fusionnerPonctuation(motsBruts);
    const sourceFusion = fusionnerPonctuation(motsSource.map((t) => ({ t, debut: 0, fin: 0 })));
    motsAudio.forEach((m, k) => {
      const src = sourceFusion[k]?.t ?? m.t;
      tousMots.push({
        t: m.t, emph: /\*/.test(src), beat: b.id,
        debut: +(m.debut + decalage).toFixed(3), fin: +(m.fin + decalage).toFixed(3),
      });
    });
    beats[b.id] = {
      debut: +(curseur / TAUX).toFixed(3),
      fin: +((curseur + extrait.length) / TAUX).toFixed(3),
    };
    curseur += extrait.length;
    const pause = Math.round((b.pause ?? 0.3) * TAUX);
    morceaux.push(new Int16Array(pause));
    curseur += pause;
  }

  const total = new Int16Array(curseur);
  let pos = 0;
  for (const m of morceaux) { total.set(m, pos); pos += m.length; }
  const wav = path.join(dossierAudio, 'narration.wav');
  const brut = path.join(dossierAudio, 'narration.raw');
  fs.writeFileSync(brut, Buffer.from(total.buffer));
  executer('ffmpeg', ['-v', 'error', '-y', '-f', 's16le', '-ar', String(TAUX), '-ac', '1', '-i', brut, wav]);
  fs.rmSync(brut);

  // Sous-titres par phrase, puis prolongés jusqu'au bloc suivant (pas de trou à l'écran).
  const sousTitres = [];
  for (const b of ep.beats) {
    const mots = tousMots.filter((m) => m.beat === b.id);
    for (const bloc of decouperSousTitres(mots)) {
      sousTitres.push({
        beat: b.id,
        debut: bloc[0].debut,
        fin: bloc[bloc.length - 1].fin,
        mots: bloc.map((m) => ({ t: nettoyerAffichage(m.t), emph: m.emph, debut: m.debut })),
      });
    }
  }
  sousTitres.forEach((s, k) => {
    const suivant = sousTitres[k + 1];
    s.fin = +(suivant ? Math.min(suivant.debut, s.fin + 0.6) : s.fin + 0.6).toFixed(3);
  });

  const duree = +(curseur / TAUX).toFixed(3);
  ecrireJSON(path.join(RACINE, 'src/episodes', `${ep.id}.minutage.json`), {
    id: ep.id, duree, audio: `audio/${ep.id}/narration.wav`, beats, mots: tousMots, sousTitres,
  });
  console.log(`\n${ep.id} : voix assemblée (${duree.toFixed(1)} s), ${tousMots.length} mots, ${sousTitres.length} sous-titres.`);
  console.log(`Appels API : ${appels} — caractères facturés cette fois : ${caracteresFactures} (épisode complet : ${totalCaracteres}).`);
  console.log(`Fichier épisode : ${path.relative(RACINE, fichier)}`);
}

main().catch((e) => { console.error(`\nErreur : ${e.message}`); process.exit(1); });
