#!/usr/bin/env python3
"""Pack the art of the 3-phase Scarlet fight (?sc3=1): python3 tools/sc3/pack.py <frames from tools/blender/sc3_assets.py> <Kenney particle-pack folder>"""
import sys, os
import numpy as np
from PIL import Image
FR, KEN = sys.argv[1:3]
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'art/fx/sc3')
for n in ('steel', 'life'):
    o = Image.new('RGBA', (1440, 210 * 12))
    for i in range(12): o.paste(Image.open(f'{FR}/{n}_{i:02d}.png').convert('RGBA'), (0, 210 * i))
    o.save(f'{OUT}/sword_{n}.webp', quality=84, method=6)
o = Image.new('RGBA', (160 * 16, 160 * 3))
for r in range(3):
    for i in range(16): o.paste(Image.open(f'{FR}/rock{r}_{i:02d}.png').convert('RGBA').resize((160, 160), Image.LANCZOS), (160 * i, 160 * r))
o.save(f'{OUT}/rocks.webp', quality=84, method=6)
# floor of phase 1 (darkened: bullets must read on it), shaft wall of phase 2 (tiles vertically, broken inner edge)
f = Image.open(f'{FR}/floor.png').convert('RGB'); a = np.asarray(f).astype(np.float32); Image.fromarray((a * (.72, .62, .66)).clip(0, 255).astype(np.uint8)).save(f'{OUT}/floor.webp', quality=78, method=6)
w = np.asarray(Image.open(f'{FR}/wall.png').convert('RGB').crop((0, 0, 420, 1024))); y = np.arange(1024) / 1024 * 2 * np.pi
e = 330 + 34 * np.sin(y * 2 + .6) + 22 * np.sin(y * 5 + 2) + 11 * np.sin(y * 13) + 6 * np.sin(y * 29 + 1); x = np.arange(420)[None]; d = e[:, None] - x
al = (np.clip(d / 3, 0, 1) * 255).astype(np.uint8); rim = np.exp(-np.clip(d, 0, None) / 26)[..., None]; w = (w * (1 - .55 * rim) + rim ** 3 * np.array([255, 96, 22]) * .75).clip(0, 255).astype(np.uint8)
Image.fromarray(np.dstack([w, al])).save(f'{OUT}/wall.webp', quality=80, method=6)
# Kenney particles: white-on-alpha, tinted by the fight. One row: flame x3, slash x2, spark x2, smoke
pick = ['flame_01', 'flame_03', 'flame_05', 'slash_02', 'slash_03', 'spark_05', 'spark_06', 'smoke_07']
o = Image.new('RGBA', (256 * len(pick), 256))
root = next(os.path.join(d, '') for d, _, f in os.walk(KEN) if 'flame_01.png' in f and 'Black' in d and 'Rotated' not in d)
for i, p in enumerate(pick):
    a = np.asarray(Image.open(root + p + '.png').convert('L').resize((256, 256), Image.LANCZOS))
    o.paste(Image.fromarray(np.dstack([np.full_like(a, 255)] * 3 + [a])), (256 * i, 0))
o.save(f'{OUT}/parts.webp', quality=86, method=6)
