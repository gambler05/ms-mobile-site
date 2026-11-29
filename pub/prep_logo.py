# Détoure le logo officiel (fond blanc extérieur -> transparent), sans toucher à l'intérieur.
import sys
from PIL import Image, ImageDraw, ImageFilter
src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB")
w, h = im.size
mask = Image.new("L", (w, h), 0)
# On marque l'extérieur par remplissage depuis les 4 coins (couleur sentinelle).
work = im.copy()
for p in [(0,0),(w-1,0),(0,h-1),(w-1,h-1)]:
    if sum(im.getpixel(p)) < 600: continue
    ImageDraw.floodfill(work, p, (255,0,255), thresh=90)
px, mp = work.load(), mask.load()
for y in range(h):
    for x in range(w):
        mp[x,y] = 0 if px[x,y] == (255,0,255) else 255
mask = mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
out = im.convert("RGBA"); out.putalpha(mask)
out = out.crop(out.getbbox())
out.save(dst); print(out.size)
