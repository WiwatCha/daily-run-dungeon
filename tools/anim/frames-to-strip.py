#!/usr/bin/env python3
"""Turn one animation from a character-pack output (768 px frames) into an in-game strip + anim.json entry.

Same rules as the 15 Dec conversions (the old conv*.py was lost): every frame is scaled by the folder's anim.json `sc`
(so the body keeps the size of the other strips), the union of all frames' alpha is cropped with a 2 px margin, and
ox/oy store where that crop sits in the scaled frame (the game lines strips up by ox/oy). Body frames only: the pack's
fx strips are not baked in (TUM 15 Dec: Gemini fx smoke tinted Tempest/Scarlet faces).

    python3 tools/anim/frames-to-strip.py <anim dir> <anim name> <frame0.png> ... --d 80,80,... [--rel 5] [--loop]

Then run python3 tools/anim/mobile-strips.py (phone m/ copy + hash) and remake the normal map in <anim dir>/n/.
"""
import argparse, json, os
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('dir'); ap.add_argument('name'); ap.add_argument('frames', nargs='+')
ap.add_argument('--d', required=True, help='per-frame ms, comma separated')
ap.add_argument('--rel', type=int, default=None); ap.add_argument('--loop', action='store_true')
ap.add_argument('--pad', type=int, default=2)
o = ap.parse_args()

jp = f'{o.dir}/anim.json'; J = json.load(open(jp))
d = [int(x) for x in o.d.split(',')]
assert len(d) == len(o.frames), 'one duration per frame'
src = [Image.open(f).convert('RGBA') for f in o.frames]
assert all(im.size == (J['fw0'], J['fw0']) for im in src), f'frames must be {J["fw0"]} px square'
s = round(J['fw0'] * J['sc'])
sc = [im.resize((s, s), Image.LANCZOS) for im in src]
boxes = [im.getchannel('A').point(lambda v: 255 if v > 2 else 0).getbbox() for im in sc]
x0 = max(0, min(b[0] for b in boxes) - o.pad); y0 = max(0, min(b[1] for b in boxes) - o.pad)
x1 = min(s, max(b[2] for b in boxes) + o.pad); y1 = min(s, max(b[3] for b in boxes) + o.pad)
fw, fh = x1 - x0, y1 - y0
out = Image.new('RGBA', (fw * len(sc), fh))
for i, im in enumerate(sc):
    out.paste(im.crop((x0, y0, x1, y1)), (i * fw, 0))
out.save(f'{o.dir}/{o.name}.webp', 'WEBP', quality=90, method=6)
# drop the old phone copy: mobile-strips.py skips a strip with no hash yet if its m/ copy exists
if os.path.exists(f'{o.dir}/m/{o.name}.webp'):
    os.remove(f'{o.dir}/m/{o.name}.webp')
a = J['a']; e = {'n': len(sc), 'fw': fw, 'fh': fh, 'ox': x0, 'oy': y0, 'd': d, 'loop': o.loop, 'rel': o.rel}
# keep ultimate_cutin last, as in the other anim.json files
cut = a.pop('ultimate_cutin', None); a[o.name] = e
if cut is not None:
    a['ultimate_cutin'] = cut
open(jp, 'w').write(json.dumps(J, ensure_ascii=False, separators=(',', ':')))
print(o.name, e)
