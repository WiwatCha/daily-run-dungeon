"""Cuts the hook of Reaper's scythe chain out of its own lunge painting (left blade, red glow turned to its idle green).
Puts the rendered eye + clamp on top of it (tools/blender/iron_assets.py <folder> collar).
Out: art/fx/sig/scythe.webp, blade upright, tip down. Run from the repo root: python3 tools/sig/make_scythe.py <collar.png>"""
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter
src = Image.open('art/foes/reaper_lunge.webp').convert('RGBA')
# outline of the left blade in the painting (px)
OUT = [(58, 78), (44, 150), (42, 240), (52, 340), (74, 450), (106, 560), (150, 670), (206, 780), (262, 876), (318, 972),
       (322, 960), (306, 880), (286, 812), (262, 720), (243, 640), (226, 560), (212, 470), (203, 380), (198, 300), (195, 220),
       (188, 150), (166, 104), (120, 74)]
k = 4
m = Image.new('L', (src.width * k, src.height * k), 0)
ImageDraw.Draw(m).polygon([(x * k, y * k) for x, y in OUT], fill=255)
m = m.resize(src.size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2))
r, g, b, a = src.split()
glow = ImageChops.subtract(r, g)  # only the red light, not the steel
im = Image.merge('RGBA', (ImageChops.add(g, glow.point(lambda v: v * .55)), r, b, Image.composite(a, Image.new('L', src.size, 0), m)))
im = im.crop(im.getbbox())
im = im.resize((round(im.width * .5), round(im.height * .5)), Image.LANCZOS)
col = Image.open(sys.argv[1]).convert('RGBA')
col = col.crop(col.getbbox())
col = col.resize((96, round(col.height * 96 / col.width)), Image.LANCZOS)
out = Image.new('RGBA', (im.width + 7, col.height + im.height - 16), (0, 0, 0, 0))
out.alpha_composite(im, (7, col.height - 16))
out.alpha_composite(col, (0, 0))
out.save('art/fx/sig/scythe.webp', quality=90, method=6)
print(out.size)
