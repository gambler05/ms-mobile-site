#!/usr/bin/env python3
"""SpotIQ Anime Challenge - Reel motion graphics 1080x1920, 30 s, sortie MP4 directe.

Usage : python3 spotiq_reel.py [sortie.mp4] [--preview t1,t2,...]
Dependances : pycairo, numpy, scipy, ffmpeg, polices Bangers + Anton installees.
"""
import math, os, sys, random, subprocess, tempfile, wave
from multiprocessing import Pool
import numpy as np
import cairo

W, H, FPS, DUR = 1080, 1920, 30, 30.0
NFRAMES = int(DUR * FPS)
SR = 44100

BLUE = (0.10, 0.62, 1.0)
CYAN = (0.45, 0.88, 1.0)
RED = (1.0, 0.16, 0.22)
WHITE = (1, 1, 1)
BLACK = (0, 0, 0)

# ---------------------------------------------------------------- utilitaires
def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))

def prog(t, t0, t1):
    return clamp((t - t0) / (t1 - t0)) if t1 > t0 else float(t >= t0)

def ease_out(x):
    return 1 - (1 - x) ** 3

def ease_io(x):
    return 3 * x * x - 2 * x * x * x

def back_out(x, s=2.2):
    x -= 1
    return x * x * ((s + 1) * x + s) + 1

def pop(t, t0, d=0.35):
    """echelle de type 'slam' : grand -> 1 avec rebond."""
    p = prog(t, t0, t0 + d)
    if p <= 0:
        return 0.0
    return 2.4 - 1.4 * back_out(p, 1.8)

def ellipse(ctx, x, y, rx, ry):
    ctx.save(); ctx.translate(x, y); ctx.scale(max(rx, 0.01), max(ry, 0.01))
    ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore()

def glow_stroke(ctx, color, width, alpha=1.0, layers=4):
    path = ctx.copy_path()
    for i in range(layers, 0, -1):
        ctx.new_path(); ctx.append_path(path)
        ctx.set_source_rgba(*color, alpha * 0.10 * (layers - i + 1) / layers)
        ctx.set_line_width(width * (1 + i * 1.6)); ctx.stroke()
    ctx.new_path(); ctx.append_path(path)
    ctx.set_source_rgba(*color, alpha); ctx.set_line_width(width); ctx.stroke()
    ctx.new_path(); ctx.append_path(path)
    ctx.set_source_rgba(1, 1, 1, alpha * 0.8); ctx.set_line_width(width * 0.35); ctx.stroke()

def radial_glow(ctx, x, y, r, color, alpha):
    g = cairo.RadialGradient(x, y, 0, x, y, r)
    g.add_color_stop_rgba(0, *color, alpha)
    g.add_color_stop_rgba(1, *color, 0)
    ctx.set_source(g); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.fill()

def text_path(ctx, txt, x, y, size, font="Bangers", align=0.5):
    ctx.select_font_face(font, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(size)
    ext = ctx.text_extents(txt)
    ctx.move_to(x - ext.x_advance * align, y + size * 0.36)
    ctx.text_path(txt)
    return ext.x_advance

def manga_text(ctx, txt, x, y, size, fill=WHITE, shadow=RED, scale=1.0, rot=0.0,
               alpha=1.0, font="Bangers", grad=None, stroke=None):
    if scale <= 0 or alpha <= 0:
        return
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale)
    ctx.push_group()
    sw = stroke or size * 0.16
    # ombre decalee coloree
    text_path(ctx, txt, size * 0.06, size * 0.07, size, font)
    ctx.set_source_rgb(*BLACK); ctx.set_line_width(sw); ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    ctx.stroke_preserve(); ctx.set_source_rgb(*shadow); ctx.fill()
    # texte principal
    text_path(ctx, txt, 0, 0, size, font)
    ctx.set_source_rgb(*BLACK); ctx.set_line_width(sw); ctx.stroke_preserve()
    if grad:
        g = cairo.LinearGradient(0, -size * 0.5, 0, size * 0.5)
        g.add_color_stop_rgb(0, *grad[0]); g.add_color_stop_rgb(1, *grad[1])
        ctx.set_source(g)
    else:
        ctx.set_source_rgb(*fill)
    ctx.fill()
    ctx.pop_group_to_source(); ctx.paint_with_alpha(alpha)
    ctx.restore()

def fit_size(ctx, txt, size, maxw, font="Bangers"):
    ctx.select_font_face(font); ctx.set_font_size(size)
    w = ctx.text_extents(txt).x_advance
    return size if w <= maxw else size * maxw / w

# ---------------------------------------------------------------- decor
def background(ctx, t, tint=0.0):
    g = cairo.LinearGradient(0, 0, 0, H)
    g.add_color_stop_rgb(0, 0.015, 0.02, 0.06)
    g.add_color_stop_rgb(0.55, 0.03, 0.05, 0.14)
    g.add_color_stop_rgb(1, 0.01, 0.01, 0.04)
    ctx.set_source(g); ctx.paint()
    # halos neon
    radial_glow(ctx, 140, 520, 620, BLUE, 0.30 + 0.05 * math.sin(t * 3))
    radial_glow(ctx, 960, 760, 620, RED, 0.24 + 0.05 * math.sin(t * 2.3 + 1))
    # bandes neon diagonales
    for i, (c, x0) in enumerate([(BLUE, -200), (RED, 700), (BLUE, 980)]):
        ctx.save(); ctx.translate(x0, 0); ctx.rotate(0.35 if i != 1 else -0.35)
        ctx.rectangle(0, -100, 10, 1100)
        ctx.restore()
        ctx.set_source_rgba(*c, 0.55); ctx.fill()
    # sol quadrille en perspective
    vx, vy = W / 2, 900
    ctx.set_line_width(2)
    for i in range(-12, 13):
        ctx.move_to(vx, vy); ctx.line_to(vx + i * 260, H + 50)
    off = (t * 0.9) % 1.0
    for k in range(14):
        d = (k + off) / 14.0
        yy = vy + (H - vy) * d * d
        ctx.move_to(0, yy); ctx.line_to(W, yy)
    ctx.set_source_rgba(*BLUE, 0.16); ctx.stroke()
    # particules
    rnd = random.Random(7)
    for _ in range(55):
        bx, by = rnd.uniform(0, W), rnd.uniform(0, H)
        sp, ph = rnd.uniform(20, 90), rnd.uniform(0, 6.28)
        c = BLUE if rnd.random() < 0.6 else RED
        y = (by - sp * t) % H
        x = bx + 18 * math.sin(t * 1.3 + ph)
        a = 0.35 + 0.35 * math.sin(t * 4 + ph)
        radial_glow(ctx, x, y, 9, c, a)
        ctx.set_source_rgba(1, 1, 1, a * 0.9); ctx.arc(x, y, 1.8, 0, 6.29); ctx.fill()
    if tint > 0:
        ctx.set_source_rgba(0, 0, 0, tint); ctx.paint()

def speed_lines(ctx, cx, cy, t, strength, color=WHITE, n=70, seed=0):
    if strength <= 0:
        return
    rnd = random.Random(int(t * 24) + seed * 999)
    R = 1400
    for _ in range(n):
        a = rnd.uniform(0, 2 * math.pi)
        r0 = rnd.uniform(0.42, 0.75) * R * (1.25 - 0.35 * strength)
        w = rnd.uniform(0.004, 0.012)
        ctx.move_to(cx + math.cos(a) * r0, cy + math.sin(a) * r0)
        ctx.line_to(cx + math.cos(a - w) * R, cy + math.sin(a - w) * R)
        ctx.line_to(cx + math.cos(a + w) * R, cy + math.sin(a + w) * R)
        ctx.close_path()
    ctx.set_source_rgba(*color, 0.55 * strength); ctx.fill()

def bolt_points(x0, y0, x1, y1, rnd, depth=5, jit=0.28):
    pts = [(x0, y0), (x1, y1)]
    for _ in range(depth):
        new = [pts[0]]
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            mx, my = (ax + bx) / 2, (ay + by) / 2
            L = math.hypot(bx - ax, by - ay)
            nx, ny = -(by - ay) / (L + 1e-6), (bx - ax) / (L + 1e-6)
            d = rnd.uniform(-jit, jit) * L
            new += [(mx + nx * d, my + ny * d), (bx, by)]
        pts = new
    return pts

def lightning(ctx, t, boxes, intensity):
    if intensity <= 0:
        return
    rnd = random.Random(int(t * 15))
    for i in range(6):
        if rnd.random() > 0.75:
            continue
        x0, y0, x1, y1 = boxes[rnd.randrange(len(boxes))]
        pts = bolt_points(rnd.uniform(x0, x1), rnd.uniform(y0, y1),
                          rnd.uniform(x0, x1), rnd.uniform(y0, y1), rnd)
        ctx.move_to(*pts[0])
        for p in pts[1:]:
            ctx.line_to(*p)
        glow_stroke(ctx, BLUE if i % 2 == 0 else RED, 4, intensity, 3)

def flash(ctx, a, color=WHITE):
    if a > 0:
        ctx.set_source_rgba(*color, clamp(a)); ctx.paint()

# ---------------------------------------------------------------- heros (gros plan yeux)
def eye(ctx, look, mood, blink):
    """oeil local : coin interieur x=-1, coin exterieur x=+1."""
    arch = 0.48 if mood == "serious" else 0.60
    ctx.save()
    ctx.scale(1, max(0.06, 1 - blink))
    # contour
    ctx.move_to(-1, 0.05)
    ctx.curve_to(-0.6, -arch, 0.5, -arch - 0.05, 1.0, -0.18)
    ctx.curve_to(0.75, 0.42, -0.45, 0.46, -1, 0.05)
    ctx.close_path()
    path = ctx.copy_path()
    ctx.set_source_rgb(0.97, 0.97, 1.0); ctx.fill_preserve()
    ctx.save(); ctx.clip()
    # ombre de la paupiere
    ctx.set_source_rgba(0.45, 0.5, 0.75, 0.45); ctx.rectangle(-1.2, -1, 2.4, 0.42); ctx.fill()
    ix, iy = 0.05 + look[0] * 0.38, 0.02 + look[1] * 0.12
    g = cairo.LinearGradient(0, iy - 0.6, 0, iy + 0.6)
    g.add_color_stop_rgb(0, 0.02, 0.10, 0.35)
    g.add_color_stop_rgb(0.55, 0.05, 0.45, 0.95)
    g.add_color_stop_rgb(1, 0.55, 0.92, 1.0)
    ctx.set_source(g); ellipse(ctx, ix, iy, 0.43, 0.58); ctx.fill()
    ctx.set_source_rgb(0.01, 0.03, 0.12); ctx.set_line_width(0.05); ellipse(ctx, ix, iy, 0.43, 0.58); ctx.stroke()
    # anneau lumineux
    ctx.set_source_rgba(*CYAN, 0.7); ctx.set_line_width(0.035); ellipse(ctx, ix, iy + 0.05, 0.31, 0.42); ctx.stroke()
    ctx.set_source_rgb(0.01, 0.02, 0.08); ellipse(ctx, ix, iy, 0.17, 0.27 if mood != "serious" else 0.24); ctx.fill()
    ctx.set_source_rgb(1, 1, 1); ellipse(ctx, ix - 0.15, iy - 0.22, 0.13, 0.11); ctx.fill()
    ctx.set_source_rgba(1, 1, 1, 0.9); ellipse(ctx, ix + 0.17, iy + 0.22, 0.06, 0.05); ctx.fill()
    ctx.restore()
    # trait de cils superieur epais
    ctx.new_path(); ctx.move_to(-1.05, 0.06)
    ctx.curve_to(-0.6, -arch - 0.02, 0.5, -arch - 0.07, 1.08, -0.2)
    ctx.line_to(1.28, -0.34); ctx.line_to(1.02, -0.06)
    ctx.curve_to(0.45, -arch + 0.08, -0.55, -arch + 0.12, -1.0, 0.1)
    ctx.close_path(); ctx.set_source_rgb(0.03, 0.03, 0.06); ctx.fill()
    # paupiere inferieure
    ctx.move_to(0.92, 0.05); ctx.curve_to(0.6, 0.38, -0.1, 0.44, -0.55, 0.32)
    ctx.set_line_width(0.04); ctx.set_source_rgb(0.25, 0.12, 0.12); ctx.stroke()
    # pli de la paupiere
    ctx.move_to(-0.55, -arch - 0.12); ctx.curve_to(-0.1, -arch - 0.3, 0.5, -arch - 0.28, 0.9, -arch + 0.02)
    ctx.set_line_width(0.035); ctx.set_source_rgba(0.45, 0.22, 0.2, 0.7); ctx.stroke()
    ctx.restore()
    # sourcil
    by = -0.3 if mood == "serious" else 0.0
    ctx.move_to(-1.05, -0.78 - by * -0.3 + (0.12 if mood == "serious" else 0))
    ctx.line_to(1.15, -1.18 + (0.05 if mood == "serious" else 0))
    ctx.line_to(1.0, -1.02 + (0.05 if mood == "serious" else 0))
    ctx.line_to(-1.0, -0.6 + (0.12 if mood == "serious" else 0))
    ctx.close_path(); ctx.set_source_rgb(0.03, 0.03, 0.06); ctx.fill()
    del path

def hero_panel(ctx, x, y, w, h, t, look=(0, 0), mood="determined", blink=0.0,
               slant=40, border=WHITE, alpha=1.0):
    """Cadre manga incline contenant le gros plan des yeux du heros."""
    ctx.save()
    ctx.push_group()
    ctx.move_to(x + slant, y); ctx.line_to(x + w, y); ctx.line_to(x + w - slant, y + h); ctx.line_to(x, y + h)
    ctx.close_path()
    frame = ctx.copy_path()
    ctx.save(); ctx.clip()
    # peau
    g = cairo.LinearGradient(0, y, 0, y + h)
    g.add_color_stop_rgb(0, 0.86, 0.62, 0.50)
    g.add_color_stop_rgb(0.5, 0.98, 0.80, 0.68)
    g.add_color_stop_rgb(1, 0.93, 0.70, 0.58)
    ctx.set_source(g); ctx.rectangle(x, y, w, h); ctx.fill()
    radial_glow(ctx, x + w * 0.05, y + h * 0.6, w * 0.45, BLUE, 0.35)
    radial_glow(ctx, x + w * 0.95, y + h * 0.6, w * 0.45, RED, 0.30)
    cx, cy = x + w / 2, y + h * 0.60
    es = w * 0.165
    # nez (petit trait)
    ctx.move_to(cx + es * 0.08, cy + es * 0.9); ctx.line_to(cx - es * 0.06, cy + es * 1.12)
    ctx.set_source_rgba(0.6, 0.3, 0.25, 0.6); ctx.set_line_width(es * 0.05); ctx.stroke()
    for side in (-1, 1):
        ctx.save(); ctx.translate(cx + side * w * 0.235, cy); ctx.scale(es * side * -1 * -1, es)
        if side < 0:
            ctx.scale(-1, 1)
        eye(ctx, (look[0] * (-1 if side < 0 else 1), look[1]), mood, blink)
        ctx.restore()
    # meches de cheveux noirs en pointes
    rnd = random.Random(3)
    sway = math.sin(t * 2.0) * 6
    n = 11
    for i in range(n + 1):
        bx = x - w * 0.05 + i * w * 1.1 / n
        tipx = bx + rnd.uniform(-30, 50) + sway
        tipy = y + h * rnd.uniform(0.18, 0.36)
        if abs(bx - cx) < w * 0.12:
            tipy = y + h * rnd.uniform(0.30, 0.40)
        ctx.move_to(bx - w * 0.09, y - 5); ctx.line_to(tipx, tipy); ctx.line_to(bx + w * 0.09, y - 5)
        ctx.close_path()
    ctx.rectangle(x, y - 5, w, h * 0.06)
    hg = cairo.LinearGradient(0, y, 0, y + h * 0.4)
    hg.add_color_stop_rgb(0, 0.01, 0.01, 0.03); hg.add_color_stop_rgb(1, 0.06, 0.07, 0.16)
    ctx.set_source(hg); ctx.fill()
    # reflets bleus dans les cheveux
    rnd = random.Random(5)
    for i in range(7):
        bx = x + rnd.uniform(0.05, 0.95) * w
        ctx.move_to(bx, y + h * 0.04); ctx.line_to(bx + rnd.uniform(-10, 30) + sway, y + h * rnd.uniform(0.12, 0.22))
    ctx.set_source_rgba(*BLUE, 0.55); ctx.set_line_width(5); ctx.stroke()
    # ombre portee des cheveux
    ctx.restore()
    ctx.new_path(); ctx.append_path(frame)
    ctx.set_line_width(14); ctx.set_source_rgb(*BLACK); ctx.stroke_preserve()
    ctx.set_line_width(6); ctx.set_source_rgb(*border); ctx.stroke()
    ctx.pop_group_to_source(); ctx.paint_with_alpha(alpha)
    ctx.restore()

def speech_bubble(ctx, x, y, w, h, lines, size, tail=(0, -1), scale=1.0, alpha=1.0):
    if scale <= 0 or alpha <= 0:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale)
    ctx.push_group()
    tx, ty = tail
    ellipse(ctx, 0, 0, w / 2, h / 2)
    ctx.move_to(tx * w * 0.15 - 30, ty * h * 0.3); ctx.line_to(tx * w * 0.32, ty * h * 0.85)
    ctx.line_to(tx * w * 0.15 + 30, ty * h * 0.3); ctx.close_path()
    ctx.set_source_rgb(*BLACK); ctx.set_line_width(14); ctx.stroke_preserve()
    ctx.set_source_rgb(1, 1, 1); ctx.fill()
    ellipse(ctx, 0, 0, w / 2, h / 2); ctx.set_source_rgb(1, 1, 1); ctx.fill()
    n = len(lines)
    for i, ln in enumerate(lines):
        yy = (i - (n - 1) / 2) * size * 1.05
        text_path(ctx, ln, 0, yy, size)
        ctx.set_source_rgb(0.05, 0.05, 0.1); ctx.fill()
    ctx.pop_group_to_source(); ctx.paint_with_alpha(alpha)
    ctx.restore()

# ---------------------------------------------------------------- table, gobelets, balle
SLOTS_X = [300, 540, 780]
TABLE_Y = 1180

def table(ctx):
    cx, cy, rx, ry = 540, 1215, 520, 175
    # epaisseur avant
    ctx.save()
    ctx.rectangle(cx - rx, cy, 2 * rx, 70); ctx.clip()
    ellipse(ctx, cx, cy + 60, rx, ry)
    ctx.restore()
    ctx.set_source_rgb(0.02, 0.03, 0.07); ctx.fill()
    ellipse(ctx, cx, cy + 60, rx, ry); glow_stroke(ctx, RED, 3, 0.6, 3)
    g = cairo.RadialGradient(cx - 120, cy - 60, 20, cx, cy, rx)
    g.add_color_stop_rgb(0, 0.12, 0.15, 0.30)
    g.add_color_stop_rgb(0.6, 0.04, 0.05, 0.12)
    g.add_color_stop_rgb(1, 0.01, 0.01, 0.03)
    ellipse(ctx, cx, cy, rx, ry); ctx.set_source(g); ctx.fill()
    # reflet brillant
    ctx.save(); ellipse(ctx, cx, cy, rx, ry); ctx.clip()
    ctx.move_to(cx - 380, cy - 200); ctx.line_to(cx - 260, cy - 200); ctx.line_to(cx - 60, cy + 200); ctx.line_to(cx - 180, cy + 200)
    ctx.set_source_rgba(1, 1, 1, 0.06); ctx.fill()
    ctx.restore()
    ellipse(ctx, cx, cy, rx, ry); glow_stroke(ctx, BLUE, 4, 0.9, 4)
    ellipse(ctx, cx, cy, rx * 0.86, ry * 0.82)
    ctx.set_source_rgba(*BLUE, 0.25); ctx.set_line_width(2); ctx.stroke()

def cup(ctx, x, y, s=1.0, lift=0.0, ghost=None):
    bw, tw, h = 100 * s, 66 * s, 225 * s
    ery, try_ = bw * 0.30, tw * 0.30
    if ghost is None:
        ctx.set_source_rgba(0, 0, 0, 0.55 * (1 - clamp(lift / 250) * 0.6))
        ellipse(ctx, x, y + 6, bw * 1.18 * (1 - lift / 600), ery * 1.25); ctx.fill()
    y = y - lift
    ctx.move_to(x - bw, y); ctx.line_to(x - tw, y - h); ctx.line_to(x + tw, y - h); ctx.line_to(x + bw, y)
    ctx.save(); ctx.translate(x, y); ctx.scale(bw, ery); ctx.arc(0, 0, 1, 0, math.pi); ctx.restore()
    ctx.close_path()
    if ghost is not None:
        ctx.set_source_rgba(*ghost); ctx.fill()
        return
    g = cairo.LinearGradient(x - bw, 0, x + bw, 0)
    g.add_color_stop_rgb(0, 0.01, 0.01, 0.02)
    g.add_color_stop_rgb(0.28, 0.20, 0.23, 0.34)
    g.add_color_stop_rgb(0.42, 0.08, 0.09, 0.14)
    g.add_color_stop_rgb(0.85, 0.04, 0.05, 0.09)
    g.add_color_stop_rgb(1, 0.12, 0.05, 0.08)
    ctx.set_source(g); ctx.fill_preserve()
    ctx.set_source_rgb(0, 0, 0); ctx.set_line_width(3); ctx.stroke()
    # anneaux decoratifs
    for k, yy in enumerate([0.32, 0.38]):
        ww = bw + (tw - bw) * yy
        ctx.save(); ctx.translate(x, y - h * yy); ctx.scale(ww, ww * 0.30)
        ctx.arc(0, 0, 1, 0, math.pi); ctx.restore()
        ctx.set_source_rgba(*BLUE, 0.35 if k else 0.18); ctx.set_line_width(2); ctx.stroke()
    # reflet vertical
    ctx.move_to(x - bw * 0.52, y - 8); ctx.line_to(x - tw * 0.55, y - h + 8)
    ctx.line_to(x - tw * 0.38, y - h + 8); ctx.line_to(x - bw * 0.32, y - 8); ctx.close_path()
    ctx.set_source_rgba(1, 1, 1, 0.16); ctx.fill()
    # dessus
    ellipse(ctx, x, y - h, tw, try_)
    ctx.set_source_rgb(0.10, 0.12, 0.19); ctx.fill_preserve()
    ctx.set_source_rgba(*BLUE, 0.6); ctx.set_line_width(2); ctx.stroke()
    # liseré neon bleu en bas
    ctx.save(); ctx.translate(x, y - 3); ctx.scale(bw, ery); ctx.arc(0, 0, 1, 0, math.pi); ctx.restore()
    glow_stroke(ctx, BLUE, 5 * s, 1.0, 3)

def ball(ctx, x, y, r=27, glow=1.0):
    radial_glow(ctx, x, y, r * 3.2, RED, 0.55 * glow)
    ctx.set_source_rgba(0, 0, 0, 0.5); ellipse(ctx, x, y + r * 0.9, r * 1.1, r * 0.3); ctx.fill()
    g = cairo.RadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r)
    g.add_color_stop_rgb(0, 1, 0.75, 0.75)
    g.add_color_stop_rgb(0.35, 1, 0.15, 0.2)
    g.add_color_stop_rgb(1, 0.45, 0.0, 0.05)
    ctx.set_source(g); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.fill()
    ctx.set_source_rgba(1, 1, 1, 0.9); ellipse(ctx, x - r * 0.35, y - r * 0.42, r * 0.22, r * 0.14); ctx.fill()

# ---------------------------------------------------------------- melange / configuration d'episode
T_SWAP0 = 8.7
T_END_SWAPS = 18.0
# profils de difficulte : nombre de gobelets, (phase, duree d'un echange, pause)
PROFILES = {
    "FACILE":    dict(cups=3, phases=[("LENT", 1.0, 0.15), ("MOYEN", 0.72, 0.12), ("RAPIDE", 0.52, 0.08)]),
    "MOYEN":     dict(cups=3, phases=[("LENT", 0.85, 0.12), ("MOYEN", 0.55, 0.1), ("RAPIDE", 0.32, 0.05)]),
    "DIFFICILE": dict(cups=4, phases=[("LENT", 0.75, 0.1), ("MOYEN", 0.48, 0.08), ("RAPIDE", 0.3, 0.04)]),
    "EXPERT":    dict(cups=5, phases=[("LENT", 0.62, 0.08), ("MOYEN", 0.42, 0.06), ("RAPIDE", 0.26, 0.03)]),
}
DEFAULT_CFG = dict(
    label="NIVEAU 1", difficulty=None, seed=2026, cups=3, ball_cup=1,
    hook="TESTE TON CERVEAU !", bubble=["TU PENSES AVOIR DE BONS", "RÉFLEXES ? PROUVE-LE !"],
    end=["10 NIVEAUX. 1 CERVEAU.", "À TOI DE JOUER !"],
    # reel d'origine (niveau 1) : sequence fixe
    legacy_phases=[("LENT", 0.85, 3, 0.12), ("MOYEN", 0.55, 4, 0.1), ("RAPIDE", 0.34, 5, 0.05), ("RAPIDE", 0.27, 4, 0.04)],
)
WORDS3 = ["GAUCHE", "CENTRE", "DROITE"]

def _pairs(n):
    if n == 3:
        return [(0, 1), (1, 2), (0, 2)]
    return [(a, b) for a in range(n) for b in range(a + 1, n)]

def build_swaps(cfg):
    rnd = random.Random(cfg["seed"])
    pairs = _pairs(cfg["cups"])
    swaps, last = [], None
    if cfg.get("legacy_phases"):
        t = T_SWAP0
        for name, d, n, gap in cfg["legacy_phases"]:
            for _ in range(n):
                p = rnd.choice([q for q in pairs if q != last]); last = p
                swaps.append((t, t + d, p, name)); t += d + gap
            t += 0.25
        return swaps
    phases = PROFILES[cfg["difficulty"]]["phases"]
    avail = T_END_SWAPS - T_SWAP0 - 0.25 * (len(phases) - 1)
    fracs = [0.28, 0.32, 0.40]
    plan = []
    for (name, d, gap), f in zip(phases, fracs):
        plan.append((name, d, gap, max(2, round(f * avail / (d + gap)))))
    raw = sum(n * (d + gap) for _, d, gap, n in plan) + 0.25 * (len(plan) - 1)
    k = (T_END_SWAPS - T_SWAP0) / raw          # on etire pour finir pile a 18 s
    ball_slot = cfg["ball_cup"]
    t = T_SWAP0
    for name, d, gap, n in plan:
        for _ in range(n):
            cand = [q for q in pairs if q != last]
            with_ball = [q for q in cand if ball_slot in q]
            p = rnd.choice(with_ball if (with_ball and rnd.random() < 0.55) else cand); last = p
            if ball_slot in p:
                ball_slot = p[1] if p[0] == ball_slot else p[0]
            swaps.append((t, t + d * k, p, name)); t += (d + gap) * k
        t += 0.25 * k
    return swaps

def configure(cfg=None):
    """Prepare toutes les variables globales d'un episode."""
    global CFG, N_CUPS, CUP_S, SLOTS_X, SWAPS, T_STOP, BALL_CUP, BALL_X, ANSWER_IDX, ANSWER, ANSWER_TXT
    c = dict(DEFAULT_CFG)
    if cfg:
        c.update(cfg)
        if cfg.get("difficulty"):
            c["legacy_phases"] = None
            c["cups"] = PROFILES[cfg["difficulty"]]["cups"]
    CFG = c
    N_CUPS = c["cups"]
    spacing = {3: 240, 4: 185, 5: 155}[N_CUPS]
    CUP_S = {3: 1.0, 4: 0.85, 5: 0.72}[N_CUPS]
    SLOTS_X = [540 + (i - (N_CUPS - 1) / 2) * spacing for i in range(N_CUPS)]
    BALL_CUP = c["ball_cup"] % N_CUPS
    BALL_X = SLOTS_X[BALL_CUP]
    SWAPS = build_swaps(c)
    T_STOP = SWAPS[-1][1]
    st, _ = cup_state(1e9)
    ANSWER_IDX = SLOTS_X.index(st[BALL_CUP][0])
    if N_CUPS == 3:
        ANSWER = WORDS3[ANSWER_IDX]
        ANSWER_TXT = f"{ANSWER_IDX + 1} — {ANSWER}"
    else:
        ANSWER = f"N°{ANSWER_IDX + 1}"
        ANSWER_TXT = f"GOBELET N°{ANSWER_IDX + 1}"
    return c

def cup_state(t):
    """renvoie liste (cup_id -> x, y, scale, en_mouvement), phase."""
    slot_of = list(range(N_CUPS))  # cup id -> slot
    phase = None
    moving = {}
    for (t0, t1, (a, b), name) in SWAPS:
        if t >= t1:
            ca, cb = slot_of.index(a), slot_of.index(b)
            slot_of[ca], slot_of[cb] = b, a
            phase = name
        elif t >= t0:
            p = ease_io((t - t0) / (t1 - t0))
            ca, cb = slot_of.index(a), slot_of.index(b)
            moving[ca] = (a, b, p, +1)
            moving[cb] = (b, a, p, -1)
            phase = name
            break
    out = []
    for cid in range(N_CUPS):
        if cid in moving:
            s0, s1, p, depth = moving[cid]
            x = SLOTS_X[s0] + (SLOTS_X[s1] - SLOTS_X[s0]) * p
            dist = abs(s1 - s0)
            d = math.sin(p * math.pi) * depth * (0.55 if dist == 1 else min(1.1, 0.35 + 0.25 * dist))
            out.append((x, TABLE_Y + d * 70, CUP_S * (1 + d * 0.13), True))
        else:
            out.append((SLOTS_X[slot_of[cid]], TABLE_Y, CUP_S, False))
    return out, phase

def draw_cups(ctx, t, lift_center=0.0, ball_pos=None, trails=True):
    state, _ = cup_state(t)
    if ball_pos is not None:
        ball(ctx, *ball_pos)
    order = sorted(range(N_CUPS), key=lambda i: state[i][1])
    if trails:
        for k in (3, 2, 1):
            st, _ = cup_state(t - k * 0.035)
            for i in range(N_CUPS):
                if state[i][3]:
                    col = BLUE if k % 2 else RED
                    cup(ctx, st[i][0], st[i][1], st[i][2], ghost=(*col, 0.10 * (4 - k)))
    for i in order:
        x, y, s, mv = state[i]
        cup(ctx, x, y, s, lift_center if i == BALL_CUP else 0.0)

# ---------------------------------------------------------------- HUD
def logo(ctx, x, y, size, alpha=1.0, scale=1.0):
    if scale <= 0:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale)
    ctx.push_group()
    ctx.select_font_face("Anton"); ctx.set_font_size(size)
    w1 = ctx.text_extents("Spot").x_advance
    w2 = ctx.text_extents("IQ").x_advance
    x0 = -(w1 + w2) / 2
    for txt, xx, col in (("Spot", x0, WHITE), ("IQ", x0 + w1, RED)):
        ctx.move_to(xx, size * 0.36); ctx.text_path(txt)
        ctx.set_source_rgb(*BLACK); ctx.set_line_width(size * 0.12); ctx.set_line_join(cairo.LINE_JOIN_ROUND)
        ctx.stroke_preserve(); ctx.set_source_rgb(*col); ctx.fill()
    ctx.move_to(x0, size * 0.52); ctx.line_to(x0 + w1 + w2, size * 0.52)
    glow_stroke(ctx, BLUE, size * 0.05, 1, 3)
    ctx.pop_group_to_source(); ctx.paint_with_alpha(alpha)
    ctx.restore()

def hud(ctx, t, a, bar):
    if a <= 0:
        return
    ctx.save(); ctx.translate(0, -60 * (1 - a))
    ctx.push_group()
    ctx.move_to(70, 215); ctx.line_to(1000, 215); ctx.line_to(980, 330); ctx.line_to(50, 330); ctx.close_path()
    ctx.set_source_rgba(0.02, 0.03, 0.08, 0.85); ctx.fill_preserve()
    glow_stroke(ctx, BLUE, 3, 0.9, 3)
    logo(ctx, 245, 262, 58)
    lbl = CFG["label"] + (" · " + CFG["difficulty"] if CFG.get("difficulty") else "")
    manga_text(ctx, lbl, 705, 258, fit_size(ctx, lbl, 54, 440), fill=WHITE, shadow=BLUE)
    ctx.rectangle(470, 298, 470, 14); ctx.set_source_rgba(1, 1, 1, 0.15); ctx.fill()
    ctx.rectangle(470, 298, 470 * clamp(bar), 14)
    g = cairo.LinearGradient(470, 0, 940, 0)
    g.add_color_stop_rgb(0, *BLUE); g.add_color_stop_rgb(1, *RED)
    ctx.set_source(g); ctx.fill()
    ctx.pop_group_to_source(); ctx.paint_with_alpha(a)
    ctx.restore()

def target_icon(ctx, x, y, r):
    for k, c in enumerate([RED, WHITE, RED, WHITE, RED]):
        ctx.set_source_rgb(*c); ctx.arc(x, y, r * (1 - k * 0.19), 0, 6.29); ctx.fill()
    ctx.set_source_rgb(*BLACK); ctx.set_line_width(5); ctx.arc(x, y, r, 0, 6.29); ctx.stroke()
    ctx.move_to(x + r * 1.3, y - r * 1.3); ctx.line_to(x + 4, y - 4)
    ctx.set_line_width(9); ctx.stroke()
    ctx.set_source_rgb(*CYAN); ctx.move_to(x + r * 1.3, y - r * 1.3); ctx.line_to(x + r * 1.55, y - r * 1.05)
    ctx.line_to(x + r * 1.55, y - r * 1.55); ctx.line_to(x + r * 1.05, y - r * 1.55); ctx.close_path(); ctx.fill()

def burst(ctx, x, y, r, t, color, alpha=1.0, n=14):
    rnd = random.Random(int(t * 10))
    ctx.move_to(x + r, y)
    for i in range(1, 2 * n + 1):
        a = i * math.pi / n
        rr = r if i % 2 == 0 else r * rnd.uniform(0.55, 0.7)
        ctx.line_to(x + math.cos(a) * rr, y + math.sin(a) * rr)
    ctx.close_path()
    ctx.set_source_rgba(*color, alpha); ctx.fill_preserve()
    ctx.set_source_rgba(0, 0, 0, alpha); ctx.set_line_width(8); ctx.stroke()

# ---------------------------------------------------------------- rendu d'une image
def render(t):
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    ctx = cairo.Context(surf)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    rnd = random.Random(int(t * FPS) * 17)

    # ================= SCENE 1 : HOOK 0-3 s
    if t < 3.0:
        background(ctx, t, 0.35)
        z = 1.0 + 0.35 * (1 - ease_out(prog(t, 0, 0.45))) + 0.04 * t
        sh = 10 * (1 - prog(t, 0, 0.5))
        ctx.save(); ctx.translate(W / 2 + rnd.uniform(-sh, sh), 900 + rnd.uniform(-sh, sh)); ctx.scale(z, z); ctx.translate(-W / 2, -900)
        speed_lines(ctx, W / 2, 900, t, 0.8, WHITE, 80)
        lightning(ctx, t, [(0, 520, 140, 1300), (940, 520, W, 1300), (60, 480, 1020, 560), (60, 1260, 1020, 1330)], 0.9)
        blink = max(0, 1 - abs(t - 2.05) / 0.08) if 1.95 < t < 2.15 else 0
        hero_panel(ctx, 40, 560, 1000, 700, t, look=(0.05 * math.sin(t * 5), 0), mood="determined", blink=blink)
        ctx.restore()
        s = pop(t, 0.25)
        manga_text(ctx, CFG["hook"], W / 2, 400, fit_size(ctx, CFG["hook"], 118, 900), grad=(WHITE, CYAN), shadow=RED, scale=s, rot=-0.05)
        speech_bubble(ctx, 520, 1420, 860, 250, CFG["bubble"], 58,
                      tail=(-0.1, -1), scale=back_out(prog(t, 0.95, 1.25)), alpha=1)
        flash(ctx, 1 - prog(t, 0, 0.2))
        flash(ctx, prog(t, 2.8, 3.0))
        return surf

    # ================= SCENES 2-5 : table
    tint = 0.0
    if t >= T_STOP:
        tint = 0.25 * prog(t, T_STOP, T_STOP + 0.4)
    background(ctx, t, tint)

    # camera
    zoom, shake = 1.0, 0.0
    phase = None
    if t < T_STOP:
        _, phase = cup_state(t)
        if phase == "RAPIDE":
            shake = 7
        elif phase == "MOYEN":
            shake = 2.5
    if t >= T_STOP:
        zoom = 1.0 + 0.12 * ease_out(prog(t, T_STOP, T_STOP + 0.25)) - 0.04 * prog(t, 23.6, 24.2)
        shake = 18 * (1 - prog(t, T_STOP, T_STOP + 0.35))
        for tc in (21.0, 22.0, 23.0):
            if tc <= t < tc + 0.25:
                shake = max(shake, 14 * (1 - (t - tc) / 0.25))
    if 3.0 <= t < 3.5:
        zoom = 1.0 + 0.25 * (1 - ease_out(prog(t, 3.0, 3.5)))

    cx0, cy0 = 540, 1150
    ctx.save()
    ctx.translate(cx0 + rnd.uniform(-shake, shake), cy0 + rnd.uniform(-shake, shake)); ctx.scale(zoom, zoom); ctx.translate(-cx0, -cy0)

    spd = {"LENT": 0.25, "MOYEN": 0.5, "RAPIDE": 0.95}.get(phase, 0)
    if t < T_STOP and t > T_SWAP0:
        speed_lines(ctx, cx0, cy0, t, spd, WHITE, 60, 1)
    table(ctx)

    # balle / gobelets
    ball_pos = None
    lift = 0.0
    if t < 7.0:
        # arrivee des gobelets un par un
        drops = [3.25 + 0.15 * i for i in range(N_CUPS)]
        bx = BALL_X + (1 - ease_out(prog(t, 4.0, 4.6))) * -520
        if t >= 4.0:
            ball_pos = (bx, 1290 - abs(math.sin(prog(t, 4.0, 4.6) * math.pi * 2)) * 50 * (1 - prog(t, 4.0, 4.6)))
        # gobelets qui tombent
        if ball_pos:
            ball(ctx, *ball_pos)
        for i in range(N_CUPS):
            p = prog(t, drops[i], drops[i] + 0.3)
            if p > 0:
                yoff = -700 * (1 - ease_out(p) ) if p < 1 else 0
                cup(ctx, SLOTS_X[i], TABLE_Y + yoff, CUP_S)
        # fleche manga vers la balle
        if t > 4.8:
            a = 0.5 + 0.5 * math.sin(t * 10)
            ax, ay = BALL_X, 1290
            ctx.save(); ctx.translate(ax - 95 - 12 * a, ay);
            ctx.move_to(0, 0); ctx.line_to(-50, -32); ctx.line_to(-50, -12); ctx.line_to(-110, -12)
            ctx.line_to(-110, 12); ctx.line_to(-50, 12); ctx.line_to(-50, 32); ctx.close_path()
            ctx.set_source_rgb(1, 1, 1); ctx.fill_preserve(); ctx.set_source_rgb(0, 0, 0); ctx.set_line_width(6); ctx.stroke()
            ctx.restore()
    elif t < T_SWAP0:
        # 7.0-8.7 : on souleve le gobelet du centre, la balle roule dessous
        lift = 200 * ease_out(prog(t, 7.0, 7.4)) * (1 - ease_io(prog(t, 8.0, 8.4)))
        by = 1290 + (TABLE_Y - 18 - 1290) * ease_io(prog(t, 7.4, 7.95))
        if t < 8.4:
            ball_pos = (BALL_X, by)
        draw_cups(ctx, t, lift, ball_pos, trails=False)
    else:
        draw_cups(ctx, t, 0, None, trails=t < T_STOP)
    # pulsations d'energie autour des gobelets apres l'arret
    if t >= T_STOP:
        k = prog(t, T_STOP, T_STOP + 0.5)
        ellipse(ctx, 540, TABLE_Y - 90, 420 * (0.6 + 0.4 * k), 230 * (0.6 + 0.4 * k))
        glow_stroke(ctx, RED, 4, 1 - k, 3)
    ctx.restore()

    # ---- HUD (scenes 2-4)
    if t < 24.0:
        bar = 0.1 + 0.9 * prog(t, 3.5, T_STOP)
        hud(ctx, t, ease_out(prog(t, 3.3, 3.7)) * (1 - prog(t, 23.8, 24.1)), bar)

    # ---- SCENE 2 : texte
    if 4.6 <= t < 7.2:
        a = 1 - prog(t, 6.9, 7.2)
        manga_text(ctx, "SUIS LA BALLE", W / 2, 500, 120, grad=(WHITE, CYAN), shadow=BLUE, scale=pop(t, 4.6), rot=-0.04, alpha=a)
        manga_text(ctx, "ROUGE !", W / 2, 640, 150, grad=((1, 0.6, 0.6), RED), shadow=BLUE, scale=pop(t, 4.8), rot=-0.04, alpha=a)

    # ---- SCENE 3 : yeux qui suivent + vitesse
    if 7.6 <= t < T_STOP + 0.05:
        a = ease_out(prog(t, 7.6, 8.0))
        st, _ = cup_state(t)
        look_x = (st[BALL_CUP][0] - 540) / 240
        hero_panel(ctx, 70 - 300 * (1 - a), 380, 940, 340, t, look=(look_x, 0.6), mood="determined", alpha=a)
        if phase:
            col = {"LENT": BLUE, "MOYEN": (1, 0.7, 0.1), "RAPIDE": RED}[phase]
            lbl = {"LENT": "VITESSE : LENTE", "MOYEN": "VITESSE : MOYENNE", "RAPIDE": "VITESSE : RAPIDE !!"}[phase]
            t_ph = next(s[0] for s in SWAPS if s[3] == phase)
            manga_text(ctx, lbl, W / 2, 790, 70, fill=WHITE, shadow=col, scale=pop(t, t_ph, 0.25), rot=-0.03)
        # gouttes de sueur en phase rapide
        if phase == "RAPIDE":
            ctx.move_to(905, 450); ctx.curve_to(890, 480, 885, 510, 905, 515); ctx.curve_to(925, 510, 920, 480, 905, 450)
            ctx.set_source_rgba(0.7, 0.9, 1, 0.9); ctx.fill_preserve(); ctx.set_source_rgb(0, 0, 0); ctx.set_line_width(3); ctx.stroke()

    # ---- SCENE 4 : suspense 18-24 s
    if T_STOP <= t < 24.2:
        a = ease_out(prog(t, T_STOP + 0.4, T_STOP + 0.8)) * (1 - prog(t, 23.8, 24.2))
        hero_panel(ctx, 70, 380, 940, 340, t, look=(0, 0), mood="serious", border=RED, alpha=a)
        if t >= 19.0:
            s = pop(t, 19.0)
            pulse = 1 + 0.03 * math.sin(t * 8)
            al = 1 - prog(t, 23.8, 24.2)
            manga_text(ctx, "ALORS…", W / 2, 800, 110, grad=(WHITE, CYAN), shadow=BLUE, scale=s * pulse, rot=-0.05, alpha=al)
            manga_text(ctx, "ELLE EST OÙ ?", W / 2, 925, 130, grad=((1, 0.6, 0.6), RED), shadow=BLUE, scale=pop(t, 19.25) * pulse, rot=-0.05, alpha=al)
        for i, tc in enumerate((21.0, 22.0, 23.0)):
            if tc <= t < tc + 0.95:
                p = prog(t, tc, tc + 0.95)
                col = [BLUE, RED, (1, 0.8, 0.1)][i]
                burst(ctx, W / 2, 1330, 140 * back_out(prog(t, tc, tc + 0.2)), tc, col, 1 - p * 0.6)
                manga_text(ctx, str(3 - i), W / 2, 1325, 160, fill=WHITE, shadow=BLACK, scale=pop(t, tc, 0.25), alpha=1 - p * 0.5)
                flash(ctx, 0.35 * (1 - prog(t, tc, tc + 0.12)))
        flash(ctx, 0.8 * (1 - prog(t, T_STOP, T_STOP + 0.15)))

    # ---- SCENE 5 : interaction 24-27 s
    if 24.0 <= t < 27.2:
        a = 1 - prog(t, 26.8, 27.1)
        hero_panel(ctx, 70, 220, 940, 340, t, look=(0, 0.25), mood="determined", alpha=ease_out(prog(t, 24.0, 24.3)) * a)
        speech_bubble(ctx, 540, 690, 900, 210, ["DONNE TA RÉPONSE", "EN COMMENTAIRE !"], 62, tail=(0.2, -1),
                      scale=back_out(prog(t, 24.25, 24.55)), alpha=a)
        bw2 = min(100, (SLOTS_X[1] - SLOTS_X[0]) / 2 - 8)
        for i in range(N_CUPS):
            num, lbl = str(i + 1), (WORDS3[i] if N_CUPS == 3 else "")
            s = back_out(prog(t, 24.6 + i * 0.15, 24.9 + i * 0.15))
            if s <= 0:
                continue
            x = SLOTS_X[i]
            ctx.save(); ctx.translate(x, TABLE_Y - 225 * CUP_S - 80); ctx.scale(s, s)
            ctx.push_group()
            ctx.move_to(-bw2, -70); ctx.line_to(bw2, -70); ctx.line_to(bw2, 40); ctx.line_to(14, 40); ctx.line_to(0, 62)
            ctx.line_to(-14, 40); ctx.line_to(-bw2, 40); ctx.close_path()
            ctx.set_source_rgb(0.02, 0.03, 0.08); ctx.fill_preserve()
            glow_stroke(ctx, [BLUE, RED][i % 2], 4, 1, 3)
            if lbl:
                manga_text(ctx, num, 0, -32, 58, fill=WHITE, shadow=RED)
                manga_text(ctx, lbl, 0, 12, 40, fill=CYAN, shadow=BLACK)
            else:
                manga_text(ctx, num, 0, -14, 80, fill=WHITE, shadow=RED)
            ctx.pop_group_to_source(); ctx.paint_with_alpha(a)
            ctx.restore()
        flash(ctx, 0.6 * (1 - prog(t, 24.0, 24.15)))

    # ---- FIN : carte logo 27-30 s
    if t >= 26.9:
        a = prog(t, 26.9, 27.2)
        ctx.set_source_rgba(0.01, 0.01, 0.04, 0.88 * a); ctx.paint()
        speed_lines(ctx, W / 2, 700, t, 0.7 * a, BLUE, 50, 3)
        speed_lines(ctx, W / 2, 700, t, 0.5 * a, RED, 40, 4)
        rr = 330 + 20 * math.sin(t * 6)
        ellipse(ctx, W / 2, 700, rr, rr); glow_stroke(ctx, BLUE, 6, a, 4)
        ellipse(ctx, W / 2, 700, rr * 0.86, rr * 0.86); glow_stroke(ctx, RED, 4, a, 4)
        lightning(ctx, t, [(220, 420, 860, 980)], a * 0.8)
        logo(ctx, W / 2, 680, 190, 1.0, pop(t, 27.0) )
        manga_text(ctx, CFG["end"][0], W / 2, 1150, fit_size(ctx, CFG["end"][0], 92, 940), grad=(WHITE, CYAN), shadow=BLUE, scale=pop(t, 27.6), rot=-0.03)
        manga_text(ctx, CFG["end"][1], W / 2, 1290, fit_size(ctx, CFG["end"][1], 120, 940), grad=((1, 0.6, 0.6), RED), shadow=BLUE, scale=pop(t, 28.0), rot=-0.03)
        if t > 28.3:
            target_icon(ctx, W / 2, 1430, 55 * back_out(prog(t, 28.3, 28.6)))
        flash(ctx, 0.7 * (1 - prog(t, 27.0, 27.15)))

    # scene 2 entree : flash
    if 3.0 <= t < 3.3:
        flash(ctx, 1 - prog(t, 3.0, 3.3))
    # vignette
    g = cairo.RadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75)
    g.add_color_stop_rgba(0, 0, 0, 0, 0); g.add_color_stop_rgba(1, 0, 0, 0, 0.55)
    ctx.set_source(g); ctx.paint()
    flash(ctx, prog(t, 29.6, 30.0), BLACK)
    return surf

def frame_bytes(i):
    s = render(i / FPS)
    s.flush()
    return bytes(s.get_data())

# ---------------------------------------------------------------- audio
def synth_audio(path):
    from scipy.signal import butter, sosfilt
    n = int(DUR * SR)
    L = np.zeros(n); R = np.zeros(n)
    rng = np.random.default_rng(1)
    def add(sig, t0, gain=1.0, pan=0.0):
        i0 = int(t0 * SR)
        if i0 >= n or i0 + len(sig) <= 0:
            return
        sig = sig[: n - i0]
        L[i0:i0 + len(sig)] += sig * gain * (1 - max(0, pan))
        R[i0:i0 + len(sig)] += sig * gain * (1 + min(0, pan))
    def env(length, a=0.002, d=0.2):
        tt = np.arange(int(length * SR)) / SR
        return np.minimum(tt / a, 1) * np.exp(-tt / d)
    def kick():
        tt = np.arange(int(0.35 * SR)) / SR
        f = 45 + 110 * np.exp(-tt * 30)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9)
    def noise(length, lo=None, hi=None):
        x = rng.standard_normal(int(length * SR))
        if lo and hi:
            x = sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
        elif hi:
            x = sosfilt(butter(2, hi, "low", fs=SR, output="sos"), x)
        elif lo:
            x = sosfilt(butter(2, lo, "high", fs=SR, output="sos"), x)
        return x
    def saw(freq, length):
        tt = np.arange(int(length * SR)) / SR
        out = np.zeros_like(tt)
        for k in range(1, 12):
            out += np.sin(2 * np.pi * freq * k * tt) / k
        return out * 0.55
    def note(m):
        return 440 * 2 ** ((m - 69) / 12)
    K, SN = kick(), None
    bpm = 150; beat = 60 / bpm; s16 = beat / 4
    # progression : Am F C G (anime gaming)
    roots = [57, 53, 48, 55]
    arp_iv = [0, 7, 12, 15, 12, 7, 3, 7]
    def music_on(t):
        if T_STOP - 0.05 <= t < T_STOP + 0.5:
            return 0  # silence de suspense
        return 1
    t = 0.0; step = 0
    while t < DUR - 0.3:
        bar = int(t / (beat * 4)); root = roots[bar % 4]
        intensity = 0.6 if t < 3 else (0.8 if t < T_SWAP0 else (1.0 if t < T_STOP else 0.7))
        tension = T_STOP + 0.5 <= t < 24.0
        if music_on(t):
            if step % 4 == 0 and not (tension and step % 8 == 4):
                add(K, t, 0.9)
            if step % 8 == 4 and not tension:
                add(noise(0.18, 1200, 6000) * env(0.18, 0.001, 0.05), t, 0.45)
            if not tension and (step % 2 == 0 or (T_SWAP0 < t < T_STOP and t > 13)):
                add(noise(0.05, 7000, None) * env(0.05, 0.001, 0.015), t, 0.18, pan=0.3 if step % 4 else -0.3)
            if step % 2 == 0:
                f = note(root - 12)
                add(sosfilt(butter(2, 600, "low", fs=SR, output="sos"), saw(f, s16 * 2)) * env(s16 * 2, 0.003, 0.12), t, 0.5 * intensity)
            if not tension or step % 2 == 0:
                m = root + 12 + arp_iv[step % 8]
                add(saw(note(m), s16) * env(s16, 0.002, 0.06), t, 0.13 * intensity, pan=0.4 * math.sin(step))
            if tension and step % 16 == 0:
                # pulsation grave type battement de coeur
                add(K, t, 1.0); add(K, t + 0.18, 0.7)
        t += s16; step += 1
    # effets
    def impact(t0, g=1.0):
        add(K * 1.3, t0, g)
        add(noise(0.6, None, 900) * env(0.6, 0.002, 0.18), t0, 0.5 * g)
        add(noise(0.3, 2000, 9000) * env(0.3, 0.001, 0.06), t0, 0.25 * g)
    def whoosh(t0, d, g=0.4, pan=0.0):
        x = noise(d + 0.1, 400, 4000)
        e = np.sin(np.linspace(0, np.pi, len(x))) ** 2
        add(x * e, t0, g, pan)
    def riser(t0, d, g=0.3):
        x = noise(d, 300, 6000)
        add(x * np.linspace(0, 1, len(x)) ** 2, t0, g)
    def ding(t0, f, g=0.3):
        tt = np.arange(int(0.6 * SR)) / SR
        add((np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * f * 2.01 * tt)) * np.exp(-tt * 6), t0, g)
    impact(0.0, 1.2); impact(0.3, 0.9)
    for k in range(8):
        add(noise(0.08, 2000, 8000) * env(0.08, 0.001, 0.02), 0.1 + k * 0.33 + rng.uniform(0, 0.1), 0.22, pan=rng.uniform(-0.8, 0.8))
    ding(0.95, 880, 0.25)
    riser(2.0, 1.0, 0.35); impact(3.0, 1.0)
    for d in [3.25 + 0.15 * i for i in range(N_CUPS)]:
        add(K, d + 0.28, 0.6)
        add(noise(0.12, 1500, 5000) * env(0.12, 0.001, 0.03), d + 0.28, 0.3)
    for k in range(4):
        ding(4.0 + k * 0.15, 660 + 60 * k, 0.1)
    impact(4.6, 0.8); ding(4.8, 1320, 0.2)
    whoosh(7.0, 0.4, 0.3); whoosh(7.4, 0.55, 0.2); add(K, 8.4, 0.6)
    for (t0, t1, (a, b), name) in SWAPS:
        whoosh(t0, t1 - t0, {"LENT": 0.3, "MOYEN": 0.4, "RAPIDE": 0.5}[name], pan=-0.4 if a == 0 else 0.4)
    for name in ("LENT", "MOYEN", "RAPIDE"):
        t_ph = next(s[0] for s in SWAPS if s[3] == name)
        ding(t_ph, {"LENT": 660, "MOYEN": 880, "RAPIDE": 1100}[name], 0.2)
    riser(T_STOP - 2.2, 2.2, 0.35)
    impact(T_STOP, 1.4)
    impact(19.0, 0.8); impact(19.25, 0.7)
    for tc in (21.0, 22.0, 23.0):
        impact(tc, 1.1); ding(tc, 1760 if tc < 23 else 2093, 0.2)
    riser(23.2, 0.8, 0.3)
    impact(24.0, 1.1); ding(24.3, 990, 0.25)
    for i in range(N_CUPS):
        add(noise(0.1, 1500, 6000) * env(0.1, 0.001, 0.03), 24.6 + i * 0.18, 0.35)
    riser(26.0, 1.0, 0.35); impact(27.0, 1.4); impact(27.6, 0.8); impact(28.0, 1.0); ding(28.3, 1320, 0.3)
    mix = np.stack([L, R], 1)
    fade = np.ones(n); fade[-int(0.6 * SR):] = np.linspace(1, 0, int(0.6 * SR))
    mix *= fade[:, None]
    mix = np.tanh(mix / (np.max(np.abs(mix)) + 1e-9) * 1.6) * 0.89
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mix * 32767).astype("<i2").tobytes())

# ---------------------------------------------------------------- main
def encode(out, render_fn, audio_fn, nframes, init, cfg, crf=19):
    wav = os.path.join(tempfile.mkdtemp(), "audio.wav")
    audio_fn(wav)
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgr0", "-s", f"{W}x{H}",
           "-r", str(FPS), "-i", "-", "-i", wav, "-c:v", "libx264", "-preset", "medium", "-crf", str(crf),
           "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", "-shortest", out]
    ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    with Pool(os.cpu_count(), initializer=init, initargs=(cfg,)) as pool:
        for b in pool.imap(render_fn, range(nframes), chunksize=4):
            ff.stdin.write(b)
    ff.stdin.close(); ff.wait()
    os.remove(wav)

def make_video(out, cfg=None, crf=19):
    configure(cfg)
    encode(out, frame_bytes, synth_audio, NFRAMES, configure, cfg, crf)
    return ANSWER_TXT

def main():
    args = sys.argv[1:]
    configure()
    if args and args[0] == "--preview":
        for tt in args[1].split(","):
            render(float(tt)).write_to_png(f"preview_{float(tt):05.2f}.png")
        return
    out = args[0] if args else "spotiq_anime_challenge.mp4"
    print("OK ->", out, "| bonne reponse :", make_video(out))

if __name__ == "__main__":
    main()
