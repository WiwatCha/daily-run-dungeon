"""Cuts the hook of Reaper's scythe chain out of its own lunge painting (left blade, red glow turned to its idle green).
Out: art/fx/sig/scythe.webp, blade upright, tip down. Run from the repo root."""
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
im.save('art/fx/sig/scythe.webp', quality=90, method=6)
print(im.size)
