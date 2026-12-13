#!/usr/bin/env python3
"""Generateur d'episodes SpotIQ : un defi + sa solution par episode, chaque melange est different.

Usage :
  python3 spotiq_generator.py                 # episodes 1 a 30
  python3 spotiq_generator.py --de 31 --a 60  # episodes 31 a 60
  python3 spotiq_generator.py --apercu 5      # images d'apercu de l'episode 5 seulement

Sorties dans episodes/ : defi_XX.mp4, solution_XX.mp4 et publications.md
(titres, legendes, hashtags et bonne reponse de chaque episode).
"""
import argparse, os, random, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import spotiq_reel as S
import spotiq_solution as SOL

CYCLE = ["FACILE", "MOYEN", "DIFFICILE", "MOYEN", "EXPERT"]
HOOKS = ["TESTE TON CERVEAU !", "CONCENTRE-TOI !", "ŒIL DE LYNX ?", "DÉFI DU JOUR !",
         "PRÊT À PERDRE ?", "TU VAS CRAQUER ?", "NE CLIGNE PAS DES YEUX !"]
BUBBLES = [["TU PENSES AVOIR DE BONS", "RÉFLEXES ? PROUVE-LE !"],
           ["SUIS BIEN LA BALLE…", "JE VAIS ALLER VITE !"],
           ["PERSONNE NE M'A BATTU", "AUJOURD'HUI. ET TOI ?"],
           ["UN SEUL REGARD SUFFIT…", "SI TU ES ATTENTIF !"],
           ["CE DÉFI EST PIÉGÉ…", "TU ES PRÊT ?"]]
EXPERT_HOOK = "MODE EXPERT !"
DIFF_EMOJI = {"FACILE": "🟢", "MOYEN": "🟡", "DIFFICILE": "🟠", "EXPERT": "🔴"}

def episode_cfg(n, prev_answer=None):
    diff = CYCLE[(n - 1) % len(CYCLE)]
    cups = S.PROFILES[diff]["cups"]
    rnd = random.Random(n * 7919)
    # on choisit une reponse differente de l'episode precedent pour rester imprevisible
    targets = [i for i in range(cups) if (i, cups) != prev_answer]
    target = rnd.choice(targets)
    base = dict(
        label=f"DÉFI #{n}", difficulty=diff,
        hook=EXPERT_HOOK if diff == "EXPERT" else HOOKS[(n - 1) % len(HOOKS)],
        bubble=BUBBLES[(n - 1) % len(BUBBLES)],
        end=["UN NOUVEAU DÉFI", "CHAQUE JOUR !"],
        next=[f"DÉFI #{n + 1}", "BIENTÔT EN LIGNE !"],
    )
    for k in range(500):
        cfg = dict(base, seed=n * 1000 + k, ball_cup=rnd.randrange(cups))
        S.configure(cfg)
        if S.ANSWER_IDX == target:
            return cfg, (S.ANSWER_IDX, cups)
    return cfg, (S.ANSWER_IDX, cups)

def textes(n, cfg):
    S.configure(cfg)
    diff, rep = cfg["difficulty"], S.ANSWER_TXT
    cups = S.N_CUPS
    choix = "gauche, centre ou droite" if cups == 3 else f"gobelet 1 à {cups}"
    d = diff.lower()
    titres = [f"Défi SpotIQ #{n} {DIFF_EMOJI[diff]} tu peux suivre la balle rouge ?",
              f"Défi #{n} : où est la balle rouge ? 🧠 niveau {d}",
              f"SpotIQ #{n} 🎯 seuls les plus attentifs trouvent"]
    legendes = [f"Défi #{n}, niveau {d} {DIFF_EMOJI[diff]} suis la balle rouge jusqu'au bout 👀 {choix} ? Donne ta réponse en commentaire, la solution arrive bientôt ! 🎯",
                f"Tu as l'œil ? 🧠 Défi #{n} ({d}) : où est la balle rouge ? {choix.capitalize()}… réponds en commentaire 👇",
                f"Concentration maximale 🔥 défi #{n}, niveau {d}. Regarde bien et dis-nous en commentaire où est la balle : {choix} ? 🎯"]
    tags = "#spotiq #defi #anime #cerveau #jeu"
    sol_leg = f"Solution du défi #{n} : {rep.lower()} ! 🎯 Tu avais trouvé ? Dis-le en commentaire 👇 le défi #{n + 1} arrive bientôt 🔥"
    return dict(
        titre=titres[n % 3], legende=f"{legendes[n % 3]} {tags}",
        sol_titre=f"SOLUTION du défi SpotIQ #{n} 🧠 tu avais trouvé ?",
        sol_legende=f"{sol_leg} #spotiq #solution #defi #anime #cerveau",
        tiktok="#spotiq #defi #anime #manga #cerveau #jeu #shorts",
        reponse=rep, diff=diff, cups=cups,
    )

def write_publications(path, rows):
    with open(path, "w", encoding="utf-8") as f:
        f.write("# SpotIQ — publications des épisodes\n\n")
        f.write("Chaque épisode : poster le **défi**, puis la **solution** 24 à 48 h plus tard.\n\n")
        f.write("| Épisode | Difficulté | Gobelets | Bonne réponse |\n|---|---|---|---|\n")
        for n, t in rows:
            f.write(f"| #{n} | {t['diff'].lower()} | {t['cups']} | **{t['reponse']}** |\n")
        for n, t in rows:
            f.write(f"\n---\n\n## Épisode #{n} — {t['diff'].lower()} — réponse : {t['reponse']}\n\n")
            f.write(f"### Défi (`defi_{n:02d}.mp4`)\n\nTitre :\n```\n{t['titre']}\n```\n")
            f.write(f"Légende Facebook / Instagram ({len(t['legende'])} caractères) :\n```\n{t['legende']}\n```\n")
            f.write(f"Hashtags TikTok / Shorts :\n```\n{t['tiktok']}\n```\n")
            f.write(f"\n### Solution (`solution_{n:02d}.mp4`)\n\nTitre :\n```\n{t['sol_titre']}\n```\n")
            f.write(f"Légende Facebook / Instagram ({len(t['sol_legende'])} caractères) :\n```\n{t['sol_legende']}\n```\n")
            f.write("Commentaire à épingler sous le défi une fois la solution publiée :\n")
            f.write(f"```\n✅ Solution : {t['reponse'].lower()} ! La vidéo solution est en ligne sur ma page 👀\n```\n")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--de", type=int, default=1)
    ap.add_argument("--a", type=int, default=30)
    ap.add_argument("--sortie", default=os.path.join(HERE, "episodes"))
    ap.add_argument("--apercu", type=int)
    ap.add_argument("--crf", type=int, default=23)
    a = ap.parse_args()
    os.makedirs(a.sortie, exist_ok=True)
    # les configs s'enchainent depuis l'episode 1 pour garder des reponses variees
    cfgs, prev = {}, None
    for n in range(1, max(a.a, a.apercu or 0) + 1):
        cfgs[n], prev = episode_cfg(n, prev)
    if a.apercu:
        n = a.apercu
        S.configure(cfgs[n])
        for t in (1.5, 5.5, 12.0, 16.5, 20.5, 25.5, 28.5):
            S.render(t).write_to_png(os.path.join(a.sortie, f"apercu_{n:02d}_defi_{t:05.2f}.png"))
        SOL.configure(cfgs[n])
        for t in (1.5, 4.0, 8.0, 11.8, 14.8):
            SOL.render(t).write_to_png(os.path.join(a.sortie, f"apercu_{n:02d}_solution_{t:05.2f}.png"))
        print("apercu episode", n, "->", S.ANSWER_TXT)
        return
    rows = [(n, textes(n, cfgs[n])) for n in range(a.de, a.a + 1)]
    write_publications(os.path.join(a.sortie, f"publications_{a.de:02d}-{a.a:02d}.md"), rows)
    for n, t in rows:
        t0 = time.time()
        S.make_video(os.path.join(a.sortie, f"defi_{n:02d}.mp4"), cfgs[n], a.crf)
        SOL.make_video(os.path.join(a.sortie, f"solution_{n:02d}.mp4"), cfgs[n], a.crf)
        print(f"episode #{n} ({t['diff']}) -> {t['reponse']}  [{time.time() - t0:.0f} s]", flush=True)

if __name__ == "__main__":
    main()
