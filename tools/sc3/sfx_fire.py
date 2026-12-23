#!/usr/bin/env python3
"""Sounds of Scarlet's flamethrower (?sc3=1, phase 3): python3 tools/sc3/sfx_fire.py   (needs numpy scipy ffmpeg)
All made here from noise and sine waves, no recordings: gas + ignition, the roar (short pieces that overlap, so it stops when the fire stops), the gun bursting."""
import os, subprocess
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 44100; rng = np.random.default_rng(37); OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'audio/sfx/sc3')
def band(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def low(x, f): return sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x)
def noise(T): return rng.normal(size=int(T * SR))
def slow(T, f, a, b):  # wandering level between a and b, about f changes a second
    n = int(T * f) + 3; return np.interp(np.arange(int(T * SR)) / SR * f, np.arange(n), rng.uniform(a, b, n))
def sub(T, f0, f1, d): t = np.arange(int(T * SR)) / SR; return np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * d)) / SR)
def room(x, t, wet):
    ir = low(rng.normal(size=int(t * SR)) * np.exp(-np.arange(int(t * SR)) / SR * 6.9 / t), 3600); return x + fftconvolve(x, ir / np.sqrt((ir ** 2).sum()))[:len(x)] * wet
def pop(x, n, amp, lo, hi):  # crackle
    for _ in range(n):
        i = rng.integers(0, len(x) - 900); k = rng.integers(120, 800); x[i:i + k] += band(rng.normal(size=k), lo, hi) * np.exp(-np.arange(k) / k * 6) * amp * rng.uniform(.3, 1)
    return x
def roar(T, g=1.):
    x = low(noise(T), 210) * 5.5 * slow(T, 13, .7, 1.25) + band(noise(T), 260, 1200) * 1.5 * slow(T, 21, .55, 1.3) + band(noise(T), 1800, 7000) * .55 * slow(T, 30, .4, 1.3)
    return pop(x, int(T * 26), 1.6, 900, 6000) * g
def out(n, x, db):
    x = np.tanh(x / np.abs(x).max() * 1.9) / np.tanh(1.9); f = int(.02 * SR); x[-f:] *= np.linspace(1, 0, f); x *= .92 * 10 ** (db / 20)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '112k', f'{OUT}/{n}.mp3'], input=x.astype(np.float32).tobytes(), check=True)
# gas: hiss that rises for 1.0 s, two sparks of the lighter, then it catches
T = 1.7; n = int(T * SR); t = np.arange(n) / SR; x = band(noise(T), 2600, 9000) * .5 * np.clip(t / .95, 0, 1) ** 1.6 * (t < 1.02)
for at in (.30, .52): i = int(at * SR); k = int(.05 * SR); x[i:i + k] += band(rng.normal(size=k), 2500, 9000) * np.exp(-np.arange(k) / k * 7) * 2.4
i = int(1.0 * SR); r = roar(T - .99)[:n - i] * np.exp(-np.arange(n - i) / SR * 2.6); x[i:i + len(r)] += r[:n - i] * 1.1; b = sub(T - 1.0, 170, 40, 9) * np.exp(-np.arange(int((T - 1.0) * SR)) / SR * 6) * 3; x[i:i + len(b)] += b[:n - i]
out('gas', room(x, .8, .2), -2)
# roar: 1.15 s with soft ends, started again every .85 s
T = 1.15; x = roar(T); f = int(.28 * SR); e = np.ones(len(x)); e[:f] = np.sin(np.linspace(0, np.pi / 2, f)); e[-f:] = np.cos(np.linspace(0, np.pi / 2, f)); out('flame', x * e, -4)
# the gun bursts: pushed-back fire, metal ring, thump
T = 1.6; n = int(T * SR); t = np.arange(n) / SR; x = roar(T) * np.exp(-t * 4.2) * 1.3 + sub(T, 190, 34, 8) * np.exp(-t * 3.4) * 4 + sum(np.sin(2 * np.pi * q * t) * np.exp(-t * d) * a for q, d, a in ((640, 6, .8), (1530, 8, .6), (2710, 11, .4), (4100, 15, .25)))
out('burst', room(x, 1.2, .3), -1)
