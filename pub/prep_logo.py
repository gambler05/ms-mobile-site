# Détoure le logo officiel (fond blanc extérieur -> transparent) et produit :
#   assets/logo-ms-mobile.png          logo détouré, bord net
#   assets/logo-ms-mobile-contour.png  même logo avec un contour blanc + bleu (couleur du logo)
import sys, os
from PIL import Image, ImageDraw, ImageFilter
src, outdir = sys.argv[1], sys.argv[2]
BLUE = (47, 88, 166)
im = Image.open(src).convert("RGB")
w, h = im.size
work = im.copy()
for p in [(0,0),(w-1,0),(0,h-1),(w-1,h-1)]:
    if sum(im.getpixel(p)) < 600: continue
    ImageDraw.floodfill(work, p, (255,0,255), thresh=90)
mask = Image.new("L", (w, h), 255)
px, mp = work.load(), mask.load()
for y in range(h):
    for x in range(w):
        if px[x,y] == (255,0,255): mp[x,y] = 0
# bord net : on lisse la forme puis on la re-seuille (supprime les bavures JPEG), léger anticrénelage
mask = mask.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(3)).point(lambda v: 255 if v > 140 else 0).filter(ImageFilter.GaussianBlur(0.9))
logo = im.convert("RGBA"); logo.putalpha(mask)

def grow(m, r):   # dilatation arrondie de r pixels
    return m.filter(ImageFilter.GaussianBlur(r)).point(lambda v: 255 if v > 18 else 0).filter(ImageFilter.GaussianBlur(1))

pad = 50
big = Image.new("L", (w + 2*pad, h + 2*pad), 0); big.paste(mask, (pad, pad))
ring_out, ring_in = grow(big, 30), grow(big, 15)
canvas = Image.new("RGBA", big.size, (0,0,0,0))
canvas.paste(Image.new("RGBA", big.size, BLUE + (255,)), (0,0), ring_out)
canvas.paste(Image.new("RGBA", big.size, (255,255,255,255)), (0,0), ring_in)
canvas.alpha_composite(logo, (pad, pad))
logo = logo.crop(logo.getbbox()); canvas = canvas.crop(canvas.getbbox())
logo.save(os.path.join(outdir, "logo-ms-mobile.png"))
canvas.save(os.path.join(outdir, "logo-ms-mobile-contour.png"))
print(logo.size, canvas.size)
