# Pixel No.37 (3x finer than the v84 hand grid): built from the real MC art, then quantized to a small palette.
# head = art/captains/c37/stoic.webp, body = art/captains/ref/c37_design.jpg (neck down). Writes layer PNGs to art/ui/mc_pixel/.
#   python3 tools/mc-pixel/mc_pixel_hd.py [preview.png]
import sys, os, json
from PIL import Image, ImageEnhance, ImageFilter
R = os.path.join(os.path.dirname(__file__), '..', '..'); OUT = os.path.join(R, 'art/ui/mc_pixel'); os.makedirs(OUT, exist_ok=True)
W, H = 44, 80            # canvas in pixels (feet at the bottom row)
HEAD_W, BODY_H = 36, 50  # chibi: big head over a short body
def cut_white(im, thr=232):
    im = im.convert('RGBA'); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if r > thr and g > thr and b > thr: px[x, y] = (r, g, b, 0)
    return im
def shrink(im, w, h, colors):
    a = im.split()[3].resize((w, h), Image.LANCZOS).point(lambda v: 255 if v > 110 else 0)
    rgb = im.convert('RGB').resize((w, h), Image.LANCZOS)
    q = rgb.quantize(colors=colors, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGBA')
    q.putalpha(a); return q
def outline(im, col=(8, 10, 16, 255)):
    a = im.split()[3]; grown = a.filter(ImageFilter.MaxFilter(3)); o = Image.new('RGBA', im.size, col); o.putalpha(grown)
    o.alpha_composite(im); return o
# head: crop hair + face from the portrait
hd = cut_white(Image.open(os.path.join(R, 'art/captains/c37/stoic.webp')).crop((6, 0, 186, 182)))
hd = ImageEnhance.Contrast(hd).enhance(1.15)
hh = round(HEAD_W * hd.height / hd.width); head = shrink(hd, HEAD_W, hh, 22)
# hand-placed face details: a 36 px wide face loses the eyes, so they are painted back in (coords in the 36x36 head)
K, I, D, Wt, S, s, M, Y = (12, 16, 26, 255), (79, 170, 176, 255), (36, 86, 96, 255), (255, 255, 255, 255), (240, 228, 224, 255), (206, 184, 182, 255), (172, 120, 120, 255), (111, 244, 255, 255)
hp = head.load()
def put(pts, c):
    for x, y in pts: hp[x, y] = c
for ex in (10, 21):
    put([(ex + i, 24) for i in range(4)], K); put([(ex, 25), (ex + 2, 25), (ex + 3, 25)], I); put([(ex + 1, 25)], Wt)
    put([(ex + 1, 26), (ex + 2, 26)], D); put([(ex, 26), (ex + 3, 26)], I); put([(ex - 1, 23)], K) if ex == 10 else put([(ex + 4, 23)], K)
put([(17, 28), (17, 29)], S); put([(18, 29)], s)          # nose: soft shade instead of the black dot
put([(17, 31), (18, 31), (19, 31)], M)                     # stoic mouth
put([(11, 29), (10, 30), (11, 31)], (150, 236, 255, 255))     # thin cyan crack scar on his right cheek
put([(7, 12), (8, 12), (9, 13), (10, 13)], Y)               # hair clip
for y, (x0, x1) in {33: (10, 26), 34: (12, 24), 35: (14, 22)}.items():   # round the chin so the hood shows around it
    for x in range(HEAD_W):
        if x < x0 or x > x1:
            if 9 <= x <= 27: hp[x, y] = (0, 0, 0, 0)
        elif hp[x, y][3] and x in (x0, x1): hp[x, y] = s
head = outline(head)
# body: neck down from the full design, brightened so the black coat reads on a dark battlefield
bd = cut_white(Image.open(os.path.join(R, 'art/captains/ref/c37_design.jpg')).crop((0, 250, 768, 1376)))
bd = ImageEnhance.Brightness(bd).enhance(1.45); bd = ImageEnhance.Contrast(bd).enhance(1.2); bd = ImageEnhance.Color(bd).enhance(.45)
bw = round(BODY_H * bd.width / bd.height); body = shrink(bd, bw, BODY_H, 14); body = body.crop(body.getbbox()); bw = body.width
# drop the watch glow of the art (near-white, it turns into a pale blob at this size); the watch is its own layer below
bp = body.load()
for y in range(min(12, body.height)):
    for x in range(min(12, bw)):
        r, g, b2, a2 = bp[x, y]
        if a2 and r + g + b2 > 560: bp[x, y] = (0, 0, 0, 0)
body = outline(body); bw = body.width
# split the body into torso / legs layers at the belt line (the coat continues in both)
SPLIT = round(body.height * .42)
torso = body.crop((0, 0, bw, SPLIT)); legs = body.crop((0, SPLIT - 1, bw, body.height))
L = []  # name, image, x, y on the canvas
bx = (W - bw) // 2; by = H - body.height
L.append(('legs', legs, bx, by + SPLIT - 1)); L.append(('torso', torso, bx, by))
P, p2, WH, G = (164, 107, 255, 255), (110, 60, 210, 255), (255, 255, 255, 255), (230, 210, 255, 150)
watch = Image.new('RGBA', (7, 8)); wp = watch.load()
for x, y, c in [(3, 0, G), (3, 1, (200, 200, 210, 255)), (2, 2, P), (3, 2, P), (4, 2, P), (1, 3, P), (2, 3, WH), (3, 3, (230, 210, 255, 255)), (4, 3, P), (5, 3, p2),
                (1, 4, P), (2, 4, (230, 210, 255, 255)), (3, 4, WH), (4, 4, P), (5, 4, p2), (2, 5, p2), (3, 5, P), (4, 5, p2), (0, 3, G), (6, 3, G), (3, 6, G), (0, 5, G), (6, 1, G)]: wp[x, y] = c
L.append(('watch', outline(watch), bx - 3, by + 10))
L.append(('head', head, (W - HEAD_W) // 2 - 1, by - hh + 7))
meta = []
for n, im, x, y in L:
    im.save(os.path.join(OUT, n + '.webp'), lossless=True); meta.append([n, x, y, im.width, im.height])
print('const MC_W=%d,MC_H=%d,MC_L=%s;' % (W, H, json.dumps(meta, separators=(',', ':'))))
if len(sys.argv) > 1:
    cv = Image.new('RGBA', (W, H))
    for n, im, x, y in L: cv.alpha_composite(im, (x, y))
    k = 8; big = cv.resize((W * k, H * k), Image.NEAREST); pv = Image.new('RGB', (W * k * 3 + 40, H * k))
    for i, bg in enumerate(['#5a1020', '#20242c', '#dfe6ee']):
        p = Image.new('RGBA', big.size, bg); p.alpha_composite(big); pv.paste(p.convert('RGB'), (i * (W * k + 20), 0))
    pv.save(sys.argv[1])
