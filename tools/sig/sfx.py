#!/usr/bin/env python3
"""Sounds of X-9's cannon and Varuna's bubble, synthesised here (no samples): python3 tools/sig/sfx.py -> audio/sfx/sig/*.mp3"""
import os, subprocess
import numpy as np
from scipy.signal import butter, sosfilt
SR = 44100; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'audio/sfx/sig'); os.makedirs(OUT, exist_ok=True); rng = np.random.default_rng(9)
tt = lambda T: np.arange(int(T * SR)) / SR
nz = lambda T, lo, hi: sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), rng.normal(size=int(T * SR)))
ph = lambda f: 2 * np.pi * np.cumsum(f) / SR
nm = lambda x, g=1: x / np.abs(x).max() * g
def blub(T, f0, f1, t0, L, g=1.):  # one air bubble: a short rising sine
    o = np.zeros(int(T * SR)); u = tt(L) / L; x = np.sin(ph(f0 + (f1 - f0) * u ** .7)) * np.sin(np.pi * u) ** .7 * np.exp(-2.2 * u) * g; i = int(t0 * SR); n = min(len(x), len(o) - i); o[i:i + n] = x[:n]; return o
def out(n, x, db=0.):
    x = np.tanh(nm(x) * 1.6) / np.tanh(1.6); f = int(.03 * SR); x[-f:] *= np.linspace(1, 0, f); x *= .9 * 10 ** (db / 20)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '112k', f'{OUT}/{n}.mp3'], input=x.astype(np.float32).tobytes(), check=True)
t = tt(.5); out('bubble', blub(.5, 190, 420, 0, .22) + blub(.5, 300, 760, .10, .14, .6) + blub(.5, 420, 1150, .20, .1, .4) + nm(nz(.5, 300, 1400)) * np.exp(-t * 14) * .12, -2)
t = tt(1.); x = nm(nz(1., 500, 7000)) * np.exp(-t * 8) + nm(nz(1., 150, 900)) * np.exp(-t * 5) * .8 + np.sin(ph(55 + 130 * np.exp(-t * 16))) * np.exp(-t * 7) * .9
for i in range(16): a = .06 + rng.random() * .6; f = 500 + rng.random() * 1500; x += blub(1., f, f * 1.9, a, .05 + rng.random() * .05, .35 * (1 - a))
out('splash', x)
t = tt(3.); u = t / 3; f = 70 * 2 ** (3.1 * u ** 1.4); x = (np.sin(ph(f)) + .5 * np.sin(ph(f * 2.01)) + .3 * np.sin(ph(f * 3.02))) * (.25 + .75 * u) * (.7 + .3 * np.sin(ph(7 + 26 * u ** 2))) + nm(nz(3., 1500, 6000)) * u ** 3 * .35
out('charge', x * np.minimum(1, t * 12), -5)
t = tt(1.3); x = np.sin(ph(38 + 190 * np.exp(-t * 13))) * np.exp(-t * 3.4) * 1.2 + nm(nz(1.3, 90, 1200)) * np.exp(-t * 5) + nm(nz(1.3, 1200, 8000)) * np.exp(-t * 12) * .8 + np.sign(np.sin(ph(900 * np.exp(-t * 5) + 90))) * np.exp(-t * 7) * .22
out('cannon', x)
