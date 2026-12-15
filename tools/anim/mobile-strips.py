#!/usr/bin/env python3
"""Phone copies of the battle animation strips (TUM 15 Dec stutter fix).

For every anim.json folder (art/foes/anim/<id>/, art/heroes/anim/<id>/, art/heroes/c37_anim/) writes m/<anim>.webp
at SCALE x the full strip (default 0.6). The game (proto/star-hoard) loads m/ on phones (coarse pointer) and scales the
source rect by naturalWidth/(n*fw) and naturalHeight/fh, so anim.json is shared and unchanged. ultimate_cutin is skipped (shown big, full size kept).
Run again whenever strips change (e.g. new Gemini strips): only strips newer than their m/ copy are rebuilt.

    python3 tools/anim/mobile-strips.py            # rebuild what changed
    python3 tools/anim/mobile-strips.py --all      # rebuild everything
"""
import glob, json, os, sys
from PIL import Image

SCALE = 0.6
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SKIP = {'ultimate_cutin'}
force = '--all' in sys.argv
dirs = sorted(glob.glob(f'{ROOT}/art/foes/anim/*/anim.json') + glob.glob(f'{ROOT}/art/heroes/anim/*/anim.json') + glob.glob(f'{ROOT}/art/heroes/c37_anim/anim.json'))
made = 0; full_mb = 0.0; mob_mb = 0.0
for j in dirs:
    d = os.path.dirname(j); a = json.load(open(j))['a']; os.makedirs(f'{d}/m', exist_ok=True)
    for n, sp in a.items():
        src = f'{d}/{n}.webp'; dst = f'{d}/m/{n}.webp'
        if n in SKIP or not os.path.exists(src):
            continue
        im = Image.open(src); w, h = im.size
        if im.size != (sp['n'] * sp['fw'], sp['fh']):
            print(f'WARN {src}: {im.size} != n*fw x fh ({sp["n"] * sp["fw"]}, {sp["fh"]})')
        # keep whole frames: width = n * round(fw*SCALE) so frame boundaries stay on exact pixels
        fw = max(1, round(sp['fw'] * SCALE)); fh = max(1, round(sp['fh'] * SCALE))
        full_mb += w * h * 4 / 1e6; mob_mb += sp['n'] * fw * fh * 4 / 1e6
        if not force and os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src):
            continue
        im = im.convert('RGBA')
        out = Image.new('RGBA', (sp['n'] * fw, fh))
        for f in range(sp['n']):
            fr = im.crop((f * sp['fw'], 0, (f + 1) * sp['fw'], sp['fh'])).resize((fw, fh), Image.LANCZOS)
            out.paste(fr, (f * fw, 0))
        out.save(dst, 'WEBP', quality=86, method=6)
        made += 1
print(f'{made} phone strips written · decoded memory full {full_mb:.0f} MB -> phone {mob_mb:.0f} MB')
