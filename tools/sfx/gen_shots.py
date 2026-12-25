#!/usr/bin/env python3
"""Ship gun of Starlight Warp -> audio/sfx/shot/*.mp3 (TUM 25 Dec: the ship's shots need a sound).
All synthesized (helpers from gen_hits.py). The gun fires 7.7 volleys a second (12.5 in overdrive), so every sound is short,
has no sharp click and little above 6 kHz, or it would tire the ear. Run: python3 tools/sfx/gen_shots.py [out_dir] [style]
twin = 2 bullets, fan = 3-5 bullets (wider, heavier), od = overdrive (brighter, shorter).
Styles: plasma (in the game), cannon, star."""
import os, sys
import numpy as np
import gen_hits as G
from gen_hits import mix, noise, env, sweep, punch, drive


def pew(d, f0, f1, tau, ring, det=0):
    """falling plasma note; det = second voice slightly off, sounds wider"""
    x = sweep(d, f0, f1, tau) + .35 * sweep(d, f0 * 2, f1 * 2, tau)
    if det:
        x = x + .8 * sweep(d, f0 * (1 + det), f1 * (1 + det), tau)
    return drive(x, 1.6) * env(d, ring, .002)


def plasma():
    yield 'twin', mix(.13, (0, .8, pew(.13, 1500, 380, .022, .026)), (0, .75, punch(.12, 330, 105, .022, 2)), (0, .16, noise(.03, 1800, 6000) * env(.03, .006, .001)))
    yield 'fan', mix(.17, (0, .8, pew(.16, 1300, 300, .026, .032, .06)), (0, 1, punch(.16, 300, 82, .032, 2.4)), (0, .3, noise(.09, 900, 5000) * env(.09, .018, .001)))
    yield 'od', mix(.11, (0, .9, pew(.11, 2300, 640, .02, .022, .5)), (0, .75, punch(.1, 360, 120, .02, 2)), (0, .16, noise(.03, 2500, 7000) * env(.03, .006, .001)))


def cannon():
    yield 'twin', mix(.15, (0, 1, punch(.15, 380, 75, .032, 3)), (0, .5, noise(.09, 400, 3000) * env(.09, .016, .001)), (0, .2, pew(.1, 800, 250, .02, .02)))
    yield 'fan', mix(.2, (0, 1.1, punch(.2, 340, 58, .045, 3.4)), (0, .7, noise(.14, 300, 3200) * env(.14, .026, .001)), (0, .2, pew(.12, 700, 200, .02, .025, .06)))
    yield 'od', mix(.12, (0, 1, punch(.12, 460, 95, .024, 3)), (0, .5, noise(.06, 500, 4500) * env(.06, .012, .001)), (0, .3, pew(.1, 1300, 420, .02, .02)))


def star():
    yield 'twin', mix(.14, (0, .7, pew(.14, 2400, 1180, .014, .03)), (0, .3, punch(.1, 300, 130, .018, 1.6)), (.004, .25, sweep(.13, 3540, 3520, .02) * env(.13, .03, .003)))
    yield 'fan', mix(.17, (0, .7, pew(.17, 2100, 880, .016, .036, .5)), (0, .45, punch(.12, 280, 110, .024, 1.6)), (.004, .2, sweep(.16, 2640, 2630, .02) * env(.16, .04, .003)))
    yield 'od', mix(.11, (0, .7, pew(.11, 3000, 1568, .012, .024, .26)), (0, .3, punch(.08, 320, 140, .016, 1.6)))


if __name__ == '__main__':
    G.OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../audio/sfx/shot')
    G.sounds = {'plasma': plasma, 'cannon': cannon, 'star': star}[sys.argv[2] if len(sys.argv) > 2 else 'plasma']
    G.main()
