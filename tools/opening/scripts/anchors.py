"""Face/head anchors for every transparent character image in public/.
Head top = first row with opaque pixels; head centre x = alpha centroid of the top 12% of the figure.
Re-run after adding art:  python3 scripts/anchors.py  -> src/anchors.json"""
import json, os, sys
from PIL import Image
import numpy as np
root = os.path.join(os.path.dirname(__file__), '..')
pub = os.path.join(root, 'public'); out = {}
for f in sorted(os.listdir(pub)):
    if not f.endswith(('.webp', '.png')): continue
    im = Image.open(os.path.join(pub, f))
    if im.mode not in ('RGBA', 'LA'): im = im.convert('RGBA')
    a = np.asarray(im)[..., -1] > 40
    if a.mean() > 0.97: continue  # opaque picture (background / composite): no anchor
    h, w = a.shape; rows = np.where(a.any(1))[0]; cols = np.where(a.any(0))[0]
    y0, y1 = rows[0], rows[-1]; fh = y1 - y0
    band = a[y0:y0 + max(4, int(fh * .12))]
    xs = np.where(band)[1]; hx = xs.mean()
    out[f] = dict(w=w, h=h, top=round(y0 / h, 4), bot=round(y1 / h, 4), left=round(cols[0] / w, 4), right=round(cols[-1] / w, 4),
                  hx=round(hx / w, 4), hy=round((y0 + fh * .07) / h, 4), hs=round(fh * .14 / h, 4))
json.dump(out, open(os.path.join(root, 'src', 'anchors.json'), 'w'), indent=1)
print(len(out), 'anchors'); [print(k, v) for k, v in out.items()]
