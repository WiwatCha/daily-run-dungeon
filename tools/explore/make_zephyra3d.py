#!/usr/bin/env python3
"""Textures of the 3D Zephyra map (tools/three/ex3d-wind.js) -> art/maps/zephyra3d/.
   python3 tools/explore/make_zephyra3d.py <folder with the Poly Haven 1k colour maps (CC0), named <asset>.jpg>
   grass  <- aerial_grass_rock   cliff <- cliff_side + rock_face_03   wall <- castle_wall_slates   thatch <- thatch_roof_angled
   cloud  = our own tileable noise (R billows, G fine detail, B slow large shapes)
   Every photo gets a painterly pass (flat strokes, fewer tones) and the colours of the painted map art/maps/zephyra.webp."""
import os, sys
import cv2, numpy as np
SRC = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../art/maps/zephyra3d'); N = 768

def paint(name, tint, sat, gain, contrast=1.0, n=N, sr=26):
    """tint = target mean colour (RGB 0-1); sat = how much of the photo's own hue is kept"""
    im = cv2.resize(cv2.imread(f'{SRC}/{name}.jpg'), (n, n), interpolation=cv2.INTER_AREA)
    p = 48; im = cv2.copyMakeBorder(im, p, p, p, p, cv2.BORDER_WRAP)          # stays tileable
    im = cv2.pyrMeanShiftFiltering(im, 7, sr)[p:-p, p:-p]
    f = im[..., ::-1].astype(np.float32) / 255; l = f @ np.float32([.3, .59, .11]); m = l.mean()
    big = cv2.GaussianBlur(cv2.copyMakeBorder(l, 200, 200, 200, 200, cv2.BORDER_WRAP), (0, 0), 90)[200:-200, 200:-200]
    l2 = np.clip((l - big * .6 - m * .4) * contrast + m, 0, 1) / m             # no big light/dark patches: they show as a grid when tiled
    hue = f / np.maximum(l[..., None], .04); mh = hue.mean((0, 1))
    return np.clip(np.float32(tint) * gain * l2[..., None] * (1 + (hue / mh - 1) * sat), 0, 1)

def save(n, a, q=84):
    cv2.imwrite(f'{OUT}/{n}.webp', (a[..., ::-1] * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])

def noise(n, beta, lo, seed):
    r = np.random.default_rng(seed); fy = np.fft.fftfreq(n)[:, None] * n; fx = np.fft.fftfreq(n)[None] * n; k = np.hypot(fx, fy)
    amp = np.where(k < lo, 0, 1 / np.maximum(k, 1) ** beta); f = np.fft.ifft2(np.fft.fft2(r.normal(size=(n, n))) * amp).real
    o = f.argsort(axis=None).argsort().reshape(n, n) / (n * n)                 # even spread of values 0-1
    return o.astype(np.float32)

save('grass', paint('aerial_grass_rock', (.40, .43, .22), .75, 1.0, 1.25))
a, b = paint('cliff_side', (.42, .36, .31), .3, 1.0, 1.5), paint('rock_face_03', (.42, .37, .33), .25, 1.0, 1.4)
save('cliff', a * .72 + b * .28)
save('wall', paint('castle_wall_slates', (.47, .48, .47), .25, 1.0, 1.25, 512))
save('thatch', paint('thatch_roof_angled', (.50, .41, .27), .2, 1.0, 1.35, 512))
def puffs(n, cells, seed):  # tileable cell noise turned over: round tops, narrow creases = cumulus
    r = np.random.default_rng(seed); q = (np.stack(np.meshgrid(np.arange(cells), np.arange(cells)), -1).reshape(-1, 2) + r.random((cells * cells, 2)) * .9) / cells
    y, x = np.mgrid[0:n, 0:n].astype(np.float32) / n; d = np.full((n, n), 9., np.float32)
    for a, b in q:
        dx = np.abs(x - a); dy = np.abs(y - b); dx = np.minimum(dx, 1 - dx); dy = np.minimum(dy, 1 - dy); d = np.minimum(d, dx * dx + dy * dy)
    return np.clip(1 - np.sqrt(d) * cells * .95, 0, 1)
def warp(a, k):  # bend the cells so no circle can be seen
    n = a.shape[0]; u = noise(n, 2.2, 2, 31) - .5; v = noise(n, 2.2, 2, 32) - .5; y, x = np.mgrid[0:n, 0:n].astype(np.float32)
    return cv2.remap(a.astype(np.float32), (x + u * k) % (n - 1), (y + v * k) % (n - 1), cv2.INTER_LINEAR)
billow = warp(puffs(512, 5, 1) * .5 + puffs(512, 11, 2) * .28 + puffs(512, 23, 3) * .15 + puffs(512, 47, 4) * .07, 60)
billow = (billow - billow.min()) / np.ptp(billow)
fine, big = noise(512, 1.9, 5, 4), noise(512, 2.9, 1, 5)
# lossless: lossy webp mixes the channels and leaves grain in the smooth ones
cv2.imwrite(f'{OUT}/cloud.webp', (np.dstack([big, fine, billow]) * 63).round().astype(np.uint8) * 4, [cv2.IMWRITE_WEBP_QUALITY, 101])
