"""Pictures for the moon wave (upgraded heavy slash) and the star shields under a foe -> art/fx/wave/
   python3 tools/wave/make_wave.py <folder with charge-vortex.webp and star-shatter.webp>
   moon.webp    the flying crescent, points right (made here, no source)
   shield.webp  small glass star shield, whole (made here)
   vortex.webp  12 frames, charge swirl   \\ our own flipbooks (LTX clips, /mnt/project-files/ai-vfx-flipbook/sheets)
   shatter.webp 10 frames, a star breaks  /  recoloured to the shield's cyan"""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, gaussian_filter1d, zoom
SRC = sys.argv[1] + '/'; O = 'art/fx/wave/'; rng = np.random.default_rng(37)
def lerp(t, stops):
    t = np.clip(t, 0, 1); p = [s[0] for s in stops]; return np.stack([np.interp(t, p, [s[1][k] for s in stops]) for k in range(3)], -1)
def save(rgb, a, n, size):
    im = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), np.clip(a, 0, 1) * 255]).astype('uint8'), 'RGBA').resize(size, Image.LANCZOS); im.save(O + n, quality=88, method=6)

# --- crescent: polar strokes, sharp leading edge, strands that thin out backwards
H, W = 1360, 860; R = 600; cx, cy = W - 70 - R, H / 2; y, x = np.mgrid[0:H, 0:W].astype(np.float32)
r = np.hypot(x - cx, y - cy); th = np.arctan2(y - cy, x - cx); HA = 1.22; u = np.clip(np.abs(th) / HA, 0, 1)
body = np.power(np.clip(1 - u ** 2.1, 0, 1), .8)                       # thickness along the arc
d = (R - r) / R                                                          # 0 at the edge, grows inwards
# strand noise: long along the angle, thin across
nz = gaussian_filter(rng.standard_normal((400, 256)), (0.8, 16)); nz = (nz - nz.min()) / np.ptp(nz)
fine = gaussian_filter(rng.standard_normal((900, 256)), (0.7, 26)); fine = (fine - fine.min()) / np.ptp(fine)
def smp(n, scale): 
    a = np.clip((d + .1) * scale * n.shape[0], 0, n.shape[0] - 1).astype(int); b = np.clip((th / HA + 1) / 2 * (n.shape[1] - 1), 0, n.shape[1] - 1).astype(int); return n[a, b]
s1, s2 = smp(nz, 1.4), smp(fine, 1.5)
T = .30 * body + 1e-4; k = d / T                                       # 0 edge .. 1 inner limit of the solid blade
inside = (np.abs(th) < HA) & (d > 0)
core = np.exp(-(np.clip(d, 0, 9) / (.055 * body + .002)) ** 1.5) * inside
blade = np.clip(1.15 - k, 0, 1) ** .9 * inside * (.45 + .75 * np.clip((s1 - .28) * 2.4, 0, 1))
tail = np.clip(1 - d / (.62 * body + 1e-4), 0, 1) ** 1.5 * inside * np.clip((s2 - .5) * 5.5, 0, 1) * .85
edge = np.clip(1 - np.abs(d) * R / 2.2, 0, 1) * (np.abs(th) < HA)
A = np.clip(core * 1.15 + blade * .95 + tail, 0, 1); A = gaussian_filter(A, 1.0)
glow = zoom(gaussian_filter(np.clip(core + blade * .6, 0, 1)[::4, ::4], 9), 4, order=1)[:H, :W]
c = lerp(np.clip(k * .62 + (1 - s1) * .16, 0, 1), [(0, (255, 255, 255)), (.16, (214, 252, 255)), (.34, (92, 226, 255)), (.6, (62, 128, 255)), (.82, (120, 82, 255)), (1, (120, 60, 230))])
c = c + (255 - c) * np.clip(core * 1.3, 0, 1)[..., None]
a = np.clip(A + glow * .55 * (1 - A), 0, 1); gl = np.array([70, 170, 255.]); w = (A / np.maximum(a, 1e-4))[..., None]
save(c * w + gl * (1 - w), a, 'moon.webp', (430, 680))

# --- star shield: rounded glass star with a lit rim
N = 512; y, x = np.mgrid[0:N, 0:N].astype(np.float32); px, py = (x - N / 2) / (N / 2), (y - N / 2) / (N / 2)
def star(r0, ri, rnd):
    pts = [((r0 if i % 2 == 0 else ri) * np.sin(i * np.pi / 5), -(r0 if i % 2 == 0 else ri) * np.cos(i * np.pi / 5)) for i in range(10)]
    dm = np.full(px.shape, 9., np.float32); s = np.ones(px.shape, np.float32)
    for i in range(10):
        (ax, ay), (bx, by) = pts[i], pts[i - 1]; ex, ey = bx - ax, by - ay; wx, wy = px - ax, py - ay
        t = np.clip((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1); dm = np.minimum(dm, np.hypot(wx - ex * t, wy - ey * t))
        c1, c2, c3 = py >= ay, py < by, ex * wy > ey * wx; f = (c1 & c2 & c3) | (~c1 & ~c2 & ~c3); s = np.where(f, -s, s)
    return s * dm - rnd
sd = star(.60, .335, .085)
fill = np.clip(-sd * 60, 0, 1); rim = np.exp(-((sd + .035) / .034) ** 2); inn = np.exp(-((sd + .12) / .03) ** 2) * .35; gw = np.exp(-np.clip(sd, 0, 9) / .085) * (sd > 0) * .55
sheen = np.clip(1 - np.hypot(px + .16, py + .24) / .42, 0, 1) ** 1.3 * fill
c = lerp((py + .7) / 1.4, [(0, (150, 244, 255)), (.55, (52, 176, 255)), (1, (72, 92, 235))])
c = c + (255 - c) * np.clip(rim * 1.0 + sheen * .75 + inn, 0, 1)[..., None]
save(c, np.clip(fill * .72 + rim + gw, 0, 1), 'shield.webp', (128, 128))

# --- flipbooks
def cells(n, ids, size, cols):
    im = Image.open(SRC + n).convert('RGBA'); w = im.width // 8; out = Image.new('RGBA', (size * cols, size * ((len(ids) + cols - 1) // cols)))
    for i, k in enumerate(ids): out.paste(im.crop((k % 8 * w, k // 8 * w, k % 8 * w + w, k // 8 * w + w)).resize((size, size), Image.LANCZOS), (i % cols * size, i // cols * size))
    return out
cells('charge-vortex.webp', [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22], 192, 6).save(O + 'vortex.webp', quality=80, method=6)
s = np.asarray(cells('star-shatter.webp', [17, 18, 19, 20, 22, 24, 27, 30, 34, 38], 112, 5)).astype(float); L = (s[..., :3].mean(-1) / 255 - .2) * .95
L = np.clip(L, 0, 1); save(lerp(L ** 1.1, [(0, (20, 60, 160)), (.5, (60, 180, 255)), (.8, (150, 240, 255)), (1, (255, 255, 255))]), s[..., 3] / 255, 'shatter.webp', (560, 224))
