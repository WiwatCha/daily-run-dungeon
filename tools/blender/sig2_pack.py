"""python3 tools/blender/sig2_pack.py <folder of sig2_assets.py>  -> art/fx/sig/{cannon,bubble,splash}.webp"""
import sys
from PIL import Image
D = sys.argv[1]; O = 'art/fx/sig/'
Image.open(D + '/cannon.png').convert('RGBA').save(O + 'cannon.webp', quality=90, method=6)
for n in ('bubble', 'splash'):
    L = [Image.open(f'{D}/{n}{i}.png').convert('RGBA') for i in range(8)]; w = L[0].width; S = Image.new('RGBA', (w * 4, w * 2))
    for i, a in enumerate(L): S.paste(a, (i % 4 * w, i // 4 * w))
    S.save(O + n + '.webp', quality=86, method=6)
