#!/usr/bin/env python3
"""Identite visuelle SpotIQ : photo de profil, couvertures et miniature du 1er reel (PNG).

Usage : python3 spotiq_branding.py [dossier_sortie]
"""
import math, os, random, sys
import cairo

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import spotiq_games as GM
from spotiq_games import rounded, color_ball
from spotiq_reel import (text_path, BLUE, CYAN, RED, WHITE, BLACK, ellipse, glow_stroke, radial_glow,
                         manga_text, fit_size, hero_panel, cup, ball, speed_lines, bolt_points)

YELLOW = (1.0, 0.82, 0.12)

def new(w, h):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h)
    c = cairo.Context(s); c.set_line_cap(cairo.LINE_CAP_ROUND)
    return s, c

def bg(ctx, w, h, seed=1, grid=True):
    g = cairo.LinearGradient(0, 0, 0, h)
    g.add_color_stop_rgb(0, 0.015, 0.02, 0.06)
    g.add_color_stop_rgb(0.6, 0.03, 0.05, 0.14)
    g.add_color_stop_rgb(1, 0.01, 0.01, 0.04)
    ctx.set_source(g); ctx.paint()
    radial_glow(ctx, w * 0.1, h * 0.35, max(w, h) * 0.55, BLUE, 0.35)
    radial_glow(ctx, w * 0.9, h * 0.6, max(w, h) * 0.55, RED, 0.28)
    if grid:
        vx, vy = w / 2, h * 0.55
        ctx.set_line_width(max(1.5, w / 700))
        for i in range(-16, 17):
            ctx.move_to(vx, vy); ctx.line_to(vx + i * w * 0.12, h + 20)
        for k in range(12):
            d = (k + 0.5) / 12
            yy = vy + (h - vy) * d * d
            ctx.move_to(0, yy); ctx.line_to(w, yy)
        ctx.set_source_rgba(*BLUE, 0.16); ctx.stroke()
    rnd = random.Random(seed)
    for _ in range(int(w * h / 22000)):
        x, y = rnd.uniform(0, w), rnd.uniform(0, h)
        c = BLUE if rnd.random() < 0.6 else RED
        radial_glow(ctx, x, y, 8, c, rnd.uniform(0.3, 0.7))
        ctx.set_source_rgba(1, 1, 1, 0.8); ctx.arc(x, y, 1.6, 0, 6.29); ctx.fill()

def wordmark(ctx, x, y, size):
    """Logo texte SpotIQ (Spot blanc, IQ rouge) avec soulignement neon."""
    ctx.save(); ctx.translate(x, y)
    ctx.select_font_face("Anton"); ctx.set_font_size(size)
    w1 = ctx.text_extents("Spot").x_advance; w2 = ctx.text_extents("IQ").x_advance
    x0 = -(w1 + w2) / 2
    for txt, xx, col in (("Spot", x0, WHITE), ("IQ", x0 + w1, RED)):
        ctx.move_to(xx + size * 0.04, size * 0.40); ctx.text_path(txt)
        ctx.set_source_rgb(*(BLUE if col == WHITE else (0.35, 0.0, 0.05))); ctx.fill()
        ctx.move_to(xx, size * 0.36); ctx.text_path(txt)
        ctx.set_source_rgb(*BLACK); ctx.set_line_width(size * 0.11); ctx.set_line_join(cairo.LINE_JOIN_ROUND)
        ctx.stroke_preserve(); ctx.set_source_rgb(*col); ctx.fill()
    ctx.move_to(x0, size * 0.55); ctx.line_to(x0 + w1 + w2, size * 0.55)
    glow_stroke(ctx, BLUE, size * 0.05, 1, 3)
    ctx.restore()
    return w1 + w2

def neon_rings(ctx, x, y, r, width):
    ellipse(ctx, x, y, r, r); glow_stroke(ctx, BLUE, width, 1, 4)
    ellipse(ctx, x, y, r * 0.88, r * 0.88); glow_stroke(ctx, RED, width * 0.7, 1, 4)

def bolts(ctx, boxes, seed, width=4):
    rnd = random.Random(seed)
    for i, (x0, y0, x1, y1) in enumerate(boxes):
        pts = bolt_points(rnd.uniform(x0, x1), rnd.uniform(y0, y1), rnd.uniform(x0, x1), rnd.uniform(y0, y1), rnd)
        ctx.move_to(*pts[0])
        for p in pts[1:]:
            ctx.line_to(*p)
        glow_stroke(ctx, BLUE if i % 2 == 0 else RED, width, 0.9, 3)

# ---------------------------------------------------------------- photo de profil
def profil(out, size=1080):
    s, ctx = new(size, size)
    bg(ctx, size, size, 3, grid=False)
    c = size / 2
    speed_lines(ctx, c, c, 0.5, 0.5, WHITE, 60, 2)
    neon_rings(ctx, c, c, size * 0.40, size * 0.012)
    # oeil stylise en fond : iris bleu + reflet, comme le heros
    ctx.save(); ctx.arc(c, c, size * 0.34, 0, 6.29); ctx.clip()
    g = cairo.RadialGradient(c, c, 0, c, c, size * 0.34)
    g.add_color_stop_rgb(0, 0.04, 0.08, 0.2); g.add_color_stop_rgb(1, 0.01, 0.02, 0.06)
    ctx.set_source(g); ctx.paint()
    ctx.restore()
    # logo empile : SPOT au-dessus, IQ geant en dessous
    manga_text(ctx, "SPOT", c, c - size * 0.13, size * 0.17, fill=WHITE, shadow=BLUE, font="Anton")
    manga_text(ctx, "IQ", c, c + size * 0.09, size * 0.30, grad=((1, 0.55, 0.55), RED), shadow=BLUE, font="Anton")
    # 4 points de couleur = plusieurs jeux
    for i, col in enumerate([BLUE, RED, (0.2, 0.85, 0.35), YELLOW]):
        x = c + (i - 1.5) * size * 0.075
        radial_glow(ctx, x, c + size * 0.295, size * 0.05, col, 0.6)
        ctx.arc(x, c + size * 0.295, size * 0.024, 0, 6.29); ctx.set_source_rgb(*col); ctx.fill()
    s.write_to_png(out)

# ---------------------------------------------------------------- icones des 5 jeux
GREEN = (0.2, 0.85, 0.35)

def game_tile(ctx, x, y, z, kind):
    """tuile neon de cote z (centree en x, y) avec l'icone du jeu et son nom."""
    rounded(ctx, x - z / 2, y - z / 2, z, z, z * 0.16)
    ctx.set_source_rgba(0.03, 0.04, 0.11, 0.95); ctx.fill_preserve()
    glow_stroke(ctx, {"GOBELETS": BLUE, "INTRUS": YELLOW, "COMPTE": RED, "CÂBLE": CYAN, "MÉMOIRE": GREEN}[kind], z * 0.025, 1, 3)
    u = z / 100
    if kind == "GOBELETS":
        ball(ctx, x + 24 * u, y + 22 * u, 7 * u, 0.8)
        for dx in (-26, 0, 26):
            cup(ctx, x + dx * u, y + 18 * u, 0.13 * u)
    elif kind == "INTRUS":
        for r in range(3):
            for col in range(3):
                txt = "Q" if (r, col) == (1, 2) else "O"
                text_path(ctx, txt, x + (col - 1) * 24 * u, y - 8 * u + (r - 1) * 22 * u, 22 * u, font="Anton")
                ctx.set_source_rgb(*(YELLOW if txt == "Q" else WHITE)); ctx.fill()
    elif kind == "COMPTE":
        for i, (dx, dy, col) in enumerate([(-22, -14, RED), (14, -4, BLUE), (-6, 16, RED)]):
            for k in (3, 2, 1):
                ctx.set_source_rgba(*col, 0.15 * (4 - k)); ctx.arc(x + (dx - k * 7) * u, y + (dy - 6) * u, 8 * u, 0, 6.29); ctx.fill()
            color_ball(ctx, x + dx * u, y + (dy - 6) * u, 9 * u, col, 0.6)
    elif kind == "CÂBLE":
        ctx.move_to(x - 30 * u, y - 30 * u); ctx.curve_to(x + 40 * u, y - 20 * u, x - 40 * u, y + 5 * u, x + 20 * u, y + 12 * u)
        ctx.set_source_rgb(*CYAN); ctx.set_line_width(5 * u); ctx.stroke()
        ctx.save(); ctx.translate(x + 20 * u, y + 20 * u); ctx.scale(0.22 * u, 0.22 * u)
        GM.Chemin.chest(None, ctx, 0, 0, 0.0, 0.0); ctx.restore()
    else:
        for i, col in enumerate([BLUE, RED, GREEN, YELLOW]):
            xx = x + (-16 if i % 2 == 0 else 16) * u; yy = y - 8 * u + (-15 if i < 2 else 15) * u
            rounded(ctx, xx - 13 * u, yy - 13 * u, 26 * u, 26 * u, 5 * u)
            k = 1.0 if i == 1 else 0.45
            ctx.set_source_rgb(col[0] * k, col[1] * k, col[2] * k); ctx.fill()
    manga_text(ctx, kind, x, y + 38 * u, 15 * u, fill=WHITE, shadow=BLACK)

GAMES5 = ["GOBELETS", "INTRUS", "COMPTE", "CÂBLE", "MÉMOIRE"]

# ---------------------------------------------------------------- couverture
def couverture(out, w, h, safe_w, canvas_h=None):
    """safe_w : largeur centrale toujours visible (mobile).
    canvas_h : hauteur totale de l'image si le contenu doit tenir dans une bande centrale (YouTube)."""
    H_ = canvas_h or h
    s, ctx = new(w, H_)
    bg(ctx, w, H_, 5)
    ctx.translate(0, (H_ - h) / 2)
    cx, cy = w / 2, h / 2
    speed_lines(ctx, cx, cy, 0.3, 0.35, WHITE, 70, 7)
    # heros a gauche, gros point d'interrogation a droite (decor)
    ph = h * 0.36; pw = ph * 1.55
    hero_panel(ctx, cx - safe_w * 0.40 - pw / 2, cy - h * 0.40, pw, ph, 0.0, look=(0.6, 0.1))
    qx = cx + safe_w * 0.42
    bolts(ctx, [(qx - h * 0.3, cy - h * 0.35, qx + h * 0.3, cy + h * 0.3)], 4, max(3, h / 200))
    ctx.save(); ctx.translate(qx, cy - h * 0.2)
    n = 18; r = h * 0.19
    ctx.move_to(r, 0)
    for k in range(1, 2 * n + 1):
        a = k * math.pi / n; rr = r if k % 2 == 0 else r * 0.68
        ctx.line_to(math.cos(a) * rr, math.sin(a) * rr)
    ctx.close_path(); ctx.set_source_rgb(*YELLOW); ctx.fill_preserve()
    ctx.set_source_rgb(*BLACK); ctx.set_line_width(h * 0.01); ctx.stroke()
    ctx.restore()
    manga_text(ctx, "?", qx, cy - h * 0.21, h * 0.22, fill=WHITE, shadow=RED, rot=0.08)
    # bloc central : logo, slogan, 5 jeux
    wordmark(ctx, cx, cy - h * 0.30, h * 0.22)
    sl = "5 JEUX. 1 CERVEAU. UN DÉFI PAR JOUR !"
    manga_text(ctx, sl, cx, cy - h * 0.04, fit_size(ctx, sl, h * 0.085, safe_w * 0.62),
               grad=(WHITE, CYAN), shadow=RED, rot=-0.02)
    z = h * 0.27; gap = z * 1.12
    for i, kind in enumerate(GAMES5):
        game_tile(ctx, cx + (i - 2) * gap, cy + h * 0.27, z, kind)
    s.write_to_png(out)

# ---------------------------------------------------------------- miniature du 1er reel
def miniature(out, num=1, diff="FACILE"):
    w, h = 1080, 1920
    s, ctx = new(w, h)
    bg(ctx, w, h, 11)
    speed_lines(ctx, w / 2, 960, 0.7, 0.75, WHITE, 90, 3)
    # contenu important dans la zone 4:5 centrale (grille Instagram) : y 285 -> 1635
    manga_text(ctx, f"DÉFI #{num}", w / 2, 380, 120, fill=WHITE, shadow=BLUE, rot=-0.04)
    manga_text(ctx, "OÙ EST LA", w / 2, 540, 150, grad=(WHITE, CYAN), shadow=RED, rot=-0.05)
    manga_text(ctx, "BALLE ROUGE ?", w / 2, 700, 150, grad=((1, 0.6, 0.6), RED), shadow=BLUE, rot=-0.05)
    hero_panel(ctx, 90, 800, 900, 320, 0.0, look=(0.0, 0.7), border=RED)
    # gobelets
    ellipse(ctx, 540, 1400, 520, 170)
    ctx.set_source_rgba(0.04, 0.05, 0.12, 0.95); ctx.fill_preserve(); glow_stroke(ctx, BLUE, 4, 1, 3)
    for i, x in enumerate((300, 540, 780)):
        cup(ctx, x, 1400, 1.0)
        burst_r = 62
        ctx.save(); ctx.translate(x, 1120)
        ctx.move_to(burst_r, 0)
        for k in range(1, 25):
            a = k * math.pi / 12; rr = burst_r if k % 2 == 0 else burst_r * 0.68
            ctx.line_to(math.cos(a) * rr, math.sin(a) * rr)
        ctx.close_path(); ctx.set_source_rgb(*YELLOW); ctx.fill_preserve()
        ctx.set_source_rgb(*BLACK); ctx.set_line_width(6); ctx.stroke()
        ctx.restore()
        manga_text(ctx, str(i + 1), x, 1118, 70, fill=WHITE, shadow=RED)
    ball(ctx, 540, 1505, 30, 1.4)
    # badge difficulte + logo
    col = {"FACILE": (0.2, 0.85, 0.35), "MOYEN": YELLOW, "DIFFICILE": (1, 0.55, 0.1), "EXPERT": RED}[diff]
    ctx.move_to(330, 1555); ctx.line_to(770, 1555); ctx.line_to(750, 1625); ctx.line_to(310, 1625); ctx.close_path()
    ctx.set_source_rgba(0.02, 0.03, 0.08, 0.92); ctx.fill_preserve(); glow_stroke(ctx, col, 4, 1, 3)
    manga_text(ctx, f"NIVEAU {diff}", 540, 1588, 52, fill=col, shadow=BLACK)
    wordmark(ctx, 540, 200, 90)
    s.write_to_png(out)

def miniature_solution(out, num=1, slot=2, label="3 — DROITE"):
    """Miniature de la video solution d'un episode gobelets : le bon gobelet est souleve."""
    w, h = 1080, 1920
    s, ctx = new(w, h)
    bg(ctx, w, h, 13)
    speed_lines(ctx, w / 2, 960, 0.7, 0.75, WHITE, 90, 3)
    wordmark(ctx, 540, 200, 90)
    manga_text(ctx, "SOLUTION", w / 2, 400, 170, grad=((1, 0.6, 0.6), RED), shadow=BLUE, rot=-0.05)
    manga_text(ctx, f"DU DÉFI #{num}", w / 2, 560, 110, grad=(WHITE, CYAN), shadow=RED, rot=-0.05)
    manga_text(ctx, "TU AVAIS TROUVÉ ?", w / 2, 690, 80, fill=YELLOW, shadow=BLACK, rot=-0.03)
    # gobelets : le bon est souleve, la balle apparait
    ellipse(ctx, 540, 1400, 520, 170)
    ctx.set_source_rgba(0.04, 0.05, 0.12, 0.95); ctx.fill_preserve(); glow_stroke(ctx, BLUE, 4, 1, 3)
    xs = (300, 540, 780)
    radial_glow(ctx, xs[slot], 1370, 260, YELLOW, 0.45)
    ball(ctx, xs[slot], 1382, 30, 1.6)
    for i, x in enumerate(xs):
        cup(ctx, x, 1400, 1.0, 150 if i == slot else 0.0)
    # eclat + reponse
    x = xs[slot]
    ctx.save(); ctx.translate(540, 860)
    n, r = 18, 290
    ctx.move_to(r, 0)
    for k in range(1, 2 * n + 1):
        a = k * math.pi / n; rr = r if k % 2 == 0 else r * 0.7
        ctx.line_to(math.cos(a) * rr * 1.15, math.sin(a) * rr * 0.5)
    ctx.close_path(); ctx.set_source_rgb(*YELLOW); ctx.fill_preserve()
    ctx.set_source_rgb(*BLACK); ctx.set_line_width(8); ctx.stroke()
    ctx.restore()
    manga_text(ctx, label + " !", 540, 860, fit_size(ctx, label + " !", 120, 640), grad=((1, 0.6, 0.6), RED), shadow=BLUE, rot=-0.05)
    # fleche vers la balle
    ctx.save(); ctx.translate(x - 48, 1382)
    ctx.move_to(0, 0); ctx.line_to(-50, -32); ctx.line_to(-50, -12); ctx.line_to(-110, -12)
    ctx.line_to(-110, 12); ctx.line_to(-50, 12); ctx.line_to(-50, 32); ctx.close_path()
    ctx.set_source_rgb(1, 1, 1); ctx.fill_preserve(); ctx.set_source_rgb(0, 0, 0); ctx.set_line_width(6); ctx.stroke()
    ctx.restore()
    s.write_to_png(out)

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "branding")
    os.makedirs(out, exist_ok=True)
    profil(os.path.join(out, "photo_profil_1080.png"))
    couverture(os.path.join(out, "couverture_facebook_1640x624.png"), 1640, 624, 1230)
    couverture(os.path.join(out, "banniere_youtube_2560x1440.png"), 2560, 423, 1546, canvas_h=1440)
    miniature(os.path.join(out, "miniature_defi_01.png"))
    miniature_solution(os.path.join(out, "miniature_solution_01.png"))
    print("OK ->", out)
