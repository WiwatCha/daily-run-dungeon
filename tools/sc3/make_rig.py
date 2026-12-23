#!/usr/bin/env python3
"""Scarlet phase 3 art (?sc3=1), made from art/heroes/scarlet_full.webp: python3 tools/sc3/make_rig.py
   body.webp = Scarlet with the free arm taken off and the hole behind it filled, arm_u / arm_f = upper arm / forearm + hand,
   pad.webp = shoulder armour (drawn over the arm). The sword is rendered in 3D by tools/blender/sc3_assets.py.
   Pivots (in full-size picture pixels) are repeated in SR in proto/star-hoard/index.html."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R = os.path.join(os.path.dirname(__file__), '..', '..')
OUT = os.path.join(R, 'art/heroes/scarlet_rig')
K = .6
src = Image.open(os.path.join(R, 'art/heroes/scarlet_full.webp')).convert('RGBA')
W, H = src.size
ARM = [(764,520),(775,550),(788,580),(799,610),(801,640),(798,660),(799,700),(806,740),(811,770),(812,800),(811,813),(801,816),(797,850),(775,886),(771,905),(760,928),(754,945),(762,951),(772,949),(783,931),(790,915),(795,935),(793,960),(786,975),(781,992),(786,999),(792,999),(804,994),(850,961),(856,938),(859,922),(859,914),(856,905),(855,880),(867,874),(875,856),(880,838),(874,825),(864,818),(865,800),(873,770),(882,730),(892,690),(895,660),(893,625),(887,607),(880,612),(872,619),(866,602),(859,575),(853,545),(851,518),(845,470),(800,455),(770,462),(758,490)]
PAD = [(768,342),(785,322),(800,331),(815,329),(838,374),(839,405),(846,440),(847,470),(852,517),(835,506),(808,493),(795,498),(772,484),(775,470),(768,456),(757,440),(744,430),(751,405),(748,385),(737,375),(741,355)]

def mask(poly, soft=1.1):
    m = Image.new('L', (W * 2, H * 2), 0)
    ImageDraw.Draw(m).polygon([(x * 2, y * 2) for x, y in poly], fill=255)
    return np.asarray(m.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(soft * .5))).astype(np.float32) / 255

a = np.asarray(src).astype(np.float32)
arm, pad = mask(ARM), mask(PAD)
yy, xx = np.mgrid[0:H, 0:W]

def layer(m):
    o = a.copy(); o[..., 3] *= m
    return Image.fromarray(o.clip(0, 255).astype(np.uint8))

# body: grow the hole a little, fill hair from both sides (mirrored) and cloth from the left
hole = np.asarray(Image.fromarray((np.maximum(arm - pad, 0) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))).astype(np.float32) / 255
hole *= (1 - pad)
hole[:470] = 0
def take(sx, sy):
    sx = sx.clip(0, W - 1).astype(int); sy = sy.clip(0, H - 1).astype(int)
    return a[sy, sx]
right = take(2 * 899 - xx, yy + 6)
left = take(2 * 793 - xx, yy + 4)
wl = np.clip((840 - xx) / 60, 0, 1) * np.clip((yy - 590) / 40, 0, 1)
hair = right * (1 - wl[..., None]) + left * wl[..., None]
cloth = take(xx - 92, yy + 34)
edge = 808 + (yy - 805) * .385
cloth = cloth.copy(); cloth[..., 3] *= np.clip((edge - xx) / 3, 0, 1)
wc = np.clip((yy - 790) / 16, 0, 1)[..., None]
fill = hair * (1 - wc) + cloth * wc
h = hole[..., None]
body = a * (1 - h) + fill * h
Image.fromarray(body.clip(0, 255).astype(np.uint8)).resize((round(W * K), round(H * K)), Image.LANCZOS).save(f'{OUT}/body.webp', quality=90, method=6)

EL = 628  # elbow cut
up = arm * np.clip((EL + 26 - yy) / 18, 0, 1)
fo = arm * np.clip((yy - (EL - 34) + (xx - 838) * .35) / 6, 0, 1)
for n, m, box in (('arm_u', up, (740, 440, 910, 670)), ('arm_f', fo, (740, 570, 910, 1010)), ('pad', pad, (730, 310, 860, 530))):
    c = layer(m).crop(box)
    c.resize((round(c.width * K), round(c.height * K)), Image.LANCZOS).save(f'{OUT}/{n}.webp', quality=92, method=6)
