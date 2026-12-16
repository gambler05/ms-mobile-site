#!/usr/bin/env python3
"""Génère marque/logo.svg et marque/logo-clair.svg : logo vectoriel, lettres vectorisées
(aucune police requise pour l'ouvrir dans Illustrator, Figma, Canva ou un navigateur).

Mêmes proportions que le composant <Logo> de src/systeme/gabarits.tsx.
Dépendance (seulement pour régénérer) : pip3 install fonttools
"""
import os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
POLICE = os.path.join(RACINE, "node_modules/@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-800-normal.woff")
ROUGE, CREME, ENCRE = "#E5383B", "#F4EBDD", "#0A0D18"
FIL = "M 20 150 C 90 150 120 150 150 118 C 175 90 160 52 130 56 C 98 60 98 112 140 132 C 200 160 300 156 420 156 L 700 156"


def lettres(texte="FIL ROUGE", x=190.0, y=128.0, taille=104.0, espacement=-3.0):
    police = TTFont(POLICE)
    echelle = taille / police["head"].unitsPerEm
    glyphes = police.getGlyphSet()
    cmap = police.getBestCmap()
    chemins = []
    for car in texte:
        nom = cmap[ord(car)]
        stylo = SVGPathPen(glyphes)
        # Repère de la police : y vers le haut ; SVG : y vers le bas.
        glyphes[nom].draw(TransformPen(stylo, (echelle, 0, 0, -echelle, x, y)))
        d = stylo.getCommands()
        if d:
            chemins.append(d)
        x += glyphes[nom].width * echelle + espacement
    return " ".join(chemins)


def svg(couleur_texte, fond=None):
    rect = f'<rect width="720" height="200" fill="{fond}"/>' if fond else ""
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 200" width="1440" height="400">'
        "<title>FIL ROUGE</title>"
        f"{rect}"
        f'<path d="{FIL}" fill="none" stroke="{ROUGE}" stroke-width="11" stroke-linecap="round"/>'
        f'<circle cx="700" cy="156" r="10" fill="{ROUGE}"/>'
        f'<path d="{lettres()}" fill="{couleur_texte}"/>'
        "</svg>\n"
    )


if __name__ == "__main__":
    dossier = os.path.join(RACINE, "marque")
    os.makedirs(dossier, exist_ok=True)
    # logo.svg : texte crème, fond transparent (pour fonds sombres) ; logo-clair.svg : texte encre (fonds clairs).
    for nom, couleur in (("logo.svg", CREME), ("logo-clair.svg", ENCRE)):
        with open(os.path.join(dossier, nom), "w") as f:
            f.write(svg(couleur))
        print("✔ marque/" + nom)
