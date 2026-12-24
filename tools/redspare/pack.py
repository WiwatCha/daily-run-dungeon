"""Packs tools/redspare/render.py output into art/foes/red_machine/spare/*.webp and prints each arm's joint (px in the picture) for RMN in proto/star-hoard/index.html."""
import sys, os
from PIL import Image, ImageFilter, ImageEnhance
S = sys.argv[1]; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); A = os.path.join(R, 'art/foes/red_machine/'); O = A + 'spare/'; os.makedirs(O, exist_ok=True)

def ink(im, w=2):
    """dark contour + a bit more contrast, to sit next to the painted robot"""
    p = Image.new('RGBA', (im.width + 8, im.height + 8)); p.alpha_composite(im, (4, 4)); c = ImageEnhance.Contrast(p.convert('RGB')).enhance(1.25); c = ImageEnhance.Brightness(c).enhance(.88); a = p.getchannel('A')
    o = Image.new('RGBA', p.size, (14, 8, 14, 255)); o.putalpha(a.filter(ImageFilter.MaxFilter(2 * w + 1)).filter(ImageFilter.GaussianBlur(.6))); c.putalpha(a); o.alpha_composite(c); return o
def load(n, k):
    i = Image.open(f'{S}/{n}.png').convert('RGBA'); return i.resize((round(i.width * k), round(i.height * k)), Image.LANCZOS)
def save(im, n): im.save(O + n + '.webp', quality=88, method=6)

dr = [ink(load(f'drill{f}', .52)) for f in range(8)]; w, h = dr[0].size
st = Image.new('RGBA', (w * 8, h))
for f, i in enumerate(dr): st.paste(i, (f * w, 0))
save(st, 'drill'); print('drill cell', w, h)
for n in ('f0', 'f1'):
    b = Image.open(A + n + '.webp').convert('RGBA'); cut = 196; top = b.crop((0, 0, b.width, cut)); bb = top.crop((0, cut - 14, b.width, cut)).getbbox(); cx = (bb[0] + bb[2]) // 2
    ox = max(0, w // 2 - cx); W = max(b.width + ox, ox + cx + w // 2 + 1); im = Image.new('RGBA', (W, cut - 22 + h)); im.alpha_composite(top, (ox, 0)); im.alpha_composite(dr[0], (ox + cx - w // 2, cut - 22)); save(im, n); print(n, im.size, 'shift x', ox)
for n, src, k, ang in (('g0', 'beamgun', .5, 24), ('g1', 'sawgun', .56, -24)):
    i = ink(load(src, k)); D = 2 * max(i.size) + 20; c = Image.new('RGBA', (D, D)); c.alpha_composite(i, (D // 2 - i.width // 2, D // 2 - i.getbbox()[3] + 14)); c = c.rotate(ang, Image.BICUBIC); bb = c.getbbox(); save(c.crop(bb), n); print(n, (bb[2] - bb[0], bb[3] - bb[1]), 'joint', D // 2 - bb[0], D // 2 - bb[1])
save(ink(load('saw', .5)), 'saw'); save(ink(load('post', .45)), 'post')
