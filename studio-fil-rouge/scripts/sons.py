#!/usr/bin/env python3
"""Bibliothèque de sons et de musiques du studio, entièrement synthétisée par code.

Aucun échantillon externe : chaque son est calculé (bruit filtré, oscillateurs,
réverbération par convolution). Le résultat appartient au studio, sans licence à
gérer. Le tirage aléatoire est figé : relancer le script redonne les mêmes fichiers.

    python3 scripts/sons.py            → écrit public/sons/*.mp3
    python3 scripts/sons.py --liste    → affiche les sons disponibles

Dépendances : numpy, scipy (pip3 install numpy scipy). ffmpeg : celui du système,
sinon celui livré avec Remotion (npx remotion ffmpeg).
"""
import os
import shutil
import subprocess
import sys
import tempfile
import wave

import numpy as np
from scipy import signal

SR = 44100
RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SORTIE = os.path.join(RACINE, "public", "sons")
FFMPEG = ["ffmpeg"] if shutil.which("ffmpeg") else ["npx", "--no-install", "remotion", "ffmpeg"]
rng = np.random.default_rng(1207)


# ---------------------------------------------------------------- outils DSP
def t_(d):
    return np.arange(int(d * SR)) / SR


def bruit(d, couleur="blanc"):
    n = int(d * SR)
    b = rng.standard_normal(n)
    if couleur == "rose":
        b = signal.lfilter([0.049922035, -0.095993537, 0.050612699, -0.004408786],
                           [1, -2.494956002, 2.017265875, -0.522189400], b)
    elif couleur == "brun":
        b = np.cumsum(b)
        b = signal.lfilter([1, -1], [1, -0.995], b)
    return b / (np.max(np.abs(b)) + 1e-9)


def passe_bas(x, fc, ordre=2):
    sos = signal.butter(ordre, min(fc, SR * 0.45), "low", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def passe_haut(x, fc, ordre=2):
    sos = signal.butter(ordre, fc, "high", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def passe_bande(x, f1, f2, ordre=2):
    sos = signal.butter(ordre, [f1, min(f2, SR * 0.45)], "band", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def balayage_filtre(x, f_debut, f_fin, q=1.5, blocs=256, mode="bande"):
    """Filtre dont la fréquence glisse dans le temps (whoosh, vent)."""
    y = np.zeros_like(x)
    n = len(x)
    pas = max(1, n // blocs)
    freqs = np.geomspace(f_debut, f_fin, blocs + 1) if np.isscalar(f_fin) else f_fin
    zi = None
    for k in range(0, n, pas):
        f = float(freqs[min(len(freqs) - 1, k // pas)])
        lo, hi = max(20, f / q), min(SR * 0.45, f * q)
        sos = signal.butter(2, [lo, hi], "band", fs=SR, output="sos") if mode == "bande" else \
            signal.butter(2, min(f, SR * 0.45), "low", fs=SR, output="sos")
        if zi is None or zi.shape[0] != sos.shape[0]:
            zi = np.zeros((sos.shape[0], 2))
        y[k:k + pas], zi = signal.sosfilt(sos, x[k:k + pas], zi=zi)
    return y


def env_adsr(n, a, d=0.0, s=1.0, r=0.0, courbe=2.0):
    a, d, r = int(a * SR), int(d * SR), int(r * SR)
    e = np.ones(n) * s
    if a:
        e[:a] = np.linspace(0, 1, a) ** courbe
    if d:
        e[a:a + d] = np.linspace(1, s, min(d, max(0, n - a)))[: max(0, min(d, n - a))]
    if r:
        e[-r:] *= np.linspace(1, 0, r) ** courbe
    return e


def env_exp(n, tau):
    return np.exp(-np.arange(n) / (tau * SR))


def reverb(x, duree=2.2, humide=0.35, sombre=6000, pre=0.012, stereo=True):
    """Réverbération par convolution avec une réponse impulsionnelle synthétique."""
    n = int(duree * SR)
    canaux = []
    for c in range(2 if stereo else 1):
        ri = rng.standard_normal(n) * np.exp(-np.arange(n) / (duree * SR / 6.9))
        ri = passe_bas(ri, sombre)
        ri[: int(pre * SR)] = 0
        ri /= np.sqrt(np.sum(ri ** 2)) + 1e-9
        conv = signal.fftconvolve(x, ri)
        canaux.append(np.pad(conv, (0, max(0, len(x) + n - len(conv))))[: len(x) + n])
    sec = np.pad(x, (0, n))
    if stereo:
        return np.stack([sec * (1 - humide) + canaux[0] * humide * 3,
                         sec * (1 - humide) + canaux[1] * humide * 3], axis=1)
    return sec * (1 - humide) + canaux[0] * humide * 3


def stereo(x, pan=0.0, largeur=0.0):
    """pan -1 (gauche) … +1 (droite) ; largeur ajoute un léger décalage décorrélé."""
    if x.ndim == 2:
        return x
    g = np.sqrt((1 - pan) / 2)
    d = np.sqrt((1 + pan) / 2)
    if largeur:
        retard = int(largeur * 0.012 * SR)
        xd = np.concatenate([np.zeros(retard), x])[: len(x)]
        return np.stack([x * g, xd * d], axis=1)
    return np.stack([x * g, x * d], axis=1)


def pan_mouvant(x, de=-0.8, a=0.8):
    p = np.linspace(de, a, len(x))
    return np.stack([x * np.sqrt((1 - p) / 2), x * np.sqrt((1 + p) / 2)], axis=1)


def normaliser(x, crete_db=-3.0):
    m = np.max(np.abs(x)) + 1e-9
    return x / m * (10 ** (crete_db / 20))


def fondu(x, entree=0.005, sortie=0.02):
    x = x.copy()
    a, b = int(entree * SR), int(sortie * SR)
    if a:
        x[:a] *= np.linspace(0, 1, a)[:, None] if x.ndim == 2 else np.linspace(0, 1, a)
    if b:
        x[-b:] *= np.linspace(1, 0, b)[:, None] if x.ndim == 2 else np.linspace(1, 0, b)
    return x


def osc(freq, d, forme="sin", phase=0.0):
    t = t_(d)
    f = np.broadcast_to(np.asarray(freq, dtype=float), t.shape) if not np.isscalar(freq) else np.full(t.shape, freq)
    ph = 2 * np.pi * np.cumsum(f) / SR + phase
    if forme == "sin":
        return np.sin(ph)
    if forme == "scie":
        return 2 * ((ph / (2 * np.pi)) % 1) - 1
    if forme == "tri":
        return 2 * np.abs(2 * ((ph / (2 * np.pi)) % 1) - 1) - 1
    if forme == "carre":
        return np.sign(np.sin(ph))
    raise ValueError(forme)


def mix(*pistes):
    n = max(len(p) for p in pistes)
    st = any(p.ndim == 2 for p in pistes)
    out = np.zeros((n, 2)) if st else np.zeros(n)
    for p in pistes:
        if st and p.ndim == 1:
            p = stereo(p)
        out[: len(p)] += p
    return out


def placer(base, son, debut):
    i = int(debut * SR)
    if son.ndim == 1 and base.ndim == 2:
        son = stereo(son)
    fin = min(len(base), i + len(son))
    if fin > i:
        base[i:fin] += son[: fin - i]
    return base


# ---------------------------------------------------------------- les sons
def whoosh(d=0.7, haut=True):
    n = int(d * SR)
    b = bruit(d, "rose")
    f = np.geomspace(300, 5000, 257) if haut else np.geomspace(2500, 250, 257)
    f = np.concatenate([np.geomspace(250, 3500, 140), np.geomspace(3500, 600, 117)])
    y = balayage_filtre(b, 0, f, q=1.8)
    e = np.sin(np.linspace(0, np.pi, n)) ** 2.2
    return fondu(normaliser(pan_mouvant(y * e, -0.7, 0.7)))


def whoosh_long():
    d = 1.4
    n = int(d * SR)
    b = bruit(d, "rose")
    f = np.concatenate([np.geomspace(120, 2500, 200), np.geomspace(2500, 300, 57)])
    y = balayage_filtre(b, 0, f, q=1.6)
    e = (np.linspace(0, 1, n) ** 2.5) * np.concatenate([np.ones(int(n * 0.82)), np.linspace(1, 0, n - int(n * 0.82))])
    return fondu(normaliser(pan_mouvant(y * e, 0.6, -0.6)))


def impact(lourd=False):
    d = 2.8 if lourd else 1.6
    n = int(d * SR)
    t = t_(d)
    f0 = 58 if lourd else 75
    corps = osc(f0 * (1 + 2.2 * np.exp(-t / 0.035)), d) * env_exp(n, 0.32 if lourd else 0.2)
    claque = passe_bande(bruit(d), 900, 7000) * env_exp(n, 0.018)
    souffle = passe_bas(bruit(d, "brun"), 400) * env_exp(n, 0.25 if lourd else 0.12)
    sons = corps * 1.0 + claque * 0.55 + souffle * 0.7
    if lourd:
        metal = sum(osc(f, d) * env_exp(n, 0.9) * g for f, g in [(212, .25), (331, .18), (517, .12), (893, .07)])
        sons += metal * 0.6
    return fondu(normaliser(reverb(np.tanh(sons * 1.6), duree=2.6 if lourd else 1.4, humide=0.28)), 0.001, 0.3)


def tonnerre():
    d = 5.0
    n = int(d * SR)
    craquement = passe_haut(bruit(d), 1200) * env_exp(n, 0.06)
    grond = passe_bas(bruit(d, "brun"), 180)
    modulation = passe_bas(np.abs(bruit(d)), 6) * 6
    grond *= np.clip(modulation, 0, 1.5) * env_adsr(n, 0.08, 0, 1, 3.5, 1.5)
    roule = passe_bande(bruit(d, "rose"), 60, 500) * env_adsr(n, 0.05, 0, 1, 4.0, 1.3) * 0.6
    return fondu(normaliser(reverb(craquement * 0.7 + grond * 1.2 + roule, duree=3.0, humide=0.3, sombre=2500)), 0.001, 0.8)


def pluie(d=90):
    n = int(d * SR)
    fond = passe_bande(bruit(d, "blanc"), 800, 9000) * 0.25
    fond = np.stack([fond, np.roll(fond, 9173)], axis=1)
    gouttes = np.zeros((n, 2))
    goutte = passe_haut(bruit(0.02), 2500) * env_exp(int(0.02 * SR), 0.003)
    for pos in rng.integers(0, n - 2000, int(d * 160)):
        c = rng.integers(0, 2)
        gouttes[pos:pos + len(goutte), c] += goutte * rng.uniform(0.05, 0.4)
    return fondu(normaliser(fond + gouttes, -6), 2, 2)


def vent(d=90):
    n = int(d * SR)
    b = bruit(d, "rose")
    lent = passe_bas(rng.standard_normal(n), 0.15)
    lent = (lent - lent.min()) / (np.ptp(lent) + 1e-9)
    f = 250 + lent[:: max(1, n // 2048)] * 900
    gauche = balayage_filtre(b, 0, f, q=1.3, blocs=len(f) - 1)
    droite = np.roll(gauche, 20011)
    amp = 0.4 + 0.6 * lent
    return fondu(normaliser(np.stack([gauche * amp, droite * amp], axis=1), -6), 2, 2)


def mer(d=90, tempete=False):
    n = int(d * SR)
    periode = 3.2 if tempete else 6.5
    houle = 0.5 + 0.5 * np.sin(2 * np.pi * t_(d) / periode + rng.uniform(0, 6)) ** 3
    houle = np.clip(houle, 0, 1) ** (1.2 if tempete else 2.0)
    base = bruit(d, "rose")
    fc = 400 + houle * (2200 if tempete else 1300)
    y = balayage_filtre(base, 0, fc[:: max(1, n // 2048)], blocs=len(fc[:: max(1, n // 2048)]) - 1, mode="bas")
    y *= 0.25 + houle
    if tempete:
        y += passe_bas(bruit(d, "brun"), 120) * 0.8
    st = np.stack([y, np.roll(y, int(SR * 0.9))], axis=1)
    return fondu(normaliser(st, -6), 2, 2)


def clic():
    d = 0.12
    n = int(d * SR)
    x = passe_bande(bruit(d), 1500, 9000) * env_exp(n, 0.004) + osc(2100, d) * env_exp(n, 0.006) * 0.5
    x2 = np.zeros(n)
    x2[int(0.035 * SR):] = x[: n - int(0.035 * SR)] * 0.6
    return fondu(normaliser(stereo(x + x2, 0.1), -4), 0, 0.01)


def morse(long=False):
    d = 0.34 if long else 0.11
    n = int(d * SR)
    x = (osc(740, d) * 0.8 + osc(1480, d) * 0.12) * env_adsr(n, 0.006, 0, 1, 0.012, 1)
    return fondu(normaliser(reverb(x, 0.9, 0.18), -5), 0, 0.2)


def pop(aigu=1.0):
    d = 0.22
    n = int(d * SR)
    f = (520 + 650 * (1 - np.exp(-t_(d) / 0.02))) * aigu
    x = osc(f, d) * env_exp(n, 0.045) + osc(f * 2, d) * env_exp(n, 0.02) * 0.25
    return fondu(normaliser(reverb(x, 0.6, 0.15), -5), 0.001, 0.05)


def tick():
    d = 0.05
    n = int(d * SR)
    x = passe_bande(bruit(d), 3000, 12000) * env_exp(n, 0.0025) + osc(3200, d) * env_exp(n, 0.003) * 0.4
    return normaliser(stereo(x), -8)


def glitch():
    d = 0.6
    n = int(d * SR)
    x = bruit(d) * (rng.random(n // 400 + 1).repeat(400)[:n] > 0.45)
    x = np.round(x * 6) / 6
    x = passe_bande(x, 600, 6000) * env_adsr(n, 0.005, 0, 1, 0.15, 1)
    bz = osc(120, d, "carre") * 0.2 * (rng.random(n // 900 + 1).repeat(900)[:n] > 0.5)
    return fondu(normaliser(stereo(x + bz, 0, 0.6), -5))


def statique():
    d = 2.2
    n = int(d * SR)
    x = passe_bande(bruit(d), 900, 4500) * (0.5 + 0.5 * passe_bas(np.abs(rng.standard_normal(n)), 18) * 4)
    crepit = np.zeros(n)
    for p in rng.integers(0, n - 300, 140):
        crepit[p:p + 120] += rng.uniform(-1, 1) * env_exp(120, 0.0006)
    voix_fantome = osc(300 + 80 * np.sin(2 * np.pi * 3.1 * t_(d)), d, "scie") * 0.06
    y = (x + crepit * 0.8 + passe_bande(voix_fantome, 300, 2500)) * env_adsr(n, 0.02, 0, 1, 0.3, 1)
    y[int(1.5 * SR):] *= np.linspace(1, 0, n - int(1.5 * SR)) ** 3
    return fondu(normaliser(stereo(y, -0.1, 0.5), -6))


def extinction():
    """Mise hors tension : un ton qui s'effondre (panne d'appareil)."""
    d = 1.0
    n = int(d * SR)
    f = 880 * np.exp(-t_(d) * 3.2) + 40
    x = (osc(f, d, "scie") * 0.5 + osc(f * 0.5, d) * 0.5)
    x = passe_bas(x, 2500) * env_adsr(n, 0.005, 0, 1, 0.6, 1.5)
    return fondu(normaliser(reverb(x, 1.0, 0.2), -6))


def moteur_tousse():
    d = 2.6
    n = int(d * SR)
    y = np.zeros(n)
    tps = 0.0
    intervalle = 0.075
    while tps < 1.9:
        coup = osc(48, 0.12) * env_exp(int(0.12 * SR), 0.03) + passe_bas(bruit(0.12, "brun"), 300) * env_exp(int(0.12 * SR), 0.02)
        if rng.random() > 0.15 or tps < 0.5:
            y = placer(y, coup * (1.0 if tps < 1.2 else rng.uniform(0.3, 1.0)), tps)
        tps += intervalle * rng.uniform(0.9, 1.3)
        intervalle *= 1.045
    y = np.tanh(y * 2.2)
    souffle = passe_bas(bruit(d, "rose"), 900) * env_adsr(n, 1.6, 0, 1, 0.9, 1) * 0.25
    return fondu(normaliser(reverb(y + souffle, 1.0, 0.15), -4))


def montee(d=3.0):
    n = int(d * SR)
    b = balayage_filtre(bruit(d, "rose"), 0, np.geomspace(200, 6000, 257), q=1.4)
    tons = sum(osc(f * np.geomspace(1, 2, n), d, "scie") * g for f, g in [(110, .3), (110 * 1.498, .2), (220, .15)])
    tons = passe_bas(tons, 3000)
    e = np.linspace(0, 1, n) ** 3
    return fondu(normaliser(reverb((b * 0.6 + tons * 0.5) * e, 1.5, 0.25), -4), 0.05, 0.02)


def revelation():
    """Accord grave et dissonant pour un rebondissement (style « braam »)."""
    d = 4.5
    n = int(d * SR)
    accord = [36.71, 73.42, 87.31, 110.0, 103.83]  # Ré, Ré, Fa, La, Sol# : sombre et tendu
    x = sum(osc(f * (1 + rng.uniform(-0.004, 0.004)), d, "scie") for f in accord for _ in range(2))
    x = balayage_filtre(x, 0, np.concatenate([np.geomspace(200, 1800, 60), np.geomspace(1800, 300, 197)]), mode="bas")
    x = np.tanh(x * 0.6) * env_adsr(n, 0.02, 0, 1, 3.4, 1.6)
    sub = osc(36.71, d) * env_exp(n, 1.2)
    return fondu(normaliser(reverb(x * 0.7 + sub, 3.2, 0.35, 3500), -3), 0.002, 0.6)


def allumage():
    """Une lampe puissante qui s'allume : bourdonnement + scintillement."""
    d = 2.4
    n = int(d * SR)
    bour = (osc(50, d, "scie") * 0.4 + osc(100, d) * 0.4 + osc(150, d) * 0.2)
    bour = passe_bas(bour, 700) * env_adsr(n, 0.25, 0, 1, 1.2, 1.4)
    cloche = sum(osc(f, d) * env_exp(n, 0.9) * g for f, g in [(1318.5, .3), (1975.5, .2), (2637, .12), (3951, .06)])
    cloche[: int(0.18 * SR)] = 0
    clac = passe_bande(bruit(d), 2000, 8000) * env_exp(n, 0.01)
    return fondu(normaliser(reverb(bour + cloche * 0.6 + clac * 0.5, 2.5, 0.35), -4), 0.002, 0.5)


def vague_choc():
    d = 3.2
    n = int(d * SR)
    b = bruit(d, "rose")
    y = balayage_filtre(b, 0, np.concatenate([np.geomspace(300, 6000, 50), np.geomspace(6000, 350, 207)]), mode="bas")
    e = env_adsr(n, 0.35, 0, 1, 2.6, 1.2)
    grave = passe_bas(bruit(d, "brun"), 140) * env_adsr(n, 0.3, 0, 1, 2.4, 1.5)
    return fondu(normaliser(reverb(y * e + grave * 1.2, 1.8, 0.25), -3), 0.05, 0.4)


def coeur():
    d = 1.0
    n = int(d * SR)
    def battement(f):
        m = int(0.18 * SR)
        return osc(f * (1 + np.exp(-t_(0.18) / 0.02)), 0.18) * env_exp(m, 0.045)
    y = np.zeros(n)
    y = placer(y, battement(52), 0.0)
    y = placer(y, battement(46) * 0.7, 0.22)
    return fondu(normaliser(passe_bas(y, 400), -4))


def tampon():
    return impact(lourd=True)


# ---------------------------------------------------------------- musiques
def note(f, d, nappe=False):
    n = int(d * SR)
    if nappe:
        x = sum(osc(f * (1 + det), d, "scie") for det in (-0.006, 0, 0.0055)) / 3
        x = passe_bas(x, 1400)
        return x * env_adsr(n, d * 0.35, 0, 1, d * 0.45, 1.3)
    x = osc(f, d, "tri") * 0.7 + osc(f * 2, d) * 0.2 + osc(f * 3.01, d) * 0.08
    return x * env_exp(n, 0.35) * env_adsr(n, 0.004, 0, 1, 0.05)


def hz(nom):
    notes = {"C": -9, "C#": -8, "D": -7, "D#": -6, "E": -5, "F": -4, "F#": -3, "G": -2, "G#": -1, "A": 0, "A#": 1, "B": 2}
    octave = int(nom[-1])
    return 440.0 * 2 ** ((notes[nom[:-1]] + 12 * (octave - 4)) / 12)


def musique_calme(d=90):
    """Nappe douce et arpèges lents (Ré majeur 7) pour les scènes paisibles."""
    out = np.zeros((int(d * SR), 2))
    accords = [["D3", "F#3", "A3", "C#4"], ["B2", "D3", "F#3", "A3"], ["G2", "B2", "D3", "F#3"], ["A2", "C#3", "E3", "G3"]]
    mesure = 4.0
    tps, k = 0.0, 0
    while tps < d:
        acc = accords[k % 4]
        for i, nm in enumerate(acc):
            out = placer(out, stereo(note(hz(nm), mesure + 1.0, nappe=True) * 0.18, (i - 1.5) / 3), tps)
        for j, nm in enumerate(acc + [acc[1]]):
            f = hz(nm) * 2
            out = placer(out, stereo(note(f, 1.4) * 0.16, (j - 2) / 4), tps + j * 0.8)
        tps += mesure
        k += 1
    return fondu(normaliser(reverb_stereo(out, 2.8, 0.4), -6), 1.5, 3)


def reverb_stereo(x, duree, humide, sombre=5000):
    g = reverb(x[:, 0], duree, humide, sombre, stereo=False)
    dr = reverb(x[:, 1], duree, humide, sombre, stereo=False)
    return np.stack([g, dr], axis=1)


def musique_tension(d=90):
    """Bourdon grave, pulsation sourde et harmoniques inquiétantes."""
    n = int(d * SR)
    t = t_(d)
    drone = (osc(hz("D1"), d, "scie") * 0.5 + osc(hz("D2") * 1.003, d, "scie") * 0.35 + osc(hz("D#2"), d) * 0.12)
    lfo = 0.5 + 0.5 * np.sin(2 * np.pi * t / 7.0)
    drone = balayage_filtre(drone, 0, 180 + 500 * lfo[:: n // 1024], blocs=len(lfo[:: n // 1024]) - 1, mode="bas")
    pulse = np.zeros(n)
    battement = osc(hz("D1") * 1.0, 0.5) * env_exp(int(0.5 * SR), 0.12)
    periode = 60 / 76
    for k in range(int(d / periode)):
        pulse = placer(pulse, battement * (0.9 if k % 4 == 0 else 0.55), k * periode)
    aigu = (osc(hz("A5"), d) * 0.5 + osc(hz("A#5"), d) * 0.5) * (0.5 + 0.5 * np.sin(2 * np.pi * t / 11)) * 0.05
    x = stereo(drone * 0.8, 0, 0.8) + stereo(pulse * 0.9) + stereo(aigu, 0, 1.0)
    return fondu(normaliser(reverb_stereo(x, 3.0, 0.3, 3000), -6), 2, 3)


def signature():
    """Signature sonore « Fil Rouge » : quatre notes de cloche (Ré-La-Fa-Mi) sur une nappe."""
    d = 4.0
    out = np.zeros((int(d * SR), 2))
    for i, (nm, tps) in enumerate([("D5", 0.0), ("A5", 0.28), ("F5", 0.56), ("E5", 0.95)]):
        f = hz(nm)
        n = int(3 * SR)
        cloche = (osc(f, 3) + osc(f * 2.76, 3) * 0.3 * env_exp(n, 0.4) + osc(f * 5.4, 3) * 0.1 * env_exp(n, 0.15)) * env_exp(n, 0.9)
        out = placer(out, stereo(cloche * 0.4, -0.3 + i * 0.2), tps)
    for nm in ["D3", "A3", "F4"]:
        out = placer(out, stereo(note(hz(nm), 3.6, nappe=True) * 0.25, 0, 0.5), 0.0)
    return fondu(normaliser(reverb_stereo(out, 3.0, 0.35), -4), 0.002, 0.8)


SONS = {
    "whoosh": whoosh, "whoosh-long": whoosh_long, "impact": impact, "impact-lourd": lambda: impact(True),
    "tonnerre": tonnerre, "clic": clic, "morse-court": morse, "morse-long": lambda: morse(True),
    "pop": pop, "pop-grave": lambda: pop(0.6), "tick": tick, "glitch": glitch, "statique": statique,
    "extinction": extinction, "moteur-tousse": moteur_tousse, "montee": montee, "revelation": revelation,
    "allumage": allumage, "vague-choc": vague_choc, "coeur": coeur, "signature": signature,
    "amb-pluie": pluie, "amb-vent": vent, "amb-mer-calme": lambda: mer(tempete=False),
    "amb-mer-tempete": lambda: mer(tempete=True),
    "musique-calme": musique_calme, "musique-tension": musique_tension,
}


def ecrire_mp3(nom, x):
    if x.ndim == 1:
        x = stereo(x)
    x = np.clip(x, -1, 1)
    pcm = (x * 32767).astype("<i2")
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as f:
        chemin_wav = f.name
    with wave.open(chemin_wav, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    cible = os.path.join(SORTIE, f"{nom}.mp3")
    debit = "160k" if nom.startswith(("amb-", "musique-")) else "192k"
    subprocess.run([*FFMPEG, "-v", "error", "-y", "-i", chemin_wav, "-c:a", "libmp3lame", "-b:a", debit, cible], check=True, cwd=RACINE)
    os.remove(chemin_wav)
    return cible


def main():
    if "--liste" in sys.argv:
        print("\n".join(sorted(SONS)))
        return
    os.makedirs(SORTIE, exist_ok=True)
    choix = [a for a in sys.argv[1:] if not a.startswith("--")] or list(SONS)
    for nom in choix:
        x = SONS[nom]()
        ecrire_mp3(nom, x)
        print(f"  {nom:18s} {len(x) / SR:5.1f} s")
    print(f"→ {len(choix)} sons écrits dans public/sons/")


if __name__ == "__main__":
    main()
