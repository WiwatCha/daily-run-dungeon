#!/usr/bin/env python3
"""Flame licks around Scarlet's bar-sword (?sc3=1, phase 3): python3 tools/sc3/make_flame.py
One sheet, art/fx/sc3/flame.webp: 4 shapes (rows) x 12 frames of a lick's whole life (columns), cells 96 x 160, root at (48, 146), pointing up.
Drawn in flat colour steps (red, orange, yellow, white) to sit next to the cel-shaded characters. Our own work, no outside source."""
import os
import numpy as np
from PIL import Image
W, H, SS, N, V = 96, 160, 3, 12, 4
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'art/fx/sc3/flame.webp')
rng = np.random.default_rng(37)
lat = rng.random((V, 24, 12))


def noise(v, x, y):
    """smooth value noise, wraps"""
    g = lat[v]; xi, yi = np.floor(x).astype(int), np.floor(y).astype(int); fx, fy = x - xi, y - yi
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy); a = lambda i, j: g[(yi + j) % 24, (xi + i) % 12]
    return (a(0, 0) * (1 - fx) + a(1, 0) * fx) * (1 - fy) + (a(0, 1) * (1 - fx) + a(1, 1) * fx) * fy


yy, xx = np.mgrid[0:H * SS, 0:W * SS].astype(np.float32); X = (xx / SS - 48) / 48; Y = (146 - yy / SS) / 146   # Y 0 at the root, 1 at the top
sheet = Image.new('RGBA', (W * N, H * V))
for v in range(V):
    for n in range(N):
        t = (n + .5) / N
        top = (.42 + .56 * np.sin(min(1, t * 1.5) * np.pi / 2)) * (1 - .10 * v % .2)       # reaches up fast
        base = max(0, t - .45) / .55 * .72 * top                                            # then the root lets go and climbs
        q = (Y - base) / max(.05, top - base)
        fat = (.56 - .30 * t) * (.9 + .12 * (v % 2))
        prof = np.where((q > -.1) & (q < 1), np.clip(q + .1, 0, 1) ** .42 * np.clip(1 - q, 0, 1) ** .95 * 1.62, 0)
        sway = (.17 + .10 * (v % 3)) * np.sin(Y * 5.2 - t * 5.5 + v * 1.9) * np.clip(Y * 1.6, 0, 1) + (noise(v, Y * 3 + 7, Y * 0 + t * 3) - .5) * .5 * Y
        d = np.abs(X - sway) / np.maximum(1e-3, fat * prof)
        e = 1 - d + (noise(v, X * 2.6 + 5, Y * 5.5 - t * 7 + 20) - .5) * (.55 + .8 * np.clip(q, 0, 1)) - .35 * t * np.clip(q, 0, 1)
        e = np.where(prof > .02, e, -1)
        a = np.clip(e / .05 + .5, 0, 1)
        col = np.zeros((*e.shape, 3), np.float32); col[:] = (206, 22, 34)
        cool = .24 * t + .20 * np.clip(q, 0, 1)
        for th, c in ((.16, (255, 84, 24)), (.38, (255, 176, 44)), (.62, (255, 238, 150)), (.84, (255, 253, 236))):
            m = np.clip((e - th - cool) / .05 + .5, 0, 1)[..., None]; col = col * (1 - m) + np.array(c, np.float32) * m
        a = a * (1 - max(0, t - .7) / .3 * .55)
        im = np.dstack([col * a[..., None], a * 255]).reshape(H, SS, W, SS, 4).mean((1, 3)); al = im[..., 3:4] / 255
        im[..., :3] = np.where(al > 0, im[..., :3] / np.maximum(al, 1e-4), 0)
        sheet.paste(Image.fromarray(im.clip(0, 255).astype(np.uint8), 'RGBA'), (W * n, H * v))
sheet.save(OUT, quality=88, method=6); print(OUT, os.path.getsize(OUT))
