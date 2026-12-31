"""Puts the film together. comp.py first last step  (frames as jpg in out/)"""
import sys, json, os, glob, numpy as np, cv2
cv2.setNumThreads(1)
from dn import load, tone
W, H, N, FPS = 1080, 1920, 750, 30
way = {int(k): v for k, v in json.load(open('way.json')).items()}; keys_t = json.load(open('track.json'))
KEY = [k for k in range(0, 301, 30) if os.path.exists(f'keys/{k:04d}.exr')]
B = .625
# clip, first beat, frames taken from its own beginning
CUTS = [('home', 0), ('desk', 6), ('flowers', 9), ('shelf', 12), ('bingo', 15), ('cards', 22), ('page-week', 28), ('page-month', 29), ('page-money', 30), ('page-year', 31), ('look-moss', 32), ('look-lagoon', 33), ('look-lavender', 34), ('look-espresso', 35), ('look-cranberry', 36)]
ROOM = (724, 428, 1.38)
# how close we look at the page: frame, middle, times
NEAR = {'home': [(0, 575, 385, 2.35), (26, 575, 385, 2.2), (74, *ROOM)], 'desk': [(0, *ROOM)], 'flowers': [(0, *ROOM)], 'shelf': [(0, *ROOM)], 'bingo': [(0, 600, 375, 1), (28, 690, 398, 1.2), (70, 690, 398, 1.2), (100, 724, 398, 1.27)], 'cards': [(0, 724, 400, 1.2), (110, 724, 400, 1.32)]}
START = [round(b * B * FPS) for _, b in CUTS]
WORDS = [(0, 6), (6, 9), (9, 12), (12, 15), (15, 22), (22, 28), (28, 32), (32, 40)]
words = [cv2.imread(f'word{i}.png', -1).astype(np.float32) / 255 for i in range(len(WORDS))]
def content(i):
    k = max(j for j, s in enumerate(START) if s <= i); name = CUTS[k][0]; n = len(os.listdir(f'clips/{name}'))
    c = cv2.imread(f'clips/{name}/{min(n - 1, i - START[k]):04d}.jpg')[..., ::-1]
    if name in NEAR:
        K = NEAR[name]; f = i - START[k]; h, w = c.shape[:2]; e = max(j for j, p in enumerate(K) if p[0] <= f)
        if e + 1 < len(K): g = (f - K[e][0]) / (K[e + 1][0] - K[e][0]); g = g * g * (3 - 2 * g); cx, cy = (K[e][m] + (K[e + 1][m] - K[e][m]) * g for m in (1, 2)); z = np.exp(np.log(K[e][3]) * (1 - g) + np.log(K[e + 1][3]) * g)
        else: cx, cy, z = K[e][1:]
        s = w / 1200; x0 = np.clip(cx - 600 / z, 0, 1200 - 1200 / z) * s; y0 = np.clip(cy - 375 / z, 0, 750 - 750 / z) * s
        if z > 1.001:
            W2 = min(w, 1900); H2 = round(W2 * h / w); u = z * W2 / w; c = cv2.warpAffine(c, np.float32([[u, 0, -x0 * u], [0, u, -y0 * u]]), (W2, H2), flags=cv2.INTER_AREA if u < 1 else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    return c
to_lin = lambda x: np.where(x <= .04045, x / 12.92, ((x + .055) / 1.055) ** 2.4)
LUT = to_lin(np.arange(256) / 255).astype(np.float32)
rng = np.random.default_rng(5)
cache = {}
def key(k):
    if k not in cache:
        if not os.path.exists(f'keys/{k:04d}.npz'):
            p = load(f'keys/{k:04d}.exr'); np.savez(f'keys/{k:04d}.npz', **{a: b.astype(np.float16) for a, b in p.items()})
        z = np.load(f'keys/{k:04d}.npz'); cache[k] = {a: z[a].astype(np.float32) for a in z.files}
        for o in list(cache):
            if abs(o - k) > 30: del cache[o]
    return cache[k]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
def world(depth, t):
    f = t['fx'] * W; m = np.array(t['m'], np.float32)
    x, y = (xx + .5 - W / 2) / f, -(yy + .5 - H / 2) / f
    d = np.stack([x, y, -np.ones_like(x)], -1) * depth[..., None]  # Z depth along the camera axis
    return d @ m[:3, :3].T + m[:3, 3]
def look(P, t):
    f = t['fx'] * W; m = np.array(t['m'], np.float32); c = (P - m[:3, 3]) @ m[:3, :3]
    return (c[..., 0] / -c[..., 2] * f + W / 2 - .5).astype(np.float32), (-c[..., 1] / -c[..., 2] * f + H / 2 - .5).astype(np.float32)
import OpenEXR
def depth(i):
    ch = {k: v for p in OpenEXR.File(f'depth/{i:04d}.exr').parts for k, v in p.channels.items()}
    z = next(v.pixels for k, v in ch.items() if k.endswith('Depth.Z') or k.endswith('.Depth')); z = np.asarray(z, np.float32); z = z[..., 0] if z.ndim == 3 else z
    z = np.minimum(z, 60); return cv2.resize(cv2.medianBlur(z, 3), (W, H), interpolation=cv2.INTER_LINEAR)
def noise(t, s): return (np.sin(t * 7.1 + s) + .6 * np.sin(t * 12.7 + s * 2) + .4 * np.sin(t * 23.3 + s * 3)) / 2
sm_seed = rng.standard_normal((260, 64)).astype(np.float32); sm = cv2.GaussianBlur(np.tile(cv2.GaussianBlur(np.tile(sm_seed, (3, 1)), (0, 0), 7), (1, 1)), (0, 0), 2)[260:520]; sm = (sm - sm.min()) / (sm.max() - sm.min())
def frame(i):
    t = i / FPS; w = way[i]; q = w['q']; a = min(int(q // 30) * 30, 270); b = a + 30
    P = world(depth(i), w); mix = (q - a) / 30; img = {}
    for k, g in ((a, 1 - mix), (b, mix)):
        if g < 1e-4: continue
        u, v = look(P, keys_t[str(k)]); src = key(k)
        for n in src: img[n] = img.get(n, 0) + g * cv2.remap(src[n], u, v, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    c = content(i); C = LUT[c]
    avg = C.reshape(-1, 3).mean(0); fl = 1 + .07 * noise(t, 1)
    out = img['room'] + img['candle'] * fl + img['fairy'] * (1 + .015 * noise(t * .6, 4)) + img['screen'] * avg * 2.6
    # the picture on the screen
    dst = np.float32(w['screen']) * [W, H]; h, wd = c.shape[:2]; SS = 2
    x0, y0 = np.floor(dst.min(0)).astype(int) - 2; x1, y1 = np.ceil(dst.max(0)).astype(int) + 2
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [wd, 0], [wd, h], [0, h]]), np.float32((dst - [x0, y0]) * SS))
    size = ((x1 - x0) * SS, (y1 - y0) * SS)
    pic = cv2.resize(cv2.warpPerspective(C, M, size, flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA)
    msk = cv2.resize(cv2.warpPerspective(np.ones((h, wd), np.float32), M, size, flags=cv2.INTER_LINEAR), (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA)[..., None]
    X0, Y0 = max(0, x0), max(0, y0); X1, Y1 = min(W, x1), min(H, y1); pic = np.maximum(pic[Y0-y0:Y1-y0, X0-x0:X1-x0], 0); msk = msk[Y0-y0:Y1-y0, X0-x0:X1-x0]
    # steam over the tea
    mx, my = np.array(w['mug']) * [W, H]; sw, sh = 190, 330; off = int(i * 1.7) % 260
    tex = np.roll(sm, -off, 0)[:200]; tex = cv2.resize(tex, (sw, sh)); yy_ = np.linspace(1, 0, sh)[:, None]; xx_ = np.linspace(-1, 1, sw)[None]; bend = .25 * np.sin(yy_ * 5 - t * 1.3) * yy_
    fade = np.exp(-((xx_ - bend) / (.28 + .3 * yy_)) ** 2) * np.clip(yy_ / .12, 0, 1) * (1 - yy_) ** 1.4
    st = (np.clip(tex - .42, 0, 1) * 2.2 * fade * .14).astype(np.float32)[..., None]
    sx, sy = int(mx - sw / 2 + 4), int(my - sh + 22); lx = max(0, -sx); s_ = out[sy:sy + sh, sx + lx:sx + sw]; s_ += st[:, lx:] * np.float32([1, .72, .6]) * .55
    # the flame
    fx, fy = np.array(w['flame']) * [W, H]; tx, ty = np.array(w['tip']) * [W, H]; L = (fy - ty) * (1 + .07 * noise(t * .8, 2)); lean = .10 * np.sin(t * 2.1) + .05 * np.sin(t * 5.3)
    r = 130; x, y = np.meshgrid(np.arange(-r, r), np.arange(-r - 40, r - 40)); fxi, fyi = int(fx), int(fy); u = (fy - (y + fyi)) / L; v = (x + fxi - fx) / L - lean * np.clip(u, 0, 1.2) ** 2
    wd_ = .19 * np.sin(np.pi * np.clip(u, 0, 1) ** .6) * (1 - .25 * np.clip(u, 0, 1)); body = np.clip((wd_ - np.abs(v)) / .035, 0, 1) * ((u > 0) & (u < 1))
    body = cv2.GaussianBlur(body.astype(np.float32), (0, 0), 3.2)[..., None]; uu = np.clip(u, 0, 1)[..., None]
    col = np.float32([1, .30, .06]) * (1 - np.clip(uu * 2.6, 0, 1)) + np.float32([1, .74, .36]) * np.clip(uu * 2.6, 0, 1)
    ys, xs = slice(fyi - r - 40, fyi + r - 40), slice(fxi - r, fxi + r); out[ys, xs] = out[ys, xs] * (1 - body) + col.astype(np.float32) * body * 7 * fl
    # what is bright glows a little
    sml = cv2.resize(out, (W // 4, H // 4), interpolation=cv2.INTER_AREA); hot = np.clip(sml - .8, 0, 6)
    glow = cv2.GaussianBlur(hot, (0, 0), 7) * .16 + cv2.GaussianBlur(hot, (0, 0), 32) * .20
    scr = np.zeros_like(sml); full = np.zeros_like(out); full[Y0:Y1, X0:X1] = pic * msk; scr = cv2.GaussianBlur(cv2.resize(full, (W // 4, H // 4), interpolation=cv2.INTER_AREA), (0, 0), 22) * .10
    out = out + cv2.resize(glow + scr, (W, H), interpolation=cv2.INTER_LINEAR)
    vig = 1 - .28 * (((xx / W - .5) * 1.1) ** 2 + ((yy / H - .5) * .95) ** 2)[..., None] * 1.6
    o = tone(out * vig * 1.12)
    # the screen keeps the true colours of the planner
    s8 = np.clip(pic, 0, 1) ** (1 / 2.2); veil = o[Y0:Y1, X0:X1] * .10
    o[Y0:Y1, X0:X1] = o[Y0:Y1, X0:X1] * (1 - msk) + np.clip(s8 * .985 + veil, 0, 1) * msk
    o += rng.normal(0, .0055, (H, W, 1))
    # words
    for k, (p, z) in enumerate(WORDS):
        s, e = p * B * FPS, z * B * FPS
        if s <= i < e:
            al = 1 if k == 0 and i < 8 else np.clip((i - s + 1) / 6, 0, 1); al = al if k == len(WORDS) - 1 else al * np.clip((e - i) / 4, 0, 1)
            W_ = words[k]; dy = int((1 - al) * 10) if i - s < 8 else 0; y0_ = 64 + dy; A = W_[..., 3:] * al
            o[y0_:y0_ + 360] = o[y0_:y0_ + 360] * (1 - A) + W_[..., 2::-1] * A
    return (np.clip(o, 0, 1) * 255 + .5).astype(np.uint8)[..., ::-1]
if __name__ == '__main__':
    os.makedirs('out', exist_ok=True)
    for i in range(*map(int, sys.argv[1:4])): cv2.imwrite(f'out/{i:04d}.png', frame(i), [cv2.IMWRITE_PNG_COMPRESSION, 1])
