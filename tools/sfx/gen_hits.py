#!/usr/bin/env python3
"""Impact sounds by material -> audio/sfx/hit/*.mp3 (TUM 22 Dec: shots must sound different on meteors, metal and enemies).
All synthesized here (no samples, no licence). Needs numpy + ffmpeg. Run: python3 tools/sfx/gen_hits.py [out_dir]
<mat>.mp3 = one shot lands, <mat>_x.mp3 = the object breaks. To use a recorded sound instead, replace the mp3 under the same name."""
import os, subprocess, sys, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(37)
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '../../audio/sfx/hit')


def T(d): return np.arange(int(SR * d)) / SR


def env(d, tau, att=.0008):
    t = T(d)
    return np.minimum(1, t / att) * np.exp(-t / tau)


def noise(d, lo, hi):
    """noise limited to lo..hi Hz with soft edges"""
    n = int(SR * d)
    f = np.fft.rfftfreq(n, 1 / SR)
    g = 1 / (1 + (lo / np.maximum(f, 1)) ** 6) / (1 + (f / hi) ** 6)
    x = np.fft.irfft(np.fft.rfft(rng.standard_normal(n)) * g, n)
    return x / np.abs(x).max()


def sweep(d, f0, f1, tau):
    """sine falling (or rising) from f0 to f1"""
    t = T(d)
    return np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t / tau)) / SR)


def modes(d, parts):
    """struck body: (Hz, level, ring seconds) partials"""
    t = T(d)
    return sum(v * np.sin(2 * np.pi * f * t + i) * np.exp(-t / tau) for i, (f, v, tau) in enumerate(parts)) * np.minimum(1, t / .0006)


def mix(d, *layers):
    out = np.zeros(int(SR * d))
    for at, v, x in layers:
        i = int(at * SR)
        n = min(len(x), len(out) - i)
        out[i:i + n] += v * x[:n]
    return out


def grains(d, n, lo, hi, tau, spread=1.8):
    """crumble: many tiny cracks, dense at the start"""
    ls = []
    for _ in range(n):
        at = d * .75 * rng.random() ** spread
        c = lo * (hi / lo) ** rng.random()
        ls.append((at, (1 - at / d) * rng.uniform(.3, 1), noise(.05, c * .7, c * 1.5) * env(.05, tau * rng.uniform(.5, 1.5))))
    return mix(d, *ls)


CLANG = [(523, .7, 1), (1187, 1, .8), (1741, .75, .62), (2713, .6, .45), (3907, .4, .3), (5521, .25, .18)]
GLASS = [(2093, .8, 1), (3322, 1, .8), (4699, .7, .6), (6637, .5, .42), (8870, .3, .3)]


def ring(parts, d, tau, k=1): return modes(d, [(f * k, v, r * tau) for f, v, r in parts])


def shards(d, n, lo, hi, tau):
    ls = []
    for _ in range(n):
        at = d * .6 * rng.random() ** 1.5
        f = lo * (hi / lo) ** rng.random()
        ls.append((at, (1 - at / d) * rng.uniform(.3, 1), modes(.25, [(f, 1, tau), (f * 1.52, .5, tau * .6)])))
    return mix(d, *ls)


def zap(d, f0, f1, tau, fm=73, dep=3):
    t = T(d)
    return np.tanh(2 * np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t / tau)) / SR + dep * np.sin(2 * np.pi * fm * t)))


def drive(x, k):
    """saturate: adds harmonics, so the low punch is still heard on phone speakers"""
    return np.tanh(k * x / np.abs(x).max())


def punch(d, f0, f1, tau, k=3.5):
    """heavy body blow: fast pitch drop, driven hard"""
    return drive(sweep(d, f0, f1, .018) * env(d, tau), k) * env(d, tau * 1.6)


def sounds():
    yield 'rock', mix(.2, (0, 1, noise(.2, 350, 1900) * env(.2, .022)), (0, .6, sweep(.2, 260, 120, .02) * env(.2, .04)), (.018, .35, grains(.15, 7, 700, 2600, .006)))
    yield 'rock_x', mix(.75, (0, 1, noise(.5, 90, 900) * env(.5, .09)), (0, 1, sweep(.6, 170, 48, .06) * env(.6, .15)), (.01, .9, grains(.7, 46, 350, 3200, .011)))
    yield 'metal', mix(.36, (0, .5, noise(.03, 2500, 9000) * env(.03, .004)), (0, .8, ring(CLANG, .36, .085)))
    yield 'metal_x', mix(1.0, (0, .8, noise(.3, 500, 7000) * env(.3, .045)), (0, .7, sweep(.4, 210, 70, .04) * env(.4, .09)),
                       (0, .55, ring(CLANG, 1, .26, .62)), (.07, .35, ring(CLANG, .8, .14, 1.13)), (.16, .25, ring(CLANG, .7, .1, 1.49)), (.27, .15, ring(CLANG, .6, .08, .93)))
    hiss = T(.8)
    yield 'lava_x', mix(.9, (0, 1, noise(.5, 60, 600) * env(.5, .12)), (0, 1, sweep(.6, 140, 42, .08) * env(.6, .17)), (0, .5, grains(.5, 20, 300, 1600, .014)),
                      (.05, .5, noise(.8, 3000, 9000) * np.minimum(1, hiss / .06) * np.exp(-hiss / .2) * (.7 + .3 * np.sin(2 * np.pi * 23 * hiss))))
    yield 'crys', mix(.4, (0, .25, noise(.02, 5000, 12000) * env(.02, .003)), (0, .8, ring(GLASS, .4, .09)))
    yield 'crys_x', mix(.95, (0, .6, noise(.2, 3500, 12000) * env(.2, .03)), (0, .4, ring(GLASS, .8, .2, .8)), (.01, .9, shards(.9, 30, 2200, 8200, .05)))
    # enemies (TUM 22 Dec "heavier, more satisfying"): crack + driven punch + armour crunch, the electric zap only as a short tail
    yield 'foe', drive(mix(.24, (0, 1.1, noise(.04, 1800, 8000) * env(.04, .007)), (0, 1.1, punch(.24, 420, 72, .05)), (.002, 1, drive(noise(.12, 450, 2600) * env(.12, .022), 3) * env(.12, .03)),
                   (.004, .3, ring(CLANG, .2, .03, .42)), (.006, .6, zap(.14, 2600, 900, .035) * env(.14, .035))), 2.2)
    yield 'foe_x', drive(mix(1.1, (0, 1.2, noise(.04, 1500, 10000) * env(.04, .006)), (0, 1, punch(.9, 340, 40, .15, 4)), (.004, 1.5, drive(noise(.6, 350, 3800) * env(.6, .1), 3) * env(.6, .16)),
                     (.075, .7, punch(.7, 260, 36, .13, 4)), (.08, 1, drive(noise(.4, 400, 4500) * env(.4, .07), 2) * env(.4, .1)),
                     (.03, .6, zap(.6, 3000, 220, .14, 41, 5) * env(.6, .14)), (.12, .4, grains(.8, 34, 500, 5000, .012)), (.02, .22, ring(CLANG, .8, .16, .5))), 1.8)
    yield 'aura', drive(mix(.3, (0, .9, noise(.04, 1200, 7000) * env(.04, .006)), (0, 1.1, punch(.3, 360, 62, .065)), (.002, 1.1, drive(noise(.14, 400, 2200) * env(.14, .026), 2.5) * env(.14, .035)), (.008, .18, ring([(880, 1, 1), (1320, .6, .7)], .27, .06))), 2)
    t = T(.38)
    yield 'shield', mix(.38, (0, .8, sweep(.38, 1250, 640, .05) * env(.38, .08, .002) * (.65 + .35 * np.sin(2 * np.pi * 38 * t))), (0, .5, sweep(.38, 1880, 965, .05) * env(.38, .06, .002)), (0, .2, noise(.04, 3000, 9000) * env(.04, .006)))


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, x in sounds():
        x = np.tanh(1.3 * x / np.abs(x).max())
        n = int(SR * .02)
        x[-n:] *= np.linspace(1, 0, n)
        x = (x / np.abs(x).max() * .85 * 32767).astype('<i2')
        wav = os.path.join(OUT, name + '.wav')
        with wave.open(wav, 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes())
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-c:a', 'libmp3lame', '-b:a', '96k', os.path.join(OUT, name + '.mp3')], check=True)
        os.remove(wav)


if __name__ == '__main__':
    main()
