"""python3 tools/blender/x9_cannon_pack.py <folder of x9_cannon.py>  -> art/fx/sig/cannon.webp (the gun) + cannon_hot.webp (its light with a soft bloom, drawn on top while it charges)"""
import sys
from PIL import Image, ImageFilter, ImageChops, ImageEnhance
D = sys.argv[1]; O = 'art/fx/sig/'; W = (768, 432)
a = Image.open(D + '/body.png').convert('RGBA'); al = a.getchannel('A'); rgb = ImageEnhance.Contrast(a.convert('RGB')).enhance(1.08)
rim = al.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.8)); b = Image.new('RGBA', a.size, (9, 7, 12, 0)); b.putalpha(rim)      # thin dark line round it, like the painted foes
a = Image.merge('RGBA', (*rgb.split(), al)); b.alpha_composite(a); b.resize(W, Image.LANCZOS).save(O + 'cannon.webp', quality=90, method=6)
h = Image.open(D + '/hot.png').convert('RGB'); s = h.resize((h.width // 4, h.height // 4), Image.BILINEAR)
for r, k in ((3, .55), (9, .5)): h = ImageChops.add(h, ImageEnhance.Brightness(s.filter(ImageFilter.GaussianBlur(r))).enhance(k).resize(h.size, Image.BICUBIC))
h = h.resize((W[0] // 2, W[1] // 2), Image.LANCZOS); m = ImageChops.lighter(ImageChops.lighter(*h.split()[:2]), h.split()[2]); px = [tuple(min(255, c * 255 // v) for c in q) if v else (255, 120, 30) for q, v in zip(h.getdata(), m.getdata())]
h.putdata(px); h.putalpha(m); h.save(O + 'cannon_hot.webp', quality=84, method=6)
