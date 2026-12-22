#!/usr/bin/env python3
"""Red Machine map art: full-height body without the arms/cannons (legs included) + one whole picture for cards and the 2D map.
   python3 tools/explore/make_rm.py <concept 1024x1024 RGBA png>      (the fight's own parts: art/foes/red_machine/{g0,g1,f0,f1}.webp)"""
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../art/foes/red_machine/')
im = Image.open(sys.argv[1]).convert('RGBA'); a = np.array(im).astype(np.float32); rgb, al = a[..., :3], a[..., 3] / 255
def poly(p, b=1.2):
    m = Image.new('L', (1024, 1024)); ImageDraw.Draw(m).polygon([tuple(q) for q in p], fill=255)
    return np.array(m.filter(ImageFilter.GaussianBlur(b))) / 255
# paint out the scribble on the chest plate with the plate next to it (same as the fight art)
k = poly([(598, 262), (638, 250), (642, 276), (604, 286)], 2)[..., None]
sh = np.array(Image.fromarray(np.roll(rgb, (-30, 4), (0, 1)).astype('uint8')).filter(ImageFilter.GaussianBlur(3))).astype(np.float32); rgb = rgb * (1 - k) + sh * k
# drop the grey floor shadow: everything low, dark and colourless that is not a boot
yy, xx = np.mgrid[0:1024, 0:1024]; boots = np.maximum(poly([(268, 880), (423, 880), (423, 958), (384, 960), (354, 980), (268, 979)], .8), poly([(613, 880), (768, 880), (771, 979), (688, 980), (652, 962), (613, 960)], .8))
al = np.where(yy > 925, al * boots, al)
def save(n, m, box, q=88):
    Image.fromarray(np.dstack([rgb, m * 255]).clip(0, 255).astype('uint8')).crop(box).save(D + n + '.webp', quality=q, method=6)
g0 = [(350, 40), (420, 40), (446, 128), (404, 176), (384, 122), (350, 100)]
f0 = [(140, 320), (236, 326), (238, 356), (262, 350), (300, 356), (334, 372), (334, 500), (300, 560), (320, 700), (150, 700)]
cut = np.zeros((1024, 1024))
for p in (g0, f0):
    for q in (p, [(1026 - x, y) for x, y in p]): cut = np.maximum(cut, poly(q))
from scipy import ndimage as nd
body = al * (1 - cut); lb, _ = nd.label(body > .3); n = np.bincount(lb.ravel()); n[0] = 0; body = body * nd.binary_dilation(lb == n.argmax(), iterations=2)  # no loose slivers
save('stand', body, (200, 36, 836, 990)); save('full', al, (150, 36, 886, 990), 84)
