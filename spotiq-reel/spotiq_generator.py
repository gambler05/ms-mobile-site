#!/usr/bin/env python3
"""Generateur d'episodes SpotIQ : un defi + sa solution par episode, un jeu different a chaque episode.

Jeux en rotation : gobelets, trouve l'intrus, compte vite, le bon cable, memoire flash.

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
import spotiq_games as GM

ROTATION = ["GOBELETS", "INTRUS", "COMPTE", "CHEMIN", "MEMOIRE"]
DIFF_ROT = ["FACILE", "MOYEN", "MOYEN", "DIFFICILE", "MOYEN", "EXPERT"]
GAME_TXT = {
    "INTRUS": dict(hooks=["ŒIL DE LYNX ?", "TROUVE-LE !", "UN SEUL EST DIFFÉRENT !"],
                   bubbles=[["UN SEUL EST DIFFÉRENT…", "TU LE VOIS ?"], ["MÊME MOI J'AI EU DU MAL…", "À TOI !"]]),
    "COMPTE": dict(hooks=["COMPTE VITE !", "TU SAIS COMPTER ?", "NE RATE AUCUNE BALLE !"],
                   bubbles=[["COMPTE LES BALLES ROUGES…", "SANS TE TROMPER !"], ["ÇA VA TRÈS VITE…", "CONCENTRE-TOI !"]]),
    "CHEMIN": dict(hooks=["QUEL CÂBLE ?", "TRÉSOR OU BOUM ?", "SUIS LE BON CÂBLE !"],
                   bubbles=[["UN SEUL MÈNE AU TRÉSOR…", "LES AUTRES… BOUM !"], ["NE TE TROMPE PAS…", "ÇA VA EXPLOSER !"]]),
    "MEMOIRE": dict(hooks=["MÉMOIRE DE FOU ?", "RETIENS TOUT !", "TA MÉMOIRE TIENT ?"],
                    bubbles=[["RETIENS BIEN LES COULEURS…", "JE VAIS TE PIÉGER !"], ["REGARDE UNE SEULE FOIS…", "ET RETIENS TOUT !"]]),
}

def game_of(n):
    return ROTATION[(n - 1) % len(ROTATION)], DIFF_ROT[((n - 1) // len(ROTATION)) % len(DIFF_ROT)]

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

def other_cfg(n, game, diff):
    k = (n - 1) // len(ROTATION)
    tx = GAME_TXT[game]
    return dict(game=game, difficulty=diff, seed=n * 7919 + 13, label=f"DÉFI #{n}",
                hook=tx["hooks"][k % len(tx["hooks"])], bubble=tx["bubbles"][k % len(tx["bubbles"])],
                next=[f"DÉFI #{n + 1}", "BIENTÔT EN LIGNE !"])

def episode_cfg(n, prev_answer=None, diff=None):
    diff = diff or CYCLE[(n - 1) % len(CYCLE)]
    cups = S.PROFILES[diff]["cups"]
    rnd = random.Random(n * 7919)
    # on choisit une reponse differente de l'episode precedent pour rester imprevisible
    targets = [i for i in range(cups) if (i, cups) != prev_answer]
    target = rnd.choice(targets)
    base = dict(
        label=f"DÉFI #{n}", difficulty=diff,
        hook=EXPERT_HOOK if diff == "EXPERT" else HOOKS[((n - 1) // len(ROTATION)) % len(HOOKS)],
        bubble=BUBBLES[((n - 1) // len(ROTATION)) % len(BUBBLES)],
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
    diff = cfg["difficulty"]; d = diff.lower(); e = DIFF_EMOJI[diff]
    tiktok = "#spotiq #defi #anime #manga #cerveau #jeu #shorts"
    if cfg.get("game", "GOBELETS") == "GOBELETS":
        S.configure(cfg)
        rep, cups = S.ANSWER_TXT, S.N_CUPS
        choix = "gauche, centre ou droite" if cups == 3 else f"gobelet 1 à {cups}"
        jeu = "Gobelets"
        titre = f"Défi SpotIQ #{n} {e} où est la balle rouge ?"
        leg = f"Défi #{n}, niveau {d} {e} suis la balle rouge jusqu'au bout 👀 {choix} ? Donne ta réponse en commentaire, la solution arrive bientôt ! 🎯 #spotiq #defi #anime #cerveau #jeu"
        epingle = "Vote ici 👇 1 = gauche, 2 = centre, 3 = droite" if cups == 3 else f"Vote ici 👇 donne le numéro du gobelet (1 à {cups})"
    else:
        g = GM.configure(cfg)
        rep = g.answer()
        lettres = ", ".join(c[0] for c in g.choices()) if g.choices() else ""
        jeu = {"INTRUS": "Trouve l'intrus", "COMPTE": "Compte vite", "CHEMIN": "Le bon câble", "MEMOIRE": "Mémoire flash"}[g.key]
        titre = {"INTRUS": f"Défi SpotIQ #{n} {e} trouve l'intrus en 10 secondes !",
                 "COMPTE": f"Défi SpotIQ #{n} {e} combien de balles rouges ?",
                 "CHEMIN": f"Défi SpotIQ #{n} {e} quel câble mène au trésor ?",
                 "MEMOIRE": f"Défi SpotIQ #{n} {e} ta mémoire est-elle au top ?"}[g.key]
        leg = {"INTRUS": f"Défi #{n}, niveau {d} {e} trouve l'intrus ! 👀 Un seul symbole est différent… donne la case en commentaire (ex : B3), la solution arrive bientôt 🎯 #spotiq #defi #anime #cerveau #intrus",
               "COMPTE": f"Défi #{n}, niveau {d} {e} compte vite ! 🔴 Combien de balles rouges sont passées ? {lettres}… réponds en commentaire, la solution arrive bientôt 👇 #spotiq #defi #anime #cerveau #concentration",
               "CHEMIN": f"Défi #{n}, niveau {d} {e} quel câble mène au trésor ? 💰 {lettres}… le mauvais choix fait boum 💣 réponds en commentaire 👇 #spotiq #defi #anime #cerveau #jeu",
               "MEMOIRE": f"Défi #{n}, niveau {d} {e} mémoire flash ! 🧠 Retiens bien les couleurs puis réponds à la question en commentaire 👇 la solution arrive bientôt #spotiq #defi #anime #cerveau #memoire"}[g.key]
        epingle = "Donne la case ici 👇 (lettre + chiffre, ex : B3)" if g.key == "INTRUS" else f"Vote ici 👇 {lettres} ?"
    sol_leg = f"Solution du défi #{n} : {rep.lower()} ! 🎯 Tu avais trouvé ? Dis-le en commentaire 👇 le défi #{n + 1} arrive bientôt 🔥"
    return dict(
        titre=titre, legende=leg, epingle=epingle + " Solution très bientôt ! 🎯", jeu=jeu,
        sol_titre=f"SOLUTION du défi SpotIQ #{n} 🧠 tu avais trouvé ?",
        sol_legende=f"{sol_leg} #spotiq #solution #defi #anime #cerveau",
        tiktok=tiktok, reponse=rep, diff=diff,
    )

def write_publications(path, rows):
    with open(path, "w", encoding="utf-8") as f:
        f.write("# SpotIQ — publications des épisodes\n\n")
        f.write("Chaque épisode : poster le **défi**, puis la **solution** 24 à 48 h plus tard.\n\n")
        f.write("| Épisode | Jeu | Difficulté | Bonne réponse |\n|---|---|---|---|\n")
        for n, t in rows:
            f.write(f"| #{n} | {t['jeu']} | {t['diff'].lower()} | **{t['reponse']}** |\n")
        for n, t in rows:
            f.write(f"\n---\n\n## Épisode #{n} — {t['jeu']} — {t['diff'].lower()} — réponse : {t['reponse']}\n\n")
            f.write(f"### Défi (`defi_{n:02d}.mp4`)\n\nTitre :\n```\n{t['titre']}\n```\n")
            f.write(f"Légende Facebook / Instagram ({len(t['legende'])} caractères) :\n```\n{t['legende']}\n```\n")
            f.write(f"Hashtags TikTok / Shorts :\n```\n{t['tiktok']}\n```\n")
            f.write(f"Commentaire à épingler dès la publication :\n```\n{t['epingle']}\n```\n")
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
    ap.add_argument("--garder", action="store_true", help="ne pas refaire les episodes deja presents")
    a = ap.parse_args()
    os.makedirs(a.sortie, exist_ok=True)
    # les configs s'enchainent depuis l'episode 1 pour garder des reponses variees
    cfgs, prev = {}, None
    for n in range(1, max(a.a, a.apercu or 0) + 1):
        game, diff = game_of(n)
        if game == "GOBELETS":
            cfgs[n], prev = episode_cfg(n, prev, diff)
            cfgs[n]["game"] = "GOBELETS"
        else:
            cfgs[n] = other_cfg(n, game, diff)
    if a.apercu and cfgs[a.apercu]["game"] != "GOBELETS":
        n = a.apercu; GM.configure(cfgs[n])
        for t in (4.5, 10.0, 21.5, 25.5):
            GM.render_defi(t).write_to_png(os.path.join(a.sortie, f"apercu_{n:02d}_defi_{t:05.2f}.png"))
        for t in (6.0, 11.8):
            GM.render_sol(t).write_to_png(os.path.join(a.sortie, f"apercu_{n:02d}_solution_{t:05.2f}.png"))
        print("apercu episode", n, "->", GM.G.answer())
        return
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
        fd, fs = os.path.join(a.sortie, f"defi_{n:02d}.mp4"), os.path.join(a.sortie, f"solution_{n:02d}.mp4")
        if a.garder and os.path.exists(fd) and os.path.exists(fs):
            continue
        if cfgs[n]["game"] == "GOBELETS":
            S.make_video(fd, cfgs[n], a.crf); SOL.make_video(fs, cfgs[n], a.crf)
        else:
            GM.make_defi(fd, cfgs[n], a.crf); GM.make_solution(fs, cfgs[n], a.crf)
        print(f"episode #{n} ({t['diff']}) -> {t['reponse']}  [{time.time() - t0:.0f} s]", flush=True)

if __name__ == "__main__":
    main()
