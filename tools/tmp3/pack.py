"""PNG renders -> art/fx/tmp3/*.webp.  python3 tools/tmp3/pack.py <folder with the PNGs>
   Prints the crop boxes: TW in proto/star-hoard/index.html (block T3) uses them."""
import sys, os
from PIL import Image
S = sys.argv[1]; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../art/fx/tmp3'); os.makedirs(O, exist_ok=True)
for n, sc, q in (('tower', 1, 86), ('isle', 1, 82), ('blade', .8, 88), ('hub', .5, 88), ('sky', 1, 82), ('eye', 1, 78), ('band', 1, 74), ('chain', .75, 88), ('hook', .4, 88), ('rubble', .5, 86)):
    if not os.path.exists(f'{S}/{n}.png'): continue
    i = Image.open(f'{S}/{n}.png'); full = i.size
    if n in ('tower', 'isle', 'blade'):
        b = i.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox(); i = i.crop(b); print(n, 'full', full, 'box', b)
    if n == 'chain': b = i.getchannel('A').getbbox(); i = i.crop((0, b[1], i.width, b[3]))   # full width: the strip repeats, 8 links
    if n == 'hook': i = i.crop(i.getbbox())
    if sc != 1: i = i.resize((round(i.width * sc), round(i.height * sc)), Image.LANCZOS)
    i.save(f'{O}/{n}.webp', quality=q, method=6, alpha_quality=88); print(n, i.size, os.path.getsize(f'{O}/{n}.webp') // 1024, 'KB')
