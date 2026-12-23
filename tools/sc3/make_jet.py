#!/usr/bin/env python3
"""Flamethrower of Scarlet's gun (?sc3=1, phase 3): python3 tools/sc3/make_jet.py [out.webp]   (needs numpy numba pillow, about 1 min on 4 cores)
Same method as make_flame.py: a real fluid simulation, coloured like burning gas. A hot jet shoots left to right, hits No.37's round guard and
splits around it. Sheet art/fx/sc3/jet.webp: 20 looping frames, 2 columns x 10 rows, each 640 x 336, fire on black (drawn with 'lighter'),
muzzle at (0, 168), guard = circle at (500, 168) radius 62. Our own work, no outside source."""
import os, sys
import numpy as np
from numba import njit, prange
from PIL import Image
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', '..', 'art/fx/sc3/jet.webp')
NX, NY, OX, FW, FH = 864, 512, 96, 640, 336
N, EVERY, WARM = 20, 3, 150
VJ, BUOY, CURL, COOL, SPREAD, GUST = [float(x) for x in os.environ.get('JET', '11,.010,.018,.0072,150,.085').split(',')]
rng = np.random.default_rng(37)


@njit(parallel=True, fastmath=True, cache=True)
def advect(f, u, v, dt, out):
    ny, nx = f.shape
    for j in prange(ny):
        for i in range(nx):
            x = min(max(i - dt * u[j, i], 0.), nx - 1.001); y = min(max(j - dt * v[j, i], 0.), ny - 1.001)
            i0 = int(x); j0 = int(y); a = x - i0; b = y - j0
            out[j, i] = (f[j0, i0] * (1 - a) + f[j0, i0 + 1] * a) * (1 - b) + (f[j0 + 1, i0] * (1 - a) + f[j0 + 1, i0 + 1] * a) * b


def mac(f, u, v, A, B):
    advect(f, u, v, 1., A); advect(A, u, v, -1., B); return np.clip(A + .5 * (f - B), max(0, A.min()), A.max()).astype(np.float32)


kx = np.fft.rfftfreq(NX) * 2 * np.pi; ky = np.fft.fftfreq(NY) * 2 * np.pi; K2 = ky[:, None] ** 2 + kx[None] ** 2; K2[0, 0] = 1


def project(u, v):
    U, V = np.fft.rfft2(u), np.fft.rfft2(v); d = (kx[None] * U + ky[:, None] * V) / K2
    return np.fft.irfft2(U - kx[None] * d, (NY, NX)).astype(np.float32), np.fft.irfft2(V - ky[:, None] * d, (NY, NX)).astype(np.float32)


Y, X = np.mgrid[0:NY, 0:NX].astype(np.float32); X -= OX; Y -= NY / 2; r = np.hypot(X - 500, Y)
solid = np.clip((r - 60) / 5, 0, 1); edge = np.clip((NX - OX - 30 - X) / 90, 0, 1) * np.clip((NY / 2 - 8 - np.abs(Y)) / 50, 0, 1) * np.clip((X + OX) / 40, 0, 1)
# steady wind that carries the fire: spreads like a cone from behind the muzzle and parts around the guard (ideal flow past a cylinder)
r2 = np.maximum(r, 58) ** 2; xc = X - 500; R2 = 64 ** 2; env = np.exp(-(Y / (60 + .34 * np.clip(X, 0, None))) ** 4)
U0 = (VJ * (1 - R2 * (xc ** 2 - Y ** 2) / r2 ** 2) * (.25 + .75 * env)).astype(np.float32)
V0 = (-VJ * 2 * R2 * xc * Y / r2 ** 2 + VJ * Y / (np.clip(X, 0, None) + SPREAD) * np.clip((520 - X) / 120, .25, 1) * env).astype(np.float32)
band = np.exp(-(Y / 17) ** 4) * (np.abs(X + 6) < 14)
u = np.zeros((NY, NX), np.float32); v = u.copy(); h = u.copy(); A = u.copy(); B = u.copy(); keep = []; ph = rng.random((3, 6)) * 6.283
for s in range(WARM + EVERY * N * 2):
    flick = sum(np.sin(Y * k + s * w0 + ph[0, n]) * a for n, (k, w0, a) in enumerate(((.10, .31, .30), (.21, -.47, .26), (.37, .83, .22), (.05, 1.3, .2))))
    h = np.maximum(h, band * np.clip(.80 + flick, .12, 1)).astype(np.float32)
    v += ((GUST * np.sin(X * .040 - s * .30 + Y * .02) + GUST * np.sin(X * .085 - s * .67 - Y * .035) + GUST * .8 * np.sin(X * .15 - s * 1.2 + Y * .06)) * h - BUOY * h).astype(np.float32)
    u += (GUST * .8 * np.sin(Y * .09 + s * .4 + X * .03) * h).astype(np.float32)
    w = (np.roll(v, -1, 1) - np.roll(v, 1, 1) - np.roll(u, -1, 0) + np.roll(u, 1, 0)) * .5; m = np.abs(w)
    gx = (np.roll(m, -1, 1) - np.roll(m, 1, 1)) * .5; gy = (np.roll(m, -1, 0) - np.roll(m, 1, 0)) * .5; l = np.sqrt(gx * gx + gy * gy) + 1e-4
    u += CURL * gy / l * w; v -= CURL * gx / l * w
    u, v = project(u * edge * solid * .985, v * edge * solid * .985); a, b = u + U0, v + V0
    h = mac(h, a, b, A, B); advect(u, a, b, 1., A); advect(v, a, b, 1., B); u, v = A.copy(), B.copy()
    h = (np.clip(h - COOL * (.5 + 1.0 * np.clip(X / 560, 0, 1.4)) - .004 * h ** 3, 0, None) * np.clip((r - 56) / 5, 0, 1) * edge).astype(np.float32)
    if s >= WARM and (s - WARM) % EVERY == 0: keep.append(h[(NY - FH) // 2:(NY + FH) // 2, OX:OX + FW].copy())
print('heat', h.max(), 'speed', np.abs(u).max())
K = np.array([[0, 0, 0, 0], [.08, 30, 3, 1], [.20, 128, 17, 4], [.36, 230, 62, 9], [.54, 255, 138, 32], [.72, 255, 208, 98], [.88, 255, 244, 200], [1.2, 255, 255, 250]], np.float32)
yy, xx = np.mgrid[0:FH, 0:FW]; wake = np.clip((xx - 505) / 60, 0, 1) * np.sqrt(np.clip(1 - np.abs(yy - FH / 2) / (62 + np.clip(xx - 500, 0, None) * .25), 0, 1))   # calm air behind the guard: No.37 stands there
mask = np.clip((FW - 8 - xx) / 120, 0, 1) * (1 - np.clip(wake * 1.6, 0, 1)) * np.clip(np.minimum(yy, FH - 1 - yy) / 26, 0, 1)
rr = np.hypot(xx - 500, yy - FH / 2); near = np.clip((112 - rr) / 34, 0, 1); an = np.arctan2(yy - FH / 2, xx - 500)
def smooth(f):   # the fire is squeezed into hairlines where it bends around the guard: average a short way outwards there
    o = np.zeros_like(f)
    for k in range(-4, 5):
        q = np.maximum(rr + k * 2.2, 57); X1 = np.clip(500 + np.cos(an) * q, 0, FW - 1).astype(int); Y1 = np.clip(FH / 2 + np.sin(an) * q, 0, FH - 1).astype(int); o += f[Y1, X1]
    return f * (1 - near) + o / 9 * 1.15 * near * np.clip((rr - 58) / 8, 0, 1)
sheet = Image.new('RGB', (FW * 2, FH * N // 2))
for i in range(N):
    q = (i + .5) / N; q = q * q * (3 - 2 * q); a = keep[i + N] * (1 - q) + keep[i] * q; j = (i + 7) % N; p = (j + .5) / N; b = (keep[j + N] * (1 - p) + keep[j] * p)[::-1]
    a = np.sqrt(a ** 2 + (b * .6) ** 2) ** .92 * 1.12; a = smooth(a); c = np.dstack([np.interp(a, K[:, 0], K[:, n]) for n in (1, 2, 3)]) * mask[..., None]
    sheet.paste(Image.fromarray(c.clip(0, 255).astype(np.uint8)), (FW * (i % 2), FH * (i // 2)))
sheet.save(OUT, quality=80, method=6); print(OUT, sheet.size, os.path.getsize(OUT) // 1024, 'KB')
