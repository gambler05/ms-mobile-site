#!/usr/bin/env python3
"""SpotIQ - Reel SOLUTION du niveau 1 (1080x1920, 16 s), sortie MP4 directe.

Rejoue le melange du reel principal en "vision X" (balle visible a travers les
gobelets), ralentit la phase rapide puis revele la bonne reponse.
Usage : python3 spotiq_solution.py [sortie.mp4] [--preview t1,t2,...]
"""
import math, os, sys, random, subprocess, tempfile, wave
from multiprocessing import Pool
import numpy as np
import cairo

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from spotiq_reel import (fit_size, W, H, FPS, SR, BLUE, CYAN, RED, WHITE, BLACK, clamp, prog, ease_out,
                         ease_io, back_out, pop, ellipse, glow_stroke, radial_glow, manga_text,
                         background, speed_lines, lightning, flash, hero_panel, speech_bubble,
                         table, cup, ball, cup_state, logo, burst, target_icon, T_SWAP0, TABLE_Y,
                         encode)
import spotiq_reel as S

DUR = 16.0
NFRAMES = int(DUR * FPS)
YELLOW = (1.0, 0.82, 0.12)
R0 = 2.6                                   # debut du replay
SPEED_A = 2.5                              # acceleration du debut du replay
R2_TARGET = 10.2                           # fin du replay

def configure(cfg=None):
    """Prepare l'episode (melange identique au defi) et le remappage du temps."""
    global SOL, ANS_X, T_FAST, SPEED_B, R1, R2, T_REVEAL
    S.configure(cfg)
    c = S.CFG
    SOL = dict(title="DU NIVEAU 1 !", next=["NIVEAU 2", "ENCORE PLUS RAPIDE !"])
    if c.get("difficulty"):
        SOL = dict(title=f"DU {c['label']} !", next=c.get("next", ["DEMAIN", "NOUVEAU DÉFI !"]))
    ANS_X = S.SLOTS_X[S.ANSWER_IDX]
    T_FAST = next(sw[0] for sw in S.SWAPS if sw[3] == "RAPIDE") - 0.1
    R1 = R0 + (T_FAST - T_SWAP0) / SPEED_A
    SPEED_B = min(0.8, (S.T_STOP - T_FAST) / (R2_TARGET - R1))   # ralenti
    R2 = R1 + (S.T_STOP - T_FAST) / SPEED_B
    T_REVEAL = R2 + 0.5

def orig_time(t):
    if t < R1:
        return T_SWAP0 + (t - R0) * SPEED_A
    return min(S.T_STOP, T_FAST + (t - R1) * SPEED_B)

# ---------------------------------------------------------------- confettis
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
        c = rnd.choice([BLUE, RED, WHITE, YELLOW, CYAN])
        ctx.save(); ctx.translate(x, y); ctx.rotate(dt * rnd.uniform(3, 9))
        ctx.scale(1, abs(math.cos(dt * rnd.uniform(4, 10))) + 0.15)
        ctx.rectangle(-9, -5, 18, 10); ctx.set_source_rgb(*c); ctx.fill()
        ctx.restore()

def chip(ctx, txt, x, y, col, alpha=1.0, scale=1.0):
    if scale <= 0:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale)
    ctx.push_group()
    ctx.select_font_face("Bangers"); ctx.set_font_size(54)
    w = ctx.text_extents(txt).x_advance + 70
    ctx.move_to(-w / 2 + 18, -42); ctx.line_to(w / 2, -42); ctx.line_to(w / 2 - 18, 42); ctx.line_to(-w / 2, 42)
    ctx.close_path(); ctx.set_source_rgba(0.02, 0.03, 0.08, 0.9); ctx.fill_preserve()
    glow_stroke(ctx, col, 4, 1, 3)
    manga_text(ctx, txt, 0, -2, 54, fill=WHITE, shadow=col)
    ctx.pop_group_to_source(); ctx.paint_with_alpha(alpha)
    ctx.restore()

# ---------------------------------------------------------------- rendu
def render(t):
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    ctx = cairo.Context(surf)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    rnd = random.Random(int(t * FPS) * 31)

    # ===== HOOK 0 - 2.6 s
    if t < R0:
        background(ctx, t, 0.35)
        z = 1.0 + 0.3 * (1 - ease_out(prog(t, 0, 0.4)))
        ctx.save(); ctx.translate(W / 2, 900); ctx.scale(z, z); ctx.translate(-W / 2, -900)
        speed_lines(ctx, W / 2, 900, t, 0.8, WHITE, 80)
        lightning(ctx, t, [(0, 600, 140, 1250), (940, 600, W, 1250)], 0.9)
        hero_panel(ctx, 40, 640, 1000, 560, t, look=(0, 0.1))
        ctx.restore()
        manga_text(ctx, "SOLUTION", W / 2, 360, 170, grad=((1, 0.6, 0.6), RED), shadow=BLUE, scale=pop(t, 0.15), rot=-0.05)
        manga_text(ctx, SOL["title"], W / 2, 520, fit_size(ctx, SOL["title"], 100, 940), grad=(WHITE, CYAN), shadow=RED, scale=pop(t, 0.45), rot=-0.05)
        speech_bubble(ctx, 540, 1370, 860, 220, ["TU AVAIS TROUVÉ ?", "ON REGARDE ENSEMBLE !"], 60,
                      tail=(-0.1, -1), scale=back_out(prog(t, 0.9, 1.2)))
        flash(ctx, 1 - prog(t, 0, 0.2))
        flash(ctx, prog(t, 2.4, 2.6))
        return surf

    background(ctx, t, 0.0)
    replay = t < R2 + 0.05
    tt = orig_time(t) if replay else S.T_STOP
    slow = R1 <= t < R2
    shake = 0.0
    if T_REVEAL <= t < T_REVEAL + 0.3:
        shake = 14 * (1 - prog(t, T_REVEAL, T_REVEAL + 0.3))
    zoom = 1.0 + 0.25 * (1 - ease_out(prog(t, R0, R0 + 0.5)))
    ctx.save()
    ctx.translate(540 + rnd.uniform(-shake, shake), 1150 + rnd.uniform(-shake, shake)); ctx.scale(zoom, zoom); ctx.translate(-540, -1150)
    if replay and tt < S.T_STOP:
        _, ph = cup_state(tt)
        speed_lines(ctx, 540, 1150, t, {"LENT": 0.2, "MOYEN": 0.4, "RAPIDE": 0.6}.get(ph, 0), WHITE, 50, 1)
    table(ctx)

    state, _ = cup_state(tt)
    bx, by = state[S.BALL_CUP][0], state[S.BALL_CUP][1] - 22 * state[S.BALL_CUP][2]
    xray = replay or t < T_REVEAL
    lift = 140 * S.CUP_S * ease_out(prog(t, T_REVEAL, T_REVEAL + 0.35))
    # balle (dessinee avant les gobelets pour l'effet transparent)
    ball(ctx, bx, by, 27 * state[S.BALL_CUP][2], 1.3 if xray else 1.0)
    order = sorted(range(S.N_CUPS), key=lambda i: state[i][1])
    if xray:
        # trainees
        for k in (3, 2, 1):
            st, _ = cup_state(tt - k * 0.035 * (SPEED_B if slow else 1))
            for i in range(S.N_CUPS):
                if state[i][3]:
                    cup(ctx, st[i][0], st[i][1], st[i][2], ghost=(*(RED if i == S.BALL_CUP else BLUE), 0.08 * (4 - k)))
        ctx.push_group()
        for i in order:
            x, y, s, _ = state[i]
            cup(ctx, x, y, s)
        ctx.pop_group_to_source(); ctx.paint_with_alpha(0.5)
        # contour rouge du bon gobelet
        x, y, s, _ = state[S.BALL_CUP]
        bw, tw, h = 100 * s, 66 * s, 225 * s
        ctx.move_to(x - bw, y); ctx.line_to(x - tw, y - h); ctx.line_to(x + tw, y - h); ctx.line_to(x + bw, y)
        glow_stroke(ctx, RED, 4, 0.8 + 0.2 * math.sin(t * 12), 3)
    else:
        for i in order:
            x, y, s, _ = state[i]
            cup(ctx, x, y, s, lift if i == S.BALL_CUP else 0.0)
        if t >= T_REVEAL + 0.2:
            k = prog(t, T_REVEAL + 0.2, T_REVEAL + 0.8)
            ellipse(ctx, ANS_X, TABLE_Y - 20, 90 + 200 * k, 40 + 90 * k)
            glow_stroke(ctx, YELLOW, 6, 1 - k, 3)
    ctx.restore()

    # ===== textes du replay
    if t < R2 + 0.3:
        a = ease_out(prog(t, R0, R0 + 0.3)) * (1 - prog(t, R2, R2 + 0.3))
        chip(ctx, "REPLAY · VISION X", W / 2, 300, BLUE, a, back_out(prog(t, R0, R0 + 0.3)))
        st, _ = cup_state(tt)
        look_x = (st[S.BALL_CUP][0] - 540) / 240
        hero_panel(ctx, 70, 400, 940, 340, t, look=(look_x, 0.6), alpha=a)
        if slow:
            blink = 0.5 + 0.5 * math.sin(t * 9)
            chip(ctx, "RALENTI", W / 2, 820, RED, a * (0.6 + 0.4 * blink), pop(t, R1, 0.25))
            ctx.set_source_rgba(*RED, a * blink); ctx.arc(W / 2 - 150, 820, 12, 0, 6.29); ctx.fill()
        else:
            manga_text(ctx, "SUIS LA BALLE !", W / 2, 820, 80, fill=WHITE, shadow=RED, alpha=a, scale=pop(t, R0 + 0.2, 0.3))

    # ===== stop puis revelation
    if R2 <= t < T_REVEAL + 0.1:
        manga_text(ctx, "ELLE EST SOUS…", W / 2, 640, 120, grad=(WHITE, CYAN), shadow=BLUE, scale=pop(t, R2 + 0.1), rot=-0.04)
    if t >= T_REVEAL:
        burst(ctx, W / 2, 560, 330 * back_out(prog(t, T_REVEAL, T_REVEAL + 0.25)), 1.0, YELLOW, 0.9 * (1 - 0.4 * prog(t, 14.0, 14.4)), 18)
        manga_text(ctx, S.ANSWER_TXT + " !", W / 2, 520, fit_size(ctx, S.ANSWER_TXT + " !", 150, 960), grad=((1, 0.6, 0.6), RED), shadow=BLUE,
                   scale=pop(t, T_REVEAL + 0.05) * (1 + 0.03 * math.sin(t * 8)), rot=-0.05)
        manga_text(ctx, "BONNE RÉPONSE", W / 2, 680, 80, fill=WHITE, shadow=BLACK, scale=pop(t, T_REVEAL + 0.3))
        confetti(ctx, t, T_REVEAL + 0.05)
        flash(ctx, 0.7 * (1 - prog(t, T_REVEAL, T_REVEAL + 0.15)), YELLOW)

    # ===== carte de fin 13.4 - 16 s
    T_END = 13.4
    if t >= T_END:
        a = prog(t, T_END, T_END + 0.3)
        ctx.set_source_rgba(0.01, 0.01, 0.04, 0.97 * a); ctx.paint()
        speed_lines(ctx, W / 2, 700, t, 0.7 * a, BLUE, 50, 3)
        speed_lines(ctx, W / 2, 700, t, 0.5 * a, RED, 40, 4)
        rr = 320 + 20 * math.sin(t * 6)
        ellipse(ctx, W / 2, 700, rr, rr); glow_stroke(ctx, BLUE, 6, a, 4)
        ellipse(ctx, W / 2, 700, rr * 0.86, rr * 0.86); glow_stroke(ctx, RED, 4, a, 4)
        logo(ctx, W / 2, 680, 190, 1.0, pop(t, T_END + 0.1))
        manga_text(ctx, "BRAVO AUX GAGNANTS !", W / 2, 290, 80, fill=YELLOW, shadow=RED, scale=pop(t, T_END + 0.3), rot=-0.03)
        manga_text(ctx, SOL["next"][0], W / 2, 1140, fit_size(ctx, SOL["next"][0], 140, 940), grad=((1, 0.6, 0.6), RED), shadow=BLUE, scale=pop(t, T_END + 0.6), rot=-0.04)
        manga_text(ctx, SOL["next"][1], W / 2, 1280, fit_size(ctx, SOL["next"][1], 84, 940), grad=(WHITE, CYAN), shadow=RED, scale=pop(t, T_END + 0.9), rot=-0.03)
        manga_text(ctx, "ABONNE-TOI POUR JOUER", W / 2, 1410, 62, fill=WHITE, shadow=BLUE, scale=pop(t, T_END + 1.3))
        flash(ctx, 0.7 * (1 - prog(t, T_END, T_END + 0.15)))

    if R0 <= t < R0 + 0.3:
        flash(ctx, 1 - prog(t, R0, R0 + 0.3))
    g = cairo.RadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75)
    g.add_color_stop_rgba(0, 0, 0, 0, 0); g.add_color_stop_rgba(1, 0, 0, 0, 0.55)
    ctx.set_source(g); ctx.paint()
    flash(ctx, prog(t, DUR - 0.4, DUR), BLACK)
    return surf

def frame_bytes(i):
    s = render(i / FPS); s.flush()
    return bytes(s.get_data())

# ---------------------------------------------------------------- audio
def synth_audio(path):
    from scipy.signal import butter, sosfilt
    n = int(DUR * SR)
    L = np.zeros(n); R = np.zeros(n)
    rng = np.random.default_rng(4)
    def add(sig, t0, gain=1.0, pan=0.0):
        i0 = int(t0 * SR)
        if i0 >= n:
            return
        sig = sig[: n - i0]
        L[i0:i0 + len(sig)] += sig * gain * (1 - max(0, pan))
        R[i0:i0 + len(sig)] += sig * gain * (1 + min(0, pan))
    def env(length, a=0.002, d=0.2):
        tt = np.arange(int(length * SR)) / SR
        return np.minimum(tt / a, 1) * np.exp(-tt / d)
    tt = np.arange(int(0.35 * SR)) / SR
    K = np.sin(2 * np.pi * np.cumsum(45 + 110 * np.exp(-tt * 30)) / SR) * np.exp(-tt * 9)
    def noise(length, lo=None, hi=None):
        x = rng.standard_normal(int(length * SR))
        if lo and hi:
            return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
        if hi:
            return sosfilt(butter(2, hi, "low", fs=SR, output="sos"), x)
        return sosfilt(butter(2, lo, "high", fs=SR, output="sos"), x)
    def saw(freq, length):
        tt = np.arange(int(length * SR)) / SR
        return sum(np.sin(2 * np.pi * freq * k * tt) / k for k in range(1, 12)) * 0.55
    note = lambda m: 440 * 2 ** ((m - 69) / 12)
    def impact(t0, g=1.0):
        add(K * 1.3, t0, g); add(noise(0.6, None, 900) * env(0.6, 0.002, 0.18), t0, 0.5 * g)
        add(noise(0.3, 2000, 9000) * env(0.3, 0.001, 0.06), t0, 0.25 * g)
    def whoosh(t0, d, g=0.4, pan=0.0):
        x = noise(d + 0.1, 400, 4000); add(x * np.sin(np.linspace(0, np.pi, len(x))) ** 2, t0, g, pan)
    def riser(t0, d, g=0.3):
        x = noise(d, 300, 6000); add(x * np.linspace(0, 1, len(x)) ** 2, t0, g)
    def ding(t0, f, g=0.3):
        tt = np.arange(int(0.6 * SR)) / SR
        add((np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * f * 2.01 * tt)) * np.exp(-tt * 6), t0, g)
    # musique : meme theme, en demi-tempo pendant le ralenti
    roots = [57, 53, 48, 55]; arp = [0, 7, 12, 15, 12, 7, 3, 7]
    t, step = 0.0, 0
    while t < DUR - 0.3:
        slow = R1 <= t < R2
        s16 = (60 / 150 / 4) * (2 if slow else 1)
        silent = R2 <= t < T_REVEAL
        root = roots[step // 16 % 4]
        if not silent:
            if step % 4 == 0:
                add(K, t, 0.9)
            if step % 8 == 4:
                add(noise(0.18, 1200, 6000) * env(0.18, 0.001, 0.05), t, 0.45)
            if step % 2 == 0:
                add(noise(0.05, 7000) * env(0.05, 0.001, 0.015), t, 0.15, pan=0.3)
                add(sosfilt(butter(2, 600, "low", fs=SR, output="sos"), saw(note(root - 12), s16 * 2)) * env(s16 * 2, 0.003, 0.12), t, 0.45)
            add(saw(note(root + 12 + arp[step % 8]), s16) * env(s16, 0.002, 0.06 * (2 if slow else 1)), t, 0.12, pan=0.4 * math.sin(step))
        t += s16; step += 1
    impact(0.0, 1.2); impact(0.15, 0.9); impact(0.45, 0.8); ding(0.9, 880, 0.25)
    riser(1.6, 1.0, 0.35); impact(R0, 1.0)
    for (t0, t1, (a, b), name) in S.SWAPS:
        r0 = R0 + (t0 - T_SWAP0) / SPEED_A if t0 < T_FAST else R1 + (t0 - T_FAST) / SPEED_B
        r1 = R0 + (t1 - T_SWAP0) / SPEED_A if t1 <= T_FAST else R1 + (t1 - T_FAST) / SPEED_B
        whoosh(r0, max(0.1, r1 - r0), 0.35, pan=-0.4 if a == 0 else 0.4)
    ding(R1, 660, 0.25); ding(R1 + 0.12, 495, 0.2)
    impact(R2, 1.2); riser(R2 + 0.1, T_REVEAL - R2 - 0.1, 0.4)
    impact(T_REVEAL, 1.5)
    for k, f in enumerate([1047, 1319, 1568, 2093]):
        ding(T_REVEAL + 0.1 + k * 0.09, f, 0.3)
    add(noise(1.5, 3000, 9000) * env(1.5, 0.05, 0.5), T_REVEAL, 0.15)  # applaudissements stylises
    riser(12.6, 0.8, 0.3); impact(13.4, 1.3); impact(14.0, 0.9); impact(14.3, 0.8); ding(14.7, 1320, 0.3)
    mix = np.stack([L, R], 1)
    fade = np.ones(n); fade[-int(0.5 * SR):] = np.linspace(1, 0, int(0.5 * SR))
    mix *= fade[:, None]
    mix = np.tanh(mix / (np.max(np.abs(mix)) + 1e-9) * 1.6) * 0.89
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mix * 32767).astype("<i2").tobytes())

def make_video(out, cfg=None, crf=19):
    configure(cfg)
    encode(out, frame_bytes, synth_audio, NFRAMES, configure, cfg, crf)
    return S.ANSWER_TXT

def main():
    args = sys.argv[1:]
    configure()
    if args and args[0] == "--preview":
        for tt in args[1].split(","):
            render(float(tt)).write_to_png(f"sol_{float(tt):05.2f}.png")
        return
    out = args[0] if args else "spotiq_solution_niveau1.mp4"
    print("OK ->", out, "| reponse :", make_video(out))

if __name__ == "__main__":
    main()
