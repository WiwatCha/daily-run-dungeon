#!/usr/bin/env python3
"""Fire of Scarlet's bar-sword (?sc3=1, phase 3): python3 tools/sc3/make_flame.py [out.webp]   (needs numpy numba pillow, about 2 min on 4 cores)
A real fluid simulation: gas heated along a line (the blade) rises, swirls and cools; the heat is then coloured like burning gas.
Sheet art/fx/sc3/flame.webp: 24 looping frames, 2 columns x 12 rows, each 640 x 224, fire on black (drawn with 'lighter'), root line 14 px above the
bottom edge, seamless left to right. Our own work, no outside source."""
import os, sys
import numpy as np
from numba import njit, prange
from PIL import Image
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', '..', 'art/fx/sc3/flame.webp')
NX, NY, VIS = 960, 512, 336      # simulated; the top part is only room for the smoke to leave
N, FW, FH, EVERY, WARM = 24, 640, 224, 4, 260
V0, U0, BUOY, CURL, COOL = [float(x) for x in os.environ.get('FIRE', '2.2,.95,.085,.022,.0062').split(',')]   # air stream up / to the tip, lift, swirl, cooling
rng = np.random.default_rng(37)


@njit(parallel=True, fastmath=True, cache=True)
def advect(f, u, v, dt, out):
    ny, nx = f.shape
    for j in prange(ny):
        for i in range(nx):
            x = i - dt * u[j, i]; y = min(max(j - dt * v[j, i], 0.), ny - 1.001)
            i0 = int(np.floor(x)); j0 = int(y); a = x - i0; b = y - j0; i0 %= nx; i1 = (i0 + 1) % nx
            out[j, i] = (f[j0, i0] * (1 - a) + f[j0, i1] * a) * (1 - b) + (f[j0 + 1, i0] * (1 - a) + f[j0 + 1, i1] * a) * b


def mac(f, u, v, dt, A, B):      # MacCormack: keeps the thin curls that plain advection blurs away
    advect(f, u, v, dt, A); advect(A, u, v, -dt, B); r = A + .5 * (f - B); lo, hi = f.min(), f.max(); return np.clip(r, lo, hi).astype(np.float32)


kx = np.fft.rfftfreq(NX) * 2 * np.pi; ky = np.fft.fftfreq(NY) * 2 * np.pi; K2 = ky[:, None] ** 2 + kx[None] ** 2; K2[0, 0] = 1


def project(u, v):
    U, V = np.fft.rfft2(u), np.fft.rfft2(v); d = (kx[None] * U + ky[:, None] * V) / K2
    return np.fft.irfft2(U - kx[None] * d, (NY, NX)).astype(np.float32), np.fft.irfft2(V - ky[:, None] * d, (NY, NX)).astype(np.float32)


def ring(n, k, seed):            # smooth random line, seamless
    r = np.random.default_rng(seed); s = np.zeros(n); x = np.arange(n) / n * 2 * np.pi
    for q in range(1, k): s += np.sin(x * q + r.random() * 6.283) * r.random()
    return s / np.abs(s).max()


X = np.arange(NX); Y = np.arange(NY, dtype=np.float32)[:, None]; ROOT = 21
line = np.exp(-((Y - ROOT) / 6) ** 2)
u = np.zeros((NY, NX), np.float32); v = u.copy(); h = u.copy(); A = u.copy(); B = u.copy(); keep = []
sponge = np.clip((NY - 40 - Y) / 120, 0, 1); floor = np.clip(Y / 10, 0, 1)
L1, L2, L3 = ring(NX, 14, 1), ring(NX, 30, 2), ring(NX, 60, 3)
x0 = X / NX * 2 * np.pi
for s in range(WARM + EVERY * N * 2):
    # burning patches that wander along the blade and flicker: each one grows its own tongue
    src = .50 + .34 * np.roll(L1, int(s * .9)) + .45 * np.roll(L2, int(-s * .7)) * np.cos(s * .05) + .38 * np.roll(L3, int(s * 1.6)) * np.sin(s * .13 + 1)
    h = np.maximum(h, line * np.clip(src, 0, 1)[None].astype(np.float32))
    v += BUOY * h
    u += (.10 * np.sin(x0 * 9 + s * .11) * np.exp(-((Y - 60) / 50) ** 2) + .07 * np.sin(x0 * 17 - s * .17 + Y * .05) * np.exp(-((Y - 120) / 90) ** 2)).astype(np.float32)   # gusts
    w = (np.roll(v, -1, 1) - np.roll(v, 1, 1) - np.roll(u, -1, 0) + np.roll(u, 1, 0)) * .5; m = np.abs(w)
    gx = (np.roll(m, -1, 1) - np.roll(m, 1, 1)) * .5; gy = (np.roll(m, -1, 0) - np.roll(m, 1, 0)) * .5; l = np.sqrt(gx * gx + gy * gy) + 1e-4
    u += CURL * gy / l * w; v -= CURL * gx / l * w
    u, v = project(u * sponge * .985, v * sponge * .985)
    h = mac(h, u + U0, v + V0, 1., A, B); advect(u, u + U0, v + V0, 1., A); advect(v, u + U0, v + V0, 1., B); u, v = A.copy(), B.copy()
    h = np.clip(h - COOL * (.55 + .9 * np.clip(Y / VIS, 0, 1)) - .006 * h ** 3, 0, None).astype(np.float32) * sponge
    if s >= WARM and (s - WARM) % EVERY == 0: keep.append(h[:VIS].copy())
print('heat', h.max(), 'speed', np.abs(v).max())
K = np.array([[0, 0, 0, 0], [.10, 34, 3, 1], [.24, 132, 18, 4], [.40, 232, 66, 10], [.58, 255, 142, 34], [.76, 255, 212, 104], [.92, 255, 246, 206], [1.2, 255, 255, 250]], np.float32)
sheet = Image.new('RGB', (FW * 2, FH * N // 2))
for i in range(N):
    q = (i + .5) / N; q = q * q * (3 - 2 * q); a = keep[i + N] * (1 - q) + keep[i] * q                    # loop: the end melts into the start
    b = np.roll(keep[(i + 9) % N + N][:, ::-1], 300, 1) * (1 - ((i + 9) % N + .5) / N) + np.roll(keep[(i + 9) % N][:, ::-1], 300, 1) * (((i + 9) % N + .5) / N)   # a second sheet of fire behind
    a = np.sqrt(a ** 2 + (b * .55) ** 2) ** .92 * 1.12
    c = np.dstack([np.interp(a, K[:, 0], K[:, n]) for n in (1, 2, 3)])[::-1]
    c = c * np.clip(np.arange(VIS)[:, None, None] / 40, 0, 1)
    sheet.paste(Image.fromarray(c.clip(0, 255).astype(np.uint8)).resize((FW, FH), Image.LANCZOS), (FW * (i % 2), FH * (i // 2)))
sheet.save(OUT, quality=82, method=6); print(OUT, sheet.size, os.path.getsize(OUT) // 1024, 'KB')
