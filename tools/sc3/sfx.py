#!/usr/bin/env python3
"""Mix the sounds of the 3-phase Scarlet fight from Kenney's CC0 packs: python3 tools/sc3/sfx.py <folder with impact-sounds, rpg-audio, sci-fi-sounds>"""
import sys, os, subprocess, glob
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
SRC = sys.argv[1]; SR = 44100
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'audio/sfx/sc3')
rng = np.random.default_rng(37)
F = {os.path.basename(p)[:-4]: p for p in glob.glob(SRC + '/*/**/*.ogg', recursive=True)}
C = {}
def s(n, rate=1., g=1.):
    if n not in C: C[n] = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', F[n], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
    x = C[n]; x = x / (np.abs(x).max() + 1e-9); m = int(len(x) / rate)
    return np.interp(np.arange(m) * rate, np.arange(len(x)), x) * g
def filt(x, lo, hi=None):
    if hi: return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
    return sosfilt(butter(2, lo, 'low', fs=SR, output='sos'), x)
def mix(T, *parts):
    o = np.zeros(int(T * SR))
    for at, x in parts:
        i = int(at * SR); n = min(len(x), len(o) - i)
        if n > 0: o[i:i + n] += x[:n]
    return o
def room(x, t=1.2, wet=.3, dark=5000):
    n = int(t * SR); ir = rng.normal(size=n) * np.exp(-np.arange(n) / SR * 6.9 / t); ir = filt(ir, dark); ir /= np.sqrt((ir ** 2).sum())
    return x + fftconvolve(x, ir)[:len(x)] * wet
def sub(T, f0, f1, g=.8):
    t = np.arange(int(T * SR)) / SR; f = f1 + (f0 - f1) * np.exp(-t * 7); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2 / T) * g
def whoosh(T, f0, f1, pk=.55, g=1.):
    n = int(T * SR); u = np.arange(n) / n; x = rng.normal(size=n); o = np.zeros(n); K = 14
    for k in range(K):  # band moves over time
        c = f0 * (f1 / f0) ** (k / (K - 1)); w = np.exp(-((u - k / (K - 1)) * 7) ** 2); o += filt(x, c * .7, c * 1.4) * w
    e = np.where(u < pk, (u / pk) ** 2.4, np.maximum(0, 1 - (u - pk) / (1 - pk)) ** 1.6); o *= e; return o / np.abs(o).max() * g
def out(n, x, db=0.):
    x = x / (np.abs(x).max() + 1e-9); x = np.tanh(x * 1.7) / np.tanh(1.7); f = int(.03 * SR); x[-f:] *= np.linspace(1, 0, f); x *= .92 * 10 ** (db / 20)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '112k', f'{OUT}/{n}.mp3'], input=x.astype(np.float32).tobytes(), check=True)
# rally: she cuts the mass back / we cut it back
out('ret', room(mix(.9, (0, whoosh(.22, 700, 4200, .7, .5)), (.10, s('impactMetal_heavy_001', .8)), (.10, s('knifeSlice', .8, .7)), (.10, sub(.45, 170, 48, .9))), .7, .22), -1)
out('hit', room(mix(.9, (0, s('impactMetal_heavy_003', 1.05)), (0, s('impactBell_heavy_001', 1.25, .5)), (0, s('impactPunch_heavy_002', .9, .8)), (0, sub(.4, 210, 60, .8))), .8, .22), -1)
# the floor comes apart
out('floor', room(mix(3.4, (0, s('lowFrequency_explosion_000', .72, 1.1)), (0, s('impactPunch_heavy_000', .5)), (0, sub(1.6, 110, 26, 1.1)), (.10, s('explosionCrunch_003', .55, .9)), (.42, s('impactMining_001', .5, .8)), (.62, s('impactMining_003', .42, .8)), (.85, s('explosionCrunch_000', .45, .8)), (1.2, s('impactMining_004', .38, .6)), (1.5, s('explosionCrunch_002', .5, .45))), 1.8, .35, 2600))
x = filt(rng.normal(size=6 * SR), 180, 900); lf = 1 + .35 * np.sin(2 * np.pi * np.arange(6 * SR) / SR / 1.5); x *= lf; k = SR; x[:k] = x[:k] * np.linspace(0, 1, k) + x[-k:] * np.linspace(1, 0, k); x = x[:-k]
out('wind', x, -7)
# the HP bar: grabbed, dragged out, forged, rung
out('grab', room(mix(1.3, (0, s('impactPlate_heavy_001', .62)), (0, s('impactMetal_heavy_000', .55, .9)), (.04, s('impactGlass_heavy_002', .8, .7)), (.05, s('impactGlass_medium_001', .7, .5)), (0, sub(.7, 130, 34, 1))), 1.1, .3))
t = np.arange(int(1.7 * SR)) / SR
scr = filt(rng.normal(size=len(t)), 1500, 6500) * (.25 + .75 * (np.sin(2 * np.pi * np.cumsum(26 + 60 * t) / SR) > .1)) * (t / 1.7) ** .8
out('pull', room(mix(2.6, (0, scr * .55), (0, s('creak1', .42, .7)), (.45, s('creak3', .5, .6)), (.2, s('drawKnife1', .32, 1.)), (.95, s('drawKnife2', .45, 1.2)), (1.5, s('drawKnife3', .7, 1.3)), (0, whoosh(1.75, 130, 1900, .93, .5)), (1.62, s('impactMetal_heavy_004', .9, .8))), 1.4, .32))
out('forge', room(mix(1.5, (0, s('impactMetal_heavy_002', .7)), (0, s('impactBell_heavy_003', .8, .7)), (0, s('impactMetal_medium_003', .8, .5)), (0, sub(.8, 160, 38, 1.1)), (0, s('lowFrequency_explosion_001', 1.2, .5))), 1.3, .3))
ring = sum(np.sin(2 * np.pi * f * np.arange(3 * SR) / SR) * np.exp(-np.arange(3 * SR) / SR * d) * g for f, d, g in ((523, 1.5, .5), (1318, 1.9, .5), (2217, 2.5, .35), (3480, 3.4, .22), (5274, 5, .12)))
out('ring', room(mix(3., (0, s('drawKnife2', .6)), (.06, ring * .7), (.06, s('impactBell_heavy_000', .7, .5)), (0, whoosh(.5, 300, 5200, .4, .6)), (.05, sub(1.4, 90, 30, .9))), 2., .4, 8000))
# the sword in the fight
out('sweep', room(mix(1., (0, whoosh(.5, 160, 2100, .6, 1)), (.10, whoosh(.36, 600, 5200, .55, .5)), (.2, s('knifeSlice2', .5, .5)), (.05, sub(.6, 90, 40, .6))), .8, .25), -2)
out('shard', room(mix(.9, (0, s('impactMetal_heavy_001', 1.2)), (.01, s('impactGlass_heavy_000', 1., .8)), (.05, s('impactGlass_light_002', .9, .6)), (.1, s('impactMetal_light_003', 1.1, .5))), .8, .25), -1)
out('rock', room(mix(1., (0, s('impactMining_002', .75)), (0, s('impactPunch_heavy_003', .8, .8)), (.02, s('explosionCrunch_001', 1., .45)), (0, sub(.5, 150, 42, .9))), .7, .22), -1)
