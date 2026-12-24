"""Storm sky + wind spiral for the 3-phase Tempest fight: 
   python3 tools/tmp3/make_sky.py <out folder> <mud_road_puresky.jpg, top 52% of the picture>   -> sky.png (1600x1000), eye.png (1024 square, spiral of cloud, turns clockwise = the arms trail), band.png (1024x512, tiles sideways)"""
import sys, os, cv2, numpy as np
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
def fb(h, w, beta, lo, seed, sx=1, sy=1):
    r = np.random.default_rng(seed); fy = np.fft.fftfreq(h)[:, None] * h * sy; fx = np.fft.fftfreq(w)[None] * w * sx; k = np.hypot(fx, fy)
    a = np.where(k < lo, 0, 1 / np.maximum(k, 1) ** beta); f = np.fft.ifft2(np.fft.fft2(r.normal(size=(h, w))) * a).real; o = f.argsort(axis=None).argsort().reshape(h, w) / (h * w); return o.astype(np.float32)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def lit(d, k=9, s=2.2):      # light from the upper left on a height field
    d = cv2.GaussianBlur(d, (0, 0), s); gx = cv2.Sobel(d, cv2.CV_32F, 1, 0, ksize=3); gy = cv2.Sobel(d, cv2.CV_32F, 0, 1, ksize=3); return np.clip(.5 + (gx * .8 + gy) * k, 0, 1)
mix = lambda a, b, t: np.float32(a) + (np.float32(b) - np.float32(a)) * t[..., None]
save = lambda n, rgb, a=None: cv2.imwrite(f'{OUT}/{n}.png', (np.dstack([rgb[..., ::-1]] + ([a] if a is not None else [])) .clip(0, 1) * 255).astype(np.uint8))
# --- sky: real storm clouds (Poly Haven mud_road_puresky, CC0, top half of the tonemapped jpg), graded dark teal; the same clouds upside down = the sea of cloud below
W, H = 1600, 1000; y, x = np.mgrid[0:H, 0:W].astype(np.float32); u, v = x / W, y / H
src = cv2.cvtColor(cv2.imread(sys.argv[2]), cv2.COLOR_BGR2GRAY).astype(np.float32) / 255; hz = .72
yaw, pitch = 2 * np.pi * .50, .50; X, Y = (u - .5) * 2.1, (hz - v) * 1.45; el = np.arctan2(np.abs(Y) + .012, np.hypot(X, 1)); az = yaw + np.arctan(X)
az = np.where(v > hz, az + 2.1, az); el = np.where(v > hz, el * 1.5, el)
c = cv2.remap(src, (az / 6.28318 % 1 * src.shape[1]).astype(np.float32), ((1.5708 - el) / 1.5708 / 1.04 * src.shape[0]).astype(np.float32), cv2.INTER_LINEAR)
for s_, g_ in ((60, .55), (14, .9), (3, .5)): c = c + (c - cv2.GaussianBlur(c, (0, 0), s_)) * g_ * 1.6
lo, hi = np.percentile(c, (2, 98)); c = np.clip((c - lo) / (hi - lo), 0, 1); hole = np.exp(-(((u - .62) / .36) ** 2 + ((v - .46) / .36) ** 2)); c = c * (.45 + .75 * hole)
rgb = np.stack([np.interp(c, (0, .3, .6, .95, 1.5), q) for q in ((.012, .040, .13, .42, .78), (.030, .100, .25, .60, .92), (.042, .125, .28, .60, .88))], -1).astype(np.float32)
rgb *= (1 - .62 * ss(hz + .04, 1.0, v))[..., None]; rgb *= (1 - .35 * ss(.35, 0, v))[..., None]; hzv = np.exp(-((v - hz) / .035) ** 2) * (.35 + .65 * hole); rgb = rgb + (np.float32((.16, .30, .32)) - rgb) * (hzv * .85)[..., None]; save('sky', cv2.GaussianBlur(rgb, (0, 0), .8))
# --- eye: noise laid out along a log spiral
N = 1024; yy, xx = np.mgrid[0:N, 0:N].astype(np.float32); xx = (xx - N / 2 + .5) / (N / 2); yy = (yy - N / 2 + .5) / (N / 2); r = np.hypot(xx, yy); th = np.arctan2(yy, xx)
P = fb(512, 1024, 1.8, 2, 11, 1.0, .55); Q = fb(512, 1024, 1.45, 7, 12, .7, 1.6); lr = np.log(np.maximum(r, .02)); tt = th / 6.28318 + lr * .42
smp = lambda T, a, b: cv2.remap(np.pad(T, ((1, 1), (1, 1)), 'wrap'), ((a % 1) * T.shape[1] + .5).astype(np.float32), ((b % 1) * T.shape[0] + .5).astype(np.float32), cv2.INTER_LINEAR)
arms = .5 + .5 * np.sin(6.28318 * tt * 3 + smp(P, tt, lr * .5) * 5); d = smp(P, tt, lr * .55) * .45 + smp(Q, tt * 2, lr * 1.3) * .22 + arms * .33; l = lit(d, 7, 1.6)
a = ss(.40, .80, d) * ss(.10, .30, r) * (1 - ss(.80, .99, r)); save('eye', mix((.10, .24, .26), (.80, .97, .93), l * .75 + arms * .2), a)
# --- band: streaks of racing cloud, tiles sideways
d = fb(512, 1024, 1.9, 2, 21, 4.0, .8) * .6 + fb(512, 1024, 1.5, 6, 22, 6.0, .8) * .4; l = lit(d, 6, 1.6); vv = np.mgrid[0:512, 0:1024][0] / 511.
save('band', mix((.05, .12, .14), (.62, .86, .82), l * .8 + d * .2), ss(.36, .78, d) * np.sin(np.pi * vv).clip(0, 1) ** .8)
