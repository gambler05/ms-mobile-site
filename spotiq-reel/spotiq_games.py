#!/usr/bin/env python3
"""Mini-jeux SpotIQ (en plus des gobelets) : INTRUS, COMPTE, MEMOIRE, CHEMIN.

Chaque jeu produit un defi (30 s) et sa solution (16 s), 1080x1920, MP4 direct.
Meme structure que le reel des gobelets : accroche, titre du jeu, jeu, question +
compte a rebours, appel a commenter, carte de fin.
"""
import math, os, random, sys, wave
import numpy as np
import cairo

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import spotiq_reel as S
from spotiq_reel import (W, H, FPS, SR, BLUE, CYAN, RED, WHITE, BLACK, clamp, prog, ease_out, ease_io,
                         back_out, pop, ellipse, glow_stroke, radial_glow, manga_text, fit_size, text_path,
                         background, speed_lines, lightning, flash, hero_panel, speech_bubble, ball, logo,
                         burst, target_icon, encode, bolt_points)

YELLOW = (1.0, 0.82, 0.12)
GREEN = (0.2, 0.85, 0.35)
ORANGE = (1.0, 0.55, 0.1)
DIFF_COL = {"FACILE": GREEN, "MOYEN": YELLOW, "DIFFICILE": ORANGE, "EXPERT": RED}
DUR_D, DUR_S = 30.0, 16.0
T_PLAY, T_Q, T_CTA, T_END = 6.0, 20.0, 24.0, 27.0       # defi
R0, R2, T_REV, T_SEND = 2.6, 10.2, 10.7, 13.4           # solution
G = None                                                 # jeu courant

def rounded(ctx, x, y, w, h, r):
    ctx.new_sub_path()
    ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0); ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi); ctx.arc(x + r, y + r, r, math.pi, 1.5 * math.pi)
    ctx.close_path()

def color_ball(ctx, x, y, r, col, glow=1.0):
    radial_glow(ctx, x, y, r * 3, col, 0.45 * glow)
    g = cairo.RadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r)
    g.add_color_stop_rgb(0, min(1, col[0] + 0.6), min(1, col[1] + 0.6), min(1, col[2] + 0.6))
    g.add_color_stop_rgb(0.4, *col)
    g.add_color_stop_rgb(1, col[0] * 0.35, col[1] * 0.35, col[2] * 0.35)
    ctx.set_source(g); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.fill()
    ctx.set_source_rgba(1, 1, 1, 0.85); ellipse(ctx, x - r * 0.35, y - r * 0.42, r * 0.22, r * 0.14); ctx.fill()

def star_path(ctx, x, y, r, n=5, rot=-math.pi / 2, inner=0.45):
    for k in range(2 * n):
        a = rot + k * math.pi / n
        rr = r if k % 2 == 0 else r * inner
        (ctx.move_to if k == 0 else ctx.line_to)(x + math.cos(a) * rr, y + math.sin(a) * rr)
    ctx.close_path()

def chip(ctx, txt, x, y, col, size=54, alpha=1.0, scale=1.0):
    if scale <= 0 or alpha <= 0:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale)
    ctx.push_group()
    ctx.select_font_face("Bangers"); ctx.set_font_size(size)
    w = ctx.text_extents(txt).x_advance + size * 1.3
    hh = size * 0.78
    ctx.move_to(-w / 2 + 18, -hh); ctx.line_to(w / 2, -hh); ctx.line_to(w / 2 - 18, hh); ctx.line_to(-w / 2, hh)
    ctx.close_path(); ctx.set_source_rgba(0.02, 0.03, 0.08, 0.9); ctx.fill_preserve()
    glow_stroke(ctx, col, 4, 1, 3)
    manga_text(ctx, txt, 0, -2, size, fill=WHITE, shadow=col)
    ctx.pop_group_to_source(); ctx.paint_with_alpha(alpha)
    ctx.restore()

def confetti(ctx, t, t0):
    if t < t0:
        return
    rnd = random.Random(11)
    for _ in range(110):
        x0, vx = rnd.uniform(0, W), rnd.uniform(-160, 160)
        vy, delay = rnd.uniform(300, 650), rnd.uniform(0, 0.6)
        dt = t - t0 - delay
        if dt < 0:
            continue
        x = x0 + vx * dt + 30 * math.sin(dt * 5 + x0)
        y = 150 - rnd.uniform(0, 300) + vy * dt
        if y > H:
            continue
        ctx.save(); ctx.translate(x, y); ctx.rotate(dt * rnd.uniform(3, 9))
        ctx.scale(1, abs(math.cos(dt * rnd.uniform(4, 10))) + 0.15)
        ctx.rectangle(-9, -5, 18, 10); ctx.set_source_rgb(*rnd.choice([BLUE, RED, WHITE, YELLOW, CYAN])); ctx.fill()
        ctx.restore()

def hud(ctx, a, label, diff, bar):
    if a <= 0:
        return
    ctx.save(); ctx.translate(0, -60 * (1 - a))
    ctx.push_group()
    ctx.move_to(70, 215); ctx.line_to(1000, 215); ctx.line_to(980, 330); ctx.line_to(50, 330); ctx.close_path()
    ctx.set_source_rgba(0.02, 0.03, 0.08, 0.85); ctx.fill_preserve(); glow_stroke(ctx, BLUE, 3, 0.9, 3)
    logo(ctx, 245, 262, 58)
    lbl = f"{label} · {diff}"
    manga_text(ctx, lbl, 705, 258, fit_size(ctx, lbl, 54, 440), fill=WHITE, shadow=BLUE)
    ctx.rectangle(470, 298, 470, 14); ctx.set_source_rgba(1, 1, 1, 0.15); ctx.fill()
    ctx.rectangle(470, 298, 470 * clamp(bar), 14)
    g = cairo.LinearGradient(470, 0, 940, 0); g.add_color_stop_rgb(0, *BLUE); g.add_color_stop_rgb(1, *RED)
    ctx.set_source(g); ctx.fill()
    ctx.pop_group_to_source(); ctx.paint_with_alpha(a)
    ctx.restore()

def vignette(ctx):
    g = cairo.RadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75)
    g.add_color_stop_rgba(0, 0, 0, 0, 0); g.add_color_stop_rgba(1, 0, 0, 0, 0.55)
    ctx.set_source(g); ctx.paint()

def dim(ctx, a):
    if a > 0:
        ctx.set_source_rgba(0.01, 0.01, 0.04, a); ctx.paint()

# ====================================================================== JEUX
class Game:
    key = ""; title = ""; rule = ""; play_word = "OBSERVE !"; dim_cta = 0.6
    def __init__(self, cfg):
        self.cfg = cfg
        self.rnd = random.Random(cfg["seed"])
        self.diff = cfg["difficulty"]
        self.lvl = ["FACILE", "MOYEN", "DIFFICILE", "EXPERT"].index(self.diff)
        self.setup()
    # a definir
    def setup(self): pass
    def draw_play(self, ctx, t): pass             # defi : de 3 s a 27 s
    def draw_solution(self, ctx, t): pass         # solution : de 2.6 s a 13.4 s
    def question(self): return ["", ""]
    def choices(self): return []                  # [(lettre, texte)]
    def answer(self): return ""                   # texte court de la bonne reponse
    def events_defi(self): return []
    def events_sol(self): return []

# ---------------------------------------------------------------- TROUVE L'INTRUS
class Intrus(Game):
    key, title, rule, play_word, dim_cta = "INTRUS", "TROUVE L'INTRUS", "UN SEUL SYMBOLE EST DIFFÉRENT", "CHERCHE !", 0.0
    PAIRS = [("O", "Q"), ("E", "F"), ("M", "N"), ("R", "P"), ("C", "G"), ("8", "B"), ("U", "V"), ("6", "9"), ("3", "8"), ("H", "N")]
    def setup(self):
        n = [5, 6, 7, 8][self.lvl]
        self.cols = self.rows = n
        self.theme = self.rnd.choice(["lettre", "lettre", "oeil", "etoile"])
        self.pair = self.rnd.choice(self.PAIRS)
        self.ic, self.ir = self.rnd.randrange(n), self.rnd.randrange(n)
        self.cell = min(840 / self.cols, 860 / self.rows)
        self.x0 = 140 + (840 - self.cell * self.cols) / 2
        self.y0 = 600
    def pos(self, c, r):
        return self.x0 + (c + 0.5) * self.cell, self.y0 + (r + 0.5) * self.cell
    def icon(self, ctx, x, y, odd, s=1.0):
        cs = self.cell * 0.86 * s
        rounded(ctx, x - cs / 2, y - cs / 2, cs, cs, cs * 0.18)
        if self.theme == "oeil":
            ctx.set_source_rgb(0.97, 0.80, 0.68); ctx.fill_preserve()
        else:
            ctx.set_source_rgba(0.04, 0.06, 0.16, 0.95); ctx.fill_preserve()
        ctx.set_source_rgba(*BLUE, 0.7); ctx.set_line_width(2.5); ctx.stroke()
        if self.theme == "lettre":
            txt = self.pair[1] if odd else self.pair[0]
            text_path(ctx, txt, x, y - cs * 0.02, cs * 0.62, font="Anton")
            ctx.set_source_rgb(*WHITE); ctx.fill()
        elif self.theme == "oeil":
            ctx.save(); ctx.translate(x, y + cs * 0.12); ctx.scale(cs * 0.36, cs * 0.36)
            S.eye(ctx, (-0.7, 0) if odd else (0.7, 0), "determined", 0.0)
            ctx.restore()
        else:
            star_path(ctx, x, y, cs * 0.36, 6 if odd else 5)
            ctx.set_source_rgb(*YELLOW); ctx.fill_preserve()
            ctx.set_source_rgb(*BLACK); ctx.set_line_width(3); ctx.stroke()
    def labels(self, ctx, a=1.0, hi=None):
        for c in range(self.cols):
            x, _ = self.pos(c, 0)
            col = YELLOW if hi and hi[0] == c else CYAN
            manga_text(ctx, chr(65 + c), x, self.y0 - 32, 44, fill=col, shadow=BLACK, alpha=a)
        for r in range(self.rows):
            _, y = self.pos(0, r)
            col = YELLOW if hi and hi[1] == r else CYAN
            manga_text(ctx, str(r + 1), self.x0 - 40, y, 44, fill=col, shadow=BLACK, alpha=a)
    def grid(self, ctx, t, t_in, fade_others=0.0, pulse=0.0):
        for r in range(self.rows):
            for c in range(self.cols):
                p = prog(t, t_in + (r + c) * 0.035, t_in + (r + c) * 0.035 + 0.3)
                if p <= 0:
                    continue
                odd = (c, r) == (self.ic, self.ir)
                x, y = self.pos(c, r)
                s = back_out(p)
                if odd:
                    s *= 1 + pulse
                ctx.push_group()
                self.icon(ctx, x, y, odd, s)
                ctx.pop_group_to_source()
                ctx.paint_with_alpha(1.0 if odd else 1.0 - fade_others)
    def draw_play(self, ctx, t):
        if t < T_PLAY:
            return
        self.labels(ctx, prog(t, T_PLAY, T_PLAY + 0.4))
        self.grid(ctx, t, T_PLAY)
    def draw_solution(self, ctx, t):
        self.labels(ctx, 1.0, hi=(self.ic, self.ir) if t > 8.6 else None)
        k = prog(t, 8.6, 9.2)
        self.grid(ctx, t, R0, fade_others=0.7 * k, pulse=0.12 * k * (0.5 + 0.5 * math.sin(t * 9)))
        # balayage ligne par ligne puis colonne
        if 3.2 <= t < 8.6:
            p = prog(t, 3.2, 6.2)
            if p < 1:
                r = min(self.rows - 1, int(p * self.rows * 1.0)) if p < 1 else self.ir
                r = min(r, self.ir) if p > 0.85 else r
            r = self.ir if t >= 6.2 else min(self.ir, int(prog(t, 3.2, 6.2) * (self.ir + 1)))
            _, y = self.pos(0, r)
            rounded(ctx, self.x0 - 8, y - self.cell / 2, self.cell * self.cols + 16, self.cell, 14)
            glow_stroke(ctx, RED, 4, 0.9, 3)
            if t >= 6.4:
                c = min(self.ic, int(prog(t, 6.4, 8.2) * (self.ic + 1)))
                x, _ = self.pos(c, 0)
                rounded(ctx, x - self.cell / 2, self.y0 - 8, self.cell, self.cell * self.rows + 16, 14)
                glow_stroke(ctx, YELLOW, 4, 0.9, 3)
        if t >= 8.6:
            x, y = self.pos(self.ic, self.ir)
            ellipse(ctx, x, y, self.cell * 0.75, self.cell * 0.75)
            glow_stroke(ctx, RED, 7, 1.0, 4)
    def question(self):
        return ["OÙ EST L'INTRUS ?", "DONNE LA CASE !"]
    def cta_lines(self):
        return ["RÉPONDS AVEC LA CASE", "EXEMPLE : B3"]
    def answer(self):
        return f"CASE {chr(65 + self.ic)}{self.ir + 1}"
    def detail(self):
        if self.theme == "lettre":
            return f"UN {self.pair[1]} PARMI LES {self.pair[0]} !"
        return {"oeil": "IL REGARDE DE L'AUTRE CÔTÉ !", "etoile": "UNE ÉTOILE À 6 BRANCHES !"}[self.theme]
    def events_defi(self):
        ev = [("ding", T_PLAY + k * 0.05, 700 + 25 * k, 0.05) for k in range(0, 14, 2)]
        ev += [("tick", T_PLAY + 1 + k, 0.35) for k in range(13)]
        return ev
    def events_sol(self):
        return [("whoosh", 3.2, 3.0, 0.25), ("whoosh", 6.4, 1.8, 0.25), ("impact", 8.6, 0.8), ("ding", 8.7, 1320, 0.3)]

# ---------------------------------------------------------------- COMPTE VITE
class Compte(Game):
    key, title, rule, play_word = "COMPTE", "COMPTE VITE", "COMBIEN DE BALLES ROUGES PASSENT ?", "COMPTE !"
    P0, P1 = 7.0, 19.0
    def setup(self):
        lvl = self.lvl
        self.n_red = self.rnd.randint(*[(6, 8), (9, 11), (11, 14), (14, 17)][lvl])
        n_dec = self.n_red + self.rnd.randint(-2, 3) + lvl * 2
        vmin, vmax = [(650, 850), (800, 1050), (950, 1250), (1100, 1450)][lvl]
        balls = []
        for i in range(self.n_red + n_dec):
            col = RED if i < self.n_red else (BLUE if self.rnd.random() < 0.75 or lvl < 2 else (1.0, 0.45, 0.55))
            ts = self.rnd.uniform(self.P0, self.P1 - 1.3)
            y = self.rnd.uniform(680, 1380)
            v = self.rnd.uniform(vmin, vmax)
            d = -1 if (lvl >= 2 and self.rnd.random() < 0.35) else 1
            balls.append((ts, y, v, d, col))
        self.balls = sorted(balls)
        n = self.n_red
        # position de la bonne reponse au hasard (A, B ou C)
        lo = n - self.rnd.choice([0, 1, 2]) * self.rnd.choice([1, 2])
        self.opts = sorted({lo, lo + self.rnd.choice([1, 2]), lo + self.rnd.choice([3, 4])} | {n})[:3]
        if n not in self.opts:
            self.opts = sorted(self.opts[:2] + [n])
    def bx(self, b, t):
        ts, y, v, d, col = b
        x = -70 + v * (t - ts)
        return (x if d > 0 else W - x), y
    def crossed(self, b, t):
        ts, y, v, d, col = b
        return t >= ts + (540 + 70) / v
    def scene(self, ctx, t, counter=False):
        # portail central
        ctx.move_to(540, 640); ctx.line_to(540, 1420); glow_stroke(ctx, CYAN, 3, 0.6 + 0.2 * math.sin(t * 6), 3)
        for (x0, x1) in ((60, 1020),):
            ctx.move_to(x0, 630); ctx.line_to(x1, 630); ctx.move_to(x0, 1430); ctx.line_to(x1, 1430)
            glow_stroke(ctx, BLUE, 3, 0.7, 3)
        n = 0
        for b in self.balls:
            if self.crossed(b, t) and b[4] == RED:
                n += 1
            x, y = self.bx(b, t)
            if -80 < x < W + 80:
                for k in (3, 2, 1):
                    gx, gy = self.bx(b, t - k * 0.025)
                    ctx.set_source_rgba(*b[4], 0.12 * (4 - k)); ctx.arc(gx, gy, 30, 0, 6.29); ctx.fill()
                color_ball(ctx, x, y, 32, b[4])
                if counter and b[4] == RED and self.crossed(b, t):
                    idx = sum(1 for bb in self.balls if bb[4] == RED and self.crossed(bb, t) and
                              bb[0] + 610 / bb[2] <= b[0] + 610 / b[2])
                    manga_text(ctx, str(idx), x, y - 58, 48, fill=YELLOW, shadow=BLACK)
        return n
    def draw_play(self, ctx, t):
        if t < T_PLAY:
            return
        a = prog(t, T_PLAY, T_PLAY + 0.4)
        ctx.push_group(); self.scene(ctx, min(t, 24.0)); ctx.pop_group_to_source(); ctx.paint_with_alpha(a)
    def remap(self, t):
        return self.P0 + (t - 3.0) * (self.P1 - self.P0) / (9.8 - 3.0)
    def draw_solution(self, ctx, t):
        tt = self.remap(t) if t < 9.8 else self.P1 + 2
        n = self.scene(ctx, tt, counter=True)
        chip(ctx, f"ROUGES : {n}", W / 2, 540, RED, 70)
    def question(self):
        return ["COMBIEN DE BALLES", "ROUGES ?"]
    def choices(self):
        opts = self.opts
        self._letters = {v: "ABC"[i] for i, v in enumerate(opts)}
        return [("ABC"[i], str(v)) for i, v in enumerate(opts)]
    def answer(self):
        self.choices()
        return f"{self._letters[self.n_red]} — {self.n_red} BALLES"
    def detail(self):
        return f"{self.n_red} BALLES ROUGES !"
    def events_defi(self):
        return [("whoosh", b[0] + 0.2, 0.5, 0.12 if b[4] != RED else 0.18) for b in self.balls]
    def events_sol(self):
        ev = []
        for b in self.balls:
            if b[4] == RED:
                tc = b[0] + 610 / b[2]
                ev.append(("ding", 3.0 + (tc - self.P0) * (9.8 - 3.0) / (self.P1 - self.P0), 1100, 0.2))
        return ev

# ---------------------------------------------------------------- MEMOIRE FLASH
class Memoire(Game):
    key, title, rule, play_word = "MEMOIRE", "MÉMOIRE FLASH", "RETIENS L'ORDRE DES COULEURS", "MÉMORISE !"
    COLS = [("BLEU", BLUE), ("ROUGE", RED), ("VERT", GREEN), ("JAUNE", YELLOW)]
    S0, S1 = 7.0, 19.2
    def setup(self):
        L = [5, 7, 9, 11][self.lvl]
        seq, last = [], None
        for _ in range(L):
            c = self.rnd.choice([i for i in range(4) if i != last]); seq.append(c); last = c
        self.seq = seq
        self.step = (self.S1 - self.S0) / L
        self.qtype = self.rnd.choice(["pos", "pos", "count"])
        if self.qtype == "count":
            self.qcol = self.rnd.randrange(4)
            if self.seq.count(self.qcol) == 0:
                self.qtype = "pos"
        self.qpos = self.rnd.randrange(2, L)
    def panel_rect(self, i):
        cx = [300, 780][i % 2]; cy = [800, 1240][i // 2]
        return cx, cy
    def panels(self, ctx, lit, lit_a=1.0, labels=None):
        for i, (name, col) in enumerate(self.COLS):
            cx, cy = self.panel_rect(i)
            on = (i == lit)
            s = 1.0 + (0.06 * lit_a if on else 0)
            w = 400 * s
            rounded(ctx, cx - w / 2, cy - w / 2, w, w, 40)
            k = 0.28 + 0.72 * (lit_a if on else 0)
            ctx.set_source_rgb(col[0] * k, col[1] * k, col[2] * k); ctx.fill_preserve()
            glow_stroke(ctx, col, 5, 0.5 + 0.5 * (lit_a if on else 0), 4)
            if on:
                radial_glow(ctx, cx, cy, 300, col, 0.5 * lit_a)
            sym = ["cercle", "triangle", "carre", "etoile"][i]
            ctx.set_source_rgba(1, 1, 1, 0.35 + 0.6 * (lit_a if on else 0))
            if sym == "cercle":
                ctx.arc(cx, cy, 70, 0, 6.29)
            elif sym == "triangle":
                ctx.move_to(cx, cy - 80); ctx.line_to(cx + 80, cy + 60); ctx.line_to(cx - 80, cy + 60); ctx.close_path()
            elif sym == "carre":
                ctx.rectangle(cx - 65, cy - 65, 130, 130)
            else:
                star_path(ctx, cx, cy, 85)
            ctx.fill()
            if labels:
                manga_text(ctx, labels[i], cx, cy + 150, 44, fill=WHITE, shadow=BLACK)
    def lit_at(self, t, s0, step):
        k = int((t - s0) // step)
        if 0 <= k < len(self.seq):
            ph = (t - s0 - k * step) / step
            if ph < 0.7:
                return self.seq[k], math.sin(min(1, ph / 0.7) * math.pi) ** 0.5, k
        return None, 0, None
    def draw_play(self, ctx, t):
        if t < T_PLAY:
            return
        a = prog(t, T_PLAY, T_PLAY + 0.4)
        lit, la, _ = self.lit_at(t, self.S0, self.step) if t < self.S1 + 0.1 else (None, 0, None)
        ctx.push_group(); self.panels(ctx, lit, la); ctx.pop_group_to_source(); ctx.paint_with_alpha(a)
    def draw_solution(self, ctx, t):
        s0, step = 3.0, 6.6 / len(self.seq)
        lit, la, k = self.lit_at(t, s0, step) if t < 9.7 else (None, 0, None)
        ctx.push_group(); self.panels(ctx, lit, la); ctx.pop_group_to_source(); ctx.paint_with_alpha(0.85)
        # bandeau de la sequence
        shown = len(self.seq) if t >= 9.7 else (0 if t < s0 else min(len(self.seq), int((t - s0) // step) + 1))
        n = len(self.seq); gap = min(84, 900 / n)
        for j in range(shown):
            x = 540 + (j - (n - 1) / 2) * gap; y = 470
            hi = (self.qtype == "pos" and j == self.qpos - 1) or (self.qtype == "count" and self.seq[j] == self.qcol)
            r = gap * 0.36 * (1.25 if hi and t > 9.7 else 1)
            color_ball(ctx, x, y, r, self.COLS[self.seq[j]][1], 0.6)
            manga_text(ctx, str(j + 1), x, y + r + 26, 34, fill=YELLOW if hi else WHITE, shadow=BLACK)
            if hi and t > 9.7:
                ellipse(ctx, x, y, r * 1.35, r * 1.35); glow_stroke(ctx, YELLOW, 4, 1, 3)
    def ord(self, k):
        return "1RE" if k == 1 else f"{k}E"
    def question(self):
        if self.qtype == "pos":
            return ["QUELLE COULEUR S'EST", f"ALLUMÉE EN {self.ord(self.qpos)} ?"]
        return ["COMBIEN DE FOIS LE", f"{self.COLS[self.qcol][0]} S'EST ALLUMÉ ?"]
    def choices(self):
        if self.qtype == "pos":
            return [("ABCD"[i], n) for i, (n, _) in enumerate(self.COLS)]
        n = self.seq.count(self.qcol)
        lo = max(0, n - random.Random(self.cfg["seed"] + 5).randrange(4))
        opts = [lo, lo + 1, lo + 2, lo + 3]
        self._letters = {v: "ABCD"[i] for i, v in enumerate(sorted(opts))}
        return [("ABCD"[i], str(v)) for i, v in enumerate(sorted(opts))]
    def answer(self):
        if self.qtype == "pos":
            c = self.seq[self.qpos - 1]
            return f"{'ABCD'[c]} — {self.COLS[c][0]}"
        self.choices(); n = self.seq.count(self.qcol)
        return f"{self._letters[n]} — {n} FOIS"
    def detail(self):
        if self.qtype == "pos":
            return f"LA {self.ord(self.qpos)} ÉTAIT {self.COLS[self.seq[self.qpos - 1]][0]} !"
        return f"LE {self.COLS[self.qcol][0]} : {self.seq.count(self.qcol)} FOIS !"
    def events_defi(self):
        f = [523, 659, 784, 1047]
        return [("ding", self.S0 + k * self.step, f[c], 0.35) for k, c in enumerate(self.seq)]
    def events_sol(self):
        f = [523, 659, 784, 1047]; step = 6.6 / len(self.seq)
        return [("ding", 3.0 + k * step, f[c], 0.3) for k, c in enumerate(self.seq)]

# ---------------------------------------------------------------- LE BON CABLE
class Chemin(Game):
    key, title, rule, play_word = "CHEMIN", "LE BON CÂBLE", "SUIS LE CÂBLE JUSQU'AU TRÉSOR", "OBSERVE !"
    Y_TOP, Y_BOT = 640, 1400
    def setup(self):
        n = 4 if self.lvl == 3 else 3
        self.n = n
        self.xs = [540 + (i - (n - 1) / 2) * (720 / (n - 1)) for i in range(n)]
        perm = list(range(n))
        while any(perm[i] == i for i in range(n)) and n > 1:
            self.rnd.shuffle(perm)
        self.perm = perm
        self.treasure = self.rnd.randrange(n)          # position (en bas) du tresor
        k = [2, 3, 4, 5][self.lvl]
        self.paths = []
        for i in range(n):
            pts = [(self.xs[i], self.Y_TOP + 40)]
            for j in range(k):
                y = self.Y_TOP + 40 + (j + 1) * (self.Y_BOT - self.Y_TOP - 110) / (k + 1)
                pts.append((self.rnd.uniform(150, 930), y))
            pts.append((self.xs[perm[i]], self.Y_BOT - 70))
            self.paths.append(self.spline(pts))
        self.good = perm.index(self.treasure)
    @staticmethod
    def spline(pts, per=40):
        P = [pts[0]] + pts + [pts[-1]]
        out = []
        for i in range(1, len(P) - 2):
            p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
            for s in range(per):
                u = s / per; u2, u3 = u * u, u * u * u
                out.append(tuple(0.5 * ((2 * p1[d]) + (-p0[d] + p2[d]) * u + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * u2
                                        + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * u3) for d in (0, 1)))
        out.append(pts[-1])
        return out
    def cable(self, ctx, i, frac=1.0, col=CYAN, alpha=1.0):
        pts = self.paths[i]
        m = max(2, int(len(pts) * clamp(frac)))
        ctx.move_to(*pts[0])
        for p in pts[1:m]:
            ctx.line_to(*p)
        path = ctx.copy_path()
        ctx.set_source_rgba(0, 0, 0, alpha); ctx.set_line_width(24); ctx.stroke()
        ctx.append_path(path); ctx.set_source_rgba(*col, alpha); ctx.set_line_width(13); ctx.stroke()
        ctx.append_path(path); ctx.set_source_rgba(1, 1, 1, 0.45 * alpha); ctx.set_line_width(4); ctx.stroke()
    def nodes(self, ctx, t, open_=0.0):
        for i, x in enumerate(self.xs):
            ctx.arc(x, self.Y_TOP, 46, 0, 6.29); ctx.set_source_rgb(0.02, 0.03, 0.08); ctx.fill_preserve()
            glow_stroke(ctx, BLUE, 4, 1, 3)
            manga_text(ctx, "ABCD"[i], x, self.Y_TOP - 2, 60, fill=WHITE, shadow=RED)
        for j, x in enumerate(self.xs):
            y = self.Y_BOT
            if j == self.treasure:
                self.chest(ctx, x, y, open_, t)
            else:
                self.bomb(ctx, x, y, t)
    def chest(self, ctx, x, y, open_, t):
        if open_ > 0:
            radial_glow(ctx, x, y - 20, 200 * open_, YELLOW, 0.7 * open_)
        ctx.rectangle(x - 70, y - 30, 140, 75); ctx.set_source_rgb(0.45, 0.25, 0.08); ctx.fill_preserve()
        ctx.set_source_rgb(0, 0, 0); ctx.set_line_width(4); ctx.stroke()
        ctx.save(); ctx.translate(x, y - 30); ctx.rotate(-0.9 * open_)
        ctx.translate(-x, -(y - 30))
        ctx.move_to(x - 70, y - 30); ctx.curve_to(x - 70, y - 80, x + 70, y - 80, x + 70, y - 30); ctx.close_path()
        ctx.set_source_rgb(0.55, 0.32, 0.1); ctx.fill_preserve(); ctx.set_source_rgb(0, 0, 0); ctx.stroke()
        ctx.restore()
        for bx in (x - 45, x + 45):
            ctx.rectangle(bx - 7, y - 30, 14, 75); ctx.set_source_rgb(*YELLOW); ctx.fill()
        ctx.rectangle(x - 12, y - 12, 24, 24); ctx.set_source_rgb(*YELLOW); ctx.fill()
        if open_ > 0.3:
            for k in range(6):
                a = t * 3 + k
                ctx.set_source_rgb(*YELLOW); ctx.arc(x + 40 * math.cos(a), y - 70 - 30 * abs(math.sin(a)), 8, 0, 6.29); ctx.fill()
    def bomb(self, ctx, x, y, t):
        ctx.arc(x, y + 5, 46, 0, 6.29)
        g = cairo.RadialGradient(x - 15, y - 10, 5, x, y + 5, 46)
        g.add_color_stop_rgb(0, 0.4, 0.42, 0.5); g.add_color_stop_rgb(1, 0.03, 0.03, 0.05)
        ctx.set_source(g); ctx.fill_preserve(); ctx.set_source_rgb(0, 0, 0); ctx.set_line_width(4); ctx.stroke()
        ctx.rectangle(x + 18, y - 48, 22, 18); ctx.set_source_rgb(0.2, 0.2, 0.25); ctx.fill()
        ctx.move_to(x + 30, y - 48); ctx.curve_to(x + 35, y - 70, x + 55, y - 60, x + 58, y - 78)
        ctx.set_source_rgb(0.85, 0.7, 0.45); ctx.set_line_width(4); ctx.stroke()
        sp = 10 + 4 * math.sin(t * 20)
        star_path(ctx, x + 58, y - 80, sp, 8, inner=0.4); ctx.set_source_rgb(*ORANGE); ctx.fill()
    def draw_play(self, ctx, t):
        if t < T_PLAY:
            return
        frac = ease_io(prog(t, T_PLAY, T_PLAY + 3.0))
        for i in range(self.n):
            self.cable(ctx, i, frac)
        self.nodes(ctx, t)
    def draw_solution(self, ctx, t):
        k = prog(t, 3.6, 4.2)
        for i in range(self.n):
            if i != self.good:
                self.cable(ctx, i, prog(t, R0, R0 + 0.8), CYAN, 1 - 0.65 * k)
        self.cable(ctx, self.good, prog(t, R0, R0 + 0.8), CYAN, 1.0)
        f = prog(t, 4.2, 9.6)
        if f > 0:
            self.cable(ctx, self.good, f, YELLOW, 1.0)
            pts = self.paths[self.good]
            x, y = pts[min(len(pts) - 1, int(f * (len(pts) - 1)))]
            radial_glow(ctx, x, y, 70, YELLOW, 0.9)
            star_path(ctx, x, y, 22, 8, inner=0.4); ctx.set_source_rgb(1, 1, 1); ctx.fill()
        self.nodes(ctx, t, open_=ease_out(prog(t, 9.6, 10.2)))
    def question(self):
        return ["QUEL CÂBLE MÈNE", "AU TRÉSOR ?"]
    def choices(self):
        return [("ABCD"[i], "") for i in range(self.n)]
    def answer(self):
        return f"CÂBLE {'ABCD'[self.good]}"
    def detail(self):
        return "LES AUTRES… BOUM !"
    def events_defi(self):
        return [("whoosh", T_PLAY, 3.0, 0.3)] + [("tick", 9.5 + k, 0.35) for k in range(10)]
    def events_sol(self):
        return [("whoosh", 4.2, 5.4, 0.3), ("ding", 9.6, 1568, 0.35)]

GAMES = {"INTRUS": Intrus, "COMPTE": Compte, "MEMOIRE": Memoire, "CHEMIN": Chemin}

def configure(cfg):
    global G
    G = GAMES[cfg["game"]](cfg)
    return G

# ====================================================================== RENDU DEFI
def render_defi(t):
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    ctx = cairo.Context(surf); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    c = G.cfg
    rnd = random.Random(int(t * FPS) * 17)
    if t < 3.0:
        background(ctx, t, 0.35)
        z = 1.0 + 0.35 * (1 - ease_out(prog(t, 0, 0.45))) + 0.04 * t
        ctx.save(); ctx.translate(W / 2, 900); ctx.scale(z, z); ctx.translate(-W / 2, -900)
        speed_lines(ctx, W / 2, 900, t, 0.8, WHITE, 80)
        lightning(ctx, t, [(0, 520, 140, 1300), (940, 520, W, 1300), (60, 480, 1020, 560), (60, 1260, 1020, 1330)], 0.9)
        blink = max(0, 1 - abs(t - 2.05) / 0.08) if 1.95 < t < 2.15 else 0
        hero_panel(ctx, 40, 560, 1000, 700, t, look=(0.05 * math.sin(t * 5), 0), blink=blink)
        ctx.restore()
        manga_text(ctx, c["hook"], W / 2, 400, fit_size(ctx, c["hook"], 118, 900), grad=(WHITE, CYAN), shadow=RED, scale=pop(t, 0.25), rot=-0.05)
        speech_bubble(ctx, 520, 1420, 860, 250, c["bubble"], 58, tail=(-0.1, -1), scale=back_out(prog(t, 0.95, 1.25)))
        flash(ctx, 1 - prog(t, 0, 0.2)); flash(ctx, prog(t, 2.8, 3.0))
        return surf

    background(ctx, t, 0.1)
    shake = 0.0
    for tc in (T_Q, 21.0, 22.0, 23.0):
        if tc <= t < tc + 0.25:
            shake = 12 * (1 - (t - tc) / 0.25)
    ctx.save(); ctx.translate(rnd.uniform(-shake, shake), rnd.uniform(-shake, shake))
    G.draw_play(ctx, t)
    ctx.restore()

    # titre du jeu
    if 3.0 <= t < T_PLAY + 0.3:
        a = 1 - prog(t, T_PLAY - 0.1, T_PLAY + 0.3)
        speed_lines(ctx, W / 2, 900, t, 0.6 * a, WHITE, 60, 2)
        manga_text(ctx, G.title, W / 2, 760, fit_size(ctx, G.title, 150, 980), grad=((1, 0.6, 0.6), RED), shadow=BLUE, scale=pop(t, 3.3), rot=-0.05, alpha=a)
        manga_text(ctx, G.rule, W / 2, 920, fit_size(ctx, G.rule, 64, 960), fill=WHITE, shadow=BLUE, scale=pop(t, 3.7), alpha=a)
        chip(ctx, f"NIVEAU {G.diff}", W / 2, 1090, DIFF_COL[G.diff], 56, a, back_out(prog(t, 4.1, 4.4)))
    # mot d'action pendant le jeu
    if T_PLAY + 0.3 <= t < T_Q:
        chip(ctx, G.play_word, W / 2, 470, RED, 62, 1 - prog(t, T_Q - 0.3, T_Q), pop(t, T_PLAY + 0.3, 0.3))
    # HUD (barre = temps restant)
    if t < T_CTA:
        bar = 1 - prog(t, T_PLAY, T_Q)
        hud(ctx, ease_out(prog(t, 3.3, 3.7)) * (1 - prog(t, T_Q - 0.3, T_Q)), c["label"], G.diff, bar)
    # question + compte a rebours
    if T_Q <= t < T_CTA + 0.2:
        al = 1 - prog(t, T_CTA - 0.2, T_CTA + 0.2)
        q = G.question()
        pulse = 1 + 0.03 * math.sin(t * 8)
        manga_text(ctx, q[0], W / 2, 430, fit_size(ctx, q[0], 96, 980), grad=(WHITE, CYAN), shadow=BLUE, scale=pop(t, T_Q) * pulse, rot=-0.04, alpha=al)
        manga_text(ctx, q[1], W / 2, 540, fit_size(ctx, q[1], 104, 980), grad=((1, 0.6, 0.6), RED), shadow=BLUE, scale=pop(t, T_Q + 0.25) * pulse, rot=-0.04, alpha=al)
        for i, tc in enumerate((21.0, 22.0, 23.0)):
            if tc <= t < tc + 0.95:
                p = prog(t, tc, tc + 0.95)
                col = [BLUE, RED, YELLOW][i]
                burst(ctx, W / 2, 290, 85 * back_out(prog(t, tc, tc + 0.2)), tc, col, 1 - p * 0.6)
                manga_text(ctx, str(3 - i), W / 2, 288, 100, fill=WHITE, shadow=BLACK, scale=pop(t, tc, 0.25), alpha=1 - p * 0.5)
                flash(ctx, 0.25 * (1 - prog(t, tc, tc + 0.12)))
        flash(ctx, 0.6 * (1 - prog(t, T_Q, T_Q + 0.15)))
    # appel a commenter
    if T_CTA <= t < T_END + 0.2:
        a = 1 - prog(t, T_END - 0.2, T_END + 0.1)
        dim(ctx, G.dim_cta * ease_out(prog(t, T_CTA, T_CTA + 0.3)) * a)
        ch = G.choices()
        if ch:
            hero_panel(ctx, 70, 220, 940, 300, t, look=(0, 0.25), alpha=ease_out(prog(t, T_CTA, T_CTA + 0.3)) * a)
            speech_bubble(ctx, 540, 650, 900, 200, ["DONNE TA RÉPONSE", "EN COMMENTAIRE !"], 60, tail=(0.2, -1),
                          scale=back_out(prog(t, T_CTA + 0.25, T_CTA + 0.55)), alpha=a)
            n = len(ch); gap = min(240, 960 / n)
            for i, (lt, txt) in enumerate(ch):
                s = back_out(prog(t, T_CTA + 0.6 + i * 0.15, T_CTA + 0.9 + i * 0.15))
                if s <= 0:
                    continue
                x = 540 + (i - (n - 1) / 2) * gap
                ctx.save(); ctx.translate(x, 1000); ctx.scale(s, s); ctx.push_group()
                bw = gap / 2 - 10
                rounded(ctx, -bw, -110, 2 * bw, 220, 24)
                ctx.set_source_rgba(0.02, 0.03, 0.08, 0.92); ctx.fill_preserve(); glow_stroke(ctx, [BLUE, RED][i % 2], 4, 1, 3)
                manga_text(ctx, lt, 0, -45 if txt else 0, 90 if not txt else 76, fill=WHITE, shadow=RED)
                if txt:
                    manga_text(ctx, txt, 0, 50, fit_size(ctx, txt, 56, 2 * bw - 20), fill=CYAN, shadow=BLACK)
                ctx.pop_group_to_source(); ctx.paint_with_alpha(a); ctx.restore()
        else:
            # Intrus : on garde la grille visible
            l1, l2 = G.cta_lines()
            ctx.rectangle(0, 330, W, 240); ctx.set_source_rgba(0.01, 0.01, 0.04, 0.85 * a); ctx.fill()
            manga_text(ctx, "DONNE TA RÉPONSE EN COMMENTAIRE !", W / 2, 400, fit_size(ctx, "DONNE TA RÉPONSE EN COMMENTAIRE !", 70, 980), grad=(WHITE, CYAN), shadow=RED, scale=pop(t, T_CTA + 0.1), alpha=a)
            manga_text(ctx, f"{l1} · {l2}", W / 2, 500, fit_size(ctx, f"{l1} · {l2}", 54, 960), fill=YELLOW, shadow=BLACK, scale=pop(t, T_CTA + 0.4), alpha=a)
        flash(ctx, 0.5 * (1 - prog(t, T_CTA, T_CTA + 0.15)))
    # carte de fin
    if t >= T_END - 0.1:
        a = prog(t, T_END - 0.1, T_END + 0.2)
        dim(ctx, 0.97 * a)
        end_card(ctx, t, a, ["UN NOUVEAU DÉFI", "CHAQUE JOUR !"], T_END)
        if t > T_END + 1.3:
            target_icon(ctx, W / 2, 1430, 55 * back_out(prog(t, T_END + 1.3, T_END + 1.6)))
    if 3.0 <= t < 3.3:
        flash(ctx, 1 - prog(t, 3.0, 3.3))
    vignette(ctx)
    flash(ctx, prog(t, DUR_D - 0.4, DUR_D), BLACK)
    return surf

def end_card(ctx, t, a, lines, t0, top=None):
    speed_lines(ctx, W / 2, 700, t, 0.7 * a, BLUE, 50, 3)
    speed_lines(ctx, W / 2, 700, t, 0.5 * a, RED, 40, 4)
    rr = 320 + 20 * math.sin(t * 6)
    ellipse(ctx, W / 2, 700, rr, rr); glow_stroke(ctx, BLUE, 6, a, 4)
    ellipse(ctx, W / 2, 700, rr * 0.86, rr * 0.86); glow_stroke(ctx, RED, 4, a, 4)
    lightning(ctx, t, [(220, 420, 860, 980)], a * 0.8)
    logo(ctx, W / 2, 680, 190, 1.0, pop(t, t0 + 0.1))
    if top:
        manga_text(ctx, top, W / 2, 290, 80, fill=YELLOW, shadow=RED, scale=pop(t, t0 + 0.3), rot=-0.03)
    manga_text(ctx, lines[0], W / 2, 1150, fit_size(ctx, lines[0], 110, 940), grad=(WHITE, CYAN), shadow=BLUE, scale=pop(t, t0 + 0.6), rot=-0.03)
    manga_text(ctx, lines[1], W / 2, 1290, fit_size(ctx, lines[1], 110, 940), grad=((1, 0.6, 0.6), RED), shadow=BLUE, scale=pop(t, t0 + 0.9), rot=-0.03)
    flash(ctx, 0.7 * (1 - prog(t, t0, t0 + 0.15)))

# ====================================================================== RENDU SOLUTION
def render_sol(t):
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    ctx = cairo.Context(surf); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    c = G.cfg
    if t < R0:
        background(ctx, t, 0.35)
        z = 1.0 + 0.3 * (1 - ease_out(prog(t, 0, 0.4)))
        ctx.save(); ctx.translate(W / 2, 900); ctx.scale(z, z); ctx.translate(-W / 2, -900)
        speed_lines(ctx, W / 2, 900, t, 0.8, WHITE, 80)
        lightning(ctx, t, [(0, 600, 140, 1250), (940, 600, W, 1250)], 0.9)
        hero_panel(ctx, 40, 640, 1000, 560, t, look=(0, 0.1))
        ctx.restore()
        manga_text(ctx, "SOLUTION", W / 2, 360, 170, grad=((1, 0.6, 0.6), RED), shadow=BLUE, scale=pop(t, 0.15), rot=-0.05)
        ttl = f"DU {c['label']} !"
        manga_text(ctx, ttl, W / 2, 520, fit_size(ctx, ttl, 100, 940), grad=(WHITE, CYAN), shadow=RED, scale=pop(t, 0.45), rot=-0.05)
        speech_bubble(ctx, 540, 1370, 860, 220, ["TU AVAIS TROUVÉ ?", "ON REGARDE ENSEMBLE !"], 60, tail=(-0.1, -1), scale=back_out(prog(t, 0.9, 1.2)))
        flash(ctx, 1 - prog(t, 0, 0.2)); flash(ctx, prog(t, 2.4, 2.6))
        return surf
    background(ctx, t, 0.1)
    rnd = random.Random(int(t * FPS) * 31)
    shake = 14 * (1 - prog(t, T_REV, T_REV + 0.3)) if T_REV <= t < T_REV + 0.3 else 0
    ctx.save(); ctx.translate(rnd.uniform(-shake, shake), rnd.uniform(-shake, shake))
    G.draw_solution(ctx, min(t, T_SEND))
    ctx.restore()
    if t < R2:
        a = ease_out(prog(t, R0, R0 + 0.3)) * (1 - prog(t, R2 - 0.3, R2))
        chip(ctx, "SOLUTION · " + G.title, W / 2, 300, BLUE, 48, a, back_out(prog(t, R0, R0 + 0.3)))
    if t >= T_REV:
        ctx.rectangle(0, 250, W, 330); ctx.set_source_rgba(0.01, 0.01, 0.04, 0.75 * prog(t, T_REV, T_REV + 0.2)); ctx.fill()
        burst(ctx, W / 2, 400, 300 * back_out(prog(t, T_REV, T_REV + 0.25)), 1.0, YELLOW, 0.9, 18)
        ans = G.answer() + " !"
        manga_text(ctx, ans, W / 2, 380, fit_size(ctx, ans, 130, 980), grad=((1, 0.6, 0.6), RED), shadow=BLUE,
                   scale=pop(t, T_REV + 0.05) * (1 + 0.03 * math.sin(t * 8)), rot=-0.05)
        det = G.detail()
        manga_text(ctx, det, W / 2, 520, fit_size(ctx, det, 64, 960), fill=WHITE, shadow=BLACK, scale=pop(t, T_REV + 0.3))
        confetti(ctx, t, T_REV + 0.05)
        flash(ctx, 0.7 * (1 - prog(t, T_REV, T_REV + 0.15)), YELLOW)
    if t >= T_SEND:
        a = prog(t, T_SEND, T_SEND + 0.3)
        dim(ctx, 0.97 * a)
        end_card(ctx, t, a, c.get("next", ["DEMAIN", "NOUVEAU DÉFI !"]), T_SEND, top="BRAVO AUX GAGNANTS !")
        manga_text(ctx, "ABONNE-TOI POUR JOUER", W / 2, 1410, 62, fill=WHITE, shadow=BLUE, scale=pop(t, T_SEND + 1.3))
    if R0 <= t < R0 + 0.3:
        flash(ctx, 1 - prog(t, R0, R0 + 0.3))
    vignette(ctx)
    flash(ctx, prog(t, DUR_S - 0.4, DUR_S), BLACK)
    return surf

def defi_frame(i):
    s = render_defi(i / FPS); s.flush(); return bytes(s.get_data())

def sol_frame(i):
    s = render_sol(i / FPS); s.flush(); return bytes(s.get_data())

# ====================================================================== AUDIO
def synth(path, dur, events, silences=(), slow=()):
    from scipy.signal import butter, sosfilt
    n = int(dur * SR)
    L = np.zeros(n); Rr = np.zeros(n)
    rng = np.random.default_rng(7)
    def add(sig, t0, gain=1.0, pan=0.0):
        i0 = int(t0 * SR)
        if i0 >= n or i0 < 0:
            return
        sig = sig[: n - i0]
        L[i0:i0 + len(sig)] += sig * gain * (1 - max(0, pan))
        Rr[i0:i0 + len(sig)] += sig * gain * (1 + min(0, pan))
    def env(length, a=0.002, d=0.2):
        tt = np.arange(int(length * SR)) / SR
        return np.minimum(tt / a, 1) * np.exp(-tt / d)
    tt = np.arange(int(0.35 * SR)) / SR
    K = np.sin(2 * np.pi * np.cumsum(45 + 110 * np.exp(-tt * 30)) / SR) * np.exp(-tt * 9)
    def noise(length, lo=None, hi=None):
        x = rng.standard_normal(max(1, int(length * SR)))
        if lo and hi:
            return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
        if hi:
            return sosfilt(butter(2, hi, "low", fs=SR, output="sos"), x)
        return sosfilt(butter(2, lo, "high", fs=SR, output="sos"), x)
    def saw(freq, length):
        tt = np.arange(int(length * SR)) / SR
        return sum(np.sin(2 * np.pi * freq * k * tt) / k for k in range(1, 12)) * 0.55
    note = lambda m: 440 * 2 ** ((m - 69) / 12)
    lp = butter(2, 600, "low", fs=SR, output="sos")
    roots = [57, 53, 48, 55]; arp = [0, 7, 12, 15, 12, 7, 3, 7]
    t, step = 0.0, 0
    while t < dur - 0.3:
        sl = any(a <= t < b for a, b in slow)
        s16 = (60 / 150 / 4) * (2 if sl else 1)
        if not any(a <= t < b for a, b in silences):
            root = roots[step // 16 % 4]
            if step % 4 == 0:
                add(K, t, 0.9)
            if step % 8 == 4:
                add(noise(0.18, 1200, 6000) * env(0.18, 0.001, 0.05), t, 0.45)
            if step % 2 == 0:
                add(noise(0.05, 7000) * env(0.05, 0.001, 0.015), t, 0.15, pan=0.3)
                add(sosfilt(lp, saw(note(root - 12), s16 * 2)) * env(s16 * 2, 0.003, 0.12), t, 0.45)
            add(saw(note(root + 12 + arp[step % 8]), s16) * env(s16, 0.002, 0.06), t, 0.11, pan=0.4 * math.sin(step))
        t += s16; step += 1
    for ev in events:
        kind, t0 = ev[0], ev[1]
        if kind == "impact":
            g = ev[2]
            add(K * 1.3, t0, g); add(noise(0.6, None, 900) * env(0.6, 0.002, 0.18), t0, 0.5 * g)
            add(noise(0.3, 2000, 9000) * env(0.3, 0.001, 0.06), t0, 0.25 * g)
        elif kind == "whoosh":
            d, g = ev[2], ev[3]
            x = noise(d + 0.1, 400, 4000); add(x * np.sin(np.linspace(0, np.pi, len(x))) ** 2, t0, g)
        elif kind == "riser":
            d, g = ev[2], ev[3]
            x = noise(d, 300, 6000); add(x * np.linspace(0, 1, len(x)) ** 2, t0, g)
        elif kind == "ding":
            f, g = ev[2], ev[3]
            tt = np.arange(int(0.6 * SR)) / SR
            add((np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * f * 2.01 * tt)) * np.exp(-tt * 6), t0, g)
        elif kind == "tick":
            add(noise(0.04, 2500, 7000) * env(0.04, 0.0005, 0.01), t0, ev[2])
    mix = np.stack([L, Rr], 1)
    fade = np.ones(n); fade[-int(0.5 * SR):] = np.linspace(1, 0, int(0.5 * SR))
    mix *= fade[:, None]
    mix = np.tanh(mix / (np.max(np.abs(mix)) + 1e-9) * 1.6) * 0.89
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mix * 32767).astype("<i2").tobytes())

def defi_events():
    ev = [("impact", 0.0, 1.2), ("impact", 0.3, 0.9), ("ding", 0.95, 880, 0.25), ("riser", 2.0, 1.0, 0.35),
          ("impact", 3.0, 1.0), ("impact", 3.3, 0.8), ("impact", 3.7, 0.6), ("ding", 4.1, 1320, 0.2),
          ("impact", T_PLAY, 0.8), ("ding", T_PLAY + 0.3, 990, 0.2), ("riser", T_Q - 2.0, 2.0, 0.3), ("impact", T_Q, 1.4)]
    for tc in (21.0, 22.0, 23.0):
        ev += [("impact", tc, 1.0), ("ding", tc, 1760 if tc < 23 else 2093, 0.2)]
    ev += [("riser", 23.2, 0.8, 0.3), ("impact", T_CTA, 1.1), ("ding", T_CTA + 0.3, 990, 0.25),
           ("riser", 26.0, 1.0, 0.35), ("impact", T_END, 1.4), ("impact", T_END + 0.6, 0.8), ("impact", T_END + 0.9, 1.0)]
    return ev + G.events_defi()

def sol_events():
    ev = [("impact", 0.0, 1.2), ("impact", 0.15, 0.9), ("impact", 0.45, 0.8), ("ding", 0.9, 880, 0.25),
          ("riser", 1.6, 1.0, 0.35), ("impact", R0, 1.0), ("impact", R2, 1.1), ("riser", R2 + 0.1, T_REV - R2 - 0.1, 0.4),
          ("impact", T_REV, 1.5), ("riser", 12.6, 0.8, 0.3), ("impact", T_SEND, 1.3), ("impact", T_SEND + 0.6, 0.9),
          ("impact", T_SEND + 0.9, 0.8), ("ding", T_SEND + 1.3, 1320, 0.3)]
    ev += [("ding", T_REV + 0.1 + k * 0.09, f, 0.3) for k, f in enumerate([1047, 1319, 1568, 2093])]
    return ev + G.events_sol()

# ====================================================================== SORTIE
def make_defi(out, cfg, crf=23):
    configure(cfg)
    encode(out, defi_frame, lambda p: synth(p, DUR_D, defi_events(), silences=[(T_Q - 0.05, T_Q + 0.45)]),
           int(DUR_D * FPS), configure, cfg, crf)
    return G.answer()

def make_solution(out, cfg, crf=23):
    configure(cfg)
    encode(out, sol_frame, lambda p: synth(p, DUR_S, sol_events(), silences=[(R2, T_REV)]),
           int(DUR_S * FPS), configure, cfg, crf)
    return G.answer()

if __name__ == "__main__":
    # apercu rapide : python3 spotiq_games.py JEU DIFFICULTE [graine]
    game = sys.argv[1] if len(sys.argv) > 1 else "INTRUS"
    diff = sys.argv[2] if len(sys.argv) > 2 else "MOYEN"
    seed = int(sys.argv[3]) if len(sys.argv) > 3 else 1
    cfg = dict(game=game, difficulty=diff, seed=seed, label="DÉFI #2", hook="ŒIL DE LYNX ?",
               bubble=["UN SEUL EST DIFFÉRENT…", "TU LE VOIS ?"], next=["DÉFI #3", "BIENTÔT EN LIGNE !"])
    configure(cfg)
    for tt in (4.5, 8.0, 14.0, 21.5, 25.5):
        render_defi(tt).write_to_png(f"g_{game}_d_{tt:05.2f}.png")
    for tt in (5.0, 8.0, 11.8):
        render_sol(tt).write_to_png(f"g_{game}_s_{tt:05.2f}.png")
    print(game, diff, "->", G.answer())
