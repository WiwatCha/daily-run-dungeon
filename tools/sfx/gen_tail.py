#!/usr/bin/env python3
"""Rear watch (js/warp-tail.js): launch + shot-down sounds of the enemy missile and laser (TUM 25 Dec 2026). Synthesized, no recordings.
python3 tools/sfx/gen_tail.py [outdir = audio/sfx/tail]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gen_hits as G
from gen_hits import CLANG, GLASS, T, drive, env, grains, mix, noise, punch, ring, shards, sweep, zap


def rise(d, a, b):
    """swell from 0 over a seconds, fall with b"""
    t = T(d)
    return np.minimum(1, t / a) * np.exp(-np.maximum(0, t - a) / b)


def sounds():
    # missile shot down: crack, first blast, bigger second blast (its warhead) 0.12 s later, long rumble, falling iron
    yield 'mis_x', drive(mix(1.9,
        (0, 1.5, noise(.05, 1400, 11000) * env(.05, .007)),
        (0, 1.1, punch(.8, 380, 46, .13, 5)), (.004, 1.5, drive(noise(.6, 260, 4200) * env(.6, .085), 3.5) * env(.6, .13)),
        (.12, 1.5, punch(1.3, 300, 34, .26, 5)), (.12, .9, noise(.05, 1000, 9000) * env(.05, .009)), (.124, 1.9, drive(noise(1.2, 120, 2600) * env(1.2, .2), 4) * env(1.2, .3)),
        (.2, 1.0, drive(noise(1.6, 45, 420) * rise(1.6, .05, .42), 2.5) * rise(1.6, .05, .45)),
        (.22, .5, grains(1.5, 70, 300, 3800, .016) * env(1.5, .55)), (.34, .16, ring(CLANG, 1.0, .2, .55)), (.62, .1, ring(CLANG, .8, .14, .83)), (.83, .07, ring(CLANG, .7, .1, 1.2))), 2.4)
    # laser shot down: hard snap, electric sizzle that jumps around, glassy sparks. No low end, so it can never be taken for the missile
    yield 'las_x', drive(mix(.62,
        (0, 1.2, noise(.03, 2500, 13000) * env(.03, .005)), (0, .5, punch(.2, 520, 130, .035, 3)),
        (.003, 1.1, zap(.5, 5200, 900, .10, 61, 6) * env(.5, .11)), (.05, .7, zap(.35, 7200, 2600, .06, 97, 4) * env(.35, .07)), (.11, .5, zap(.3, 4300, 1500, .05, 73, 5) * env(.3, .06)),
        (.01, .55, shards(.55, 22, 2600, 9000, .035)), (0, .4, noise(.4, 4500, 14000) * env(.4, .06))), 1.7)
    # the leader's violet beam: the same family, an octave lower with a sucked-in tail
    yield 'pla_x', drive(mix(.95,
        (0, 1.1, noise(.04, 1500, 10000) * env(.04, .006)), (0, .9, punch(.45, 330, 62, .09, 4)),
        (.003, 1.1, zap(.8, 2600, 380, .17, 43, 6) * env(.8, .18)), (.07, .7, zap(.5, 3900, 900, .09, 67, 5) * env(.5, .1)), (.16, .45, zap(.4, 1900, 500, .08, 51, 5) * env(.4, .09)),
        (.02, .35, ring(GLASS, .8, .16, .5)), (.02, .4, shards(.8, 20, 1500, 6000, .05))), 1.8)
    # launches, quiet on purpose: they warn, the shot-down sounds reward
    t = T(.75)
    yield 'mis_go', mix(.75, (0, .9, noise(.05, 700, 5000) * env(.05, .012)), (0, .7, punch(.3, 210, 70, .06, 3)), (.01, 1, noise(.72, 500, 5200) * rise(.72, .05, .2) * (.8 + .2 * np.sin(2 * np.pi * 34 * T(.72)))), (.02, .6, noise(.7, 120, 700) * rise(.7, .06, .24)))
    yield 'las_go', mix(.3, (0, .4, noise(.02, 3000, 9000) * env(.02, .004)), (0, 1, zap(.3, 2400, 420, .05, 37, 3) * env(.3, .07)), (0, .6, sweep(.3, 1500, 260, .05) * env(.3, .06)))
    yield 'pla_go', mix(.42, (0, .4, noise(.03, 1500, 6000) * env(.03, .006)), (0, 1, zap(.42, 1300, 190, .08, 29, 4) * env(.42, .11)), (0, .7, sweep(.42, 760, 120, .07) * env(.42, .1)))


if __name__ == '__main__':
    G.OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'audio', 'sfx', 'tail')
    G.sounds = sounds
    G.main()
