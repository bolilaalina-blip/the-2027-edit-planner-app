# One room, one camera, from morning to night. comp.py [frame ...] for stills, comp.py part a b out for the film
import sys, subprocess, cv2, numpy as np
cv2.setNumThreads(1)
W, H, N = 1080, 1920, 420  # 14 seconds
ease = lambda t: (lambda t: t * t * (3 - 2 * t))(min(1., max(0., t)))
bgr = lambda h: np.float32([int(h[i:i + 2], 16) for i in (5, 3, 1)])
def pre(p):
    a = cv2.imread(p, -1).astype(np.float32); m = a[..., 3:] / 255; return np.dstack([a[..., :3] * m, m])
cache = {}
def raw(name, i):
    k = (name, i)
    if k not in cache:
        if len(cache) > 14: cache.pop(next(iter(cache)))
        cache[k] = pre(f'clips/{name}/{i:04d}.png')
    return cache[k]
def clip(name, x, n):
    """Between two recorded moments the two are mixed: she moves very little from one to the next."""
    x = min(n - 1, max(0, x)); i = int(x); k = x - i
    return raw(name, i) if k < .06 or i == n - 1 else raw(name, i + 1) if k > .94 else raw(name, i) * (1 - k) + raw(name, i + 1) * k
# ---- the string lights: where the code of the room hangs them, seen through its camera
swag = lambda side, s, t: (lambda a, y: (-2.93, y, a) if side else (a, y, -2.93))(-2.9 + (s + t) * 1.45, 3.4 - np.sin(t * np.pi) * .26)
def seen(p):
    look = np.array([-.12, 1.12, -.12]); up = .56; side = np.pi / 4; eye = look + 25 * 1.04 / (540 / 960) * np.array([np.cos(up) * np.sin(side), np.sin(up), np.cos(up) * np.cos(side)])
    f = look - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); d = np.array(p) - eye; z = d @ f; k = 960 / np.tan(np.pi / 18) / z
    return 540 + d @ r * k, 960 - d @ u * k - 380
ORDER = [(1, s, i) for s in (3, 2, 1, 0) for i in range(7, -1, -1)] + [(0, s, i) for s in range(4) for i in range(8)]  # from the left end to the right one
BULB = np.array([seen(np.array(swag(a, s, (i + .5) / 8)) - [0, .035, 0]) for a, s, i in ORDER])
wire = np.zeros((1160, 1080), np.uint8)
for a in (0, 1):
    for s in range(4):
        pts = np.array([seen(swag(a, s, t / 24)) for t in range(25)]); cv2.polylines(wire, [np.round(pts * 16).astype(np.int32)], False, 255, 9, cv2.LINE_AA, 4)
for x, y in BULB: cv2.circle(wire, (round(x), round(y)), 13, 255, -1)
soft = np.clip(cv2.GaussianBlur(wire, (0, 0), 1.6).astype(np.float32) / 255 * 1.5, 0, 1)
gy, gx = np.mgrid[0:1160, 0:1080].astype(np.float32); near = np.argmin([(gx - x) ** 2 + ((gy - y) * .35) ** 2 for x, y in BULB], 0)
def without(name):
    """What the wall looks like behind the lights, as a correction to add."""
    a, d = raw(name, 0)[..., :3], raw('walk-day', 0)[..., :3]; free = 1 - np.clip(soft * 1.2, 0, 1)[..., None]
    blur = lambda x: cv2.GaussianBlur(x, (0, 0), 7); ratio = blur(a * free) / (blur(d * free) + 1)  # the wall by day, in the light of this hour
    return (np.clip(d * ratio, 0, 255) - a) * soft[..., None]
OFF = {}
LIT = [158 + 62 * i / 63 for i in range(64)]  # the film frame at which each bulb comes on
def unlit(name, pic, f):
    if f > LIT[-1] + 8: return pic
    if name not in OFF: OFF[name] = without(name)
    on = np.float32([ease((f - t) / 6) for t in LIT])[near]; out = pic.copy(); out[..., :3] += OFF[name] * (1 - on)[..., None]; return out
def halo(pic, f):
    """A bulb that has just come on is a little brighter for a moment."""
    for (x, y), t in zip(BULB, LIT):
        k = ease((f - t) / 5) * ease((t + 14 - f) / 9)
        if k > 0:
            x0, y0 = int(x) - 40, int(y) - 40; yy, xx = np.mgrid[y0:y0 + 80, x0:x0 + 80]; ok = np.s_[max(0, y0):y0 + 80, max(0, x0):min(1080, x0 + 80)]; g = np.exp(-((xx - x) ** 2 + (yy - y) ** 2) / 90) * k * .3
            g = g[max(0, -y0):, max(0, -x0):max(0, -x0) + ok[1].stop - ok[1].start][..., None]; pic[ok][..., :3] += g * np.float32([120, 190, 235]) * pic[ok][..., 3:]
    return pic
# ---- which recorded moment belongs to a frame of the film
def day(f):
    if f >= 390: f -= N
    if f < 135: u = (f + 30) * 384 / 165; return clip('water', 128 - abs(u % 256 - 128), 129)  # the can goes to and fro and ends where the walk begins
    return raw('walk-day', min(83, f - 135)) if f < 300 else raw('turn-day', 59 - 2 * (f - 360))
def night(f):
    if f < 90 or f >= 390: return clip('read', 150 + 24 * (1 - np.cos(((f - 390) % N) / 120 * 2 * np.pi)), 200)
    if f < 219: return raw('walk-night', max(0, f - 135))
    if f < 300: return clip('read', (f - 219) / 81 * 150, 200)
    return raw('turn-night', f - 300) if f < 360 else raw('turn-night', 59 - 2 * (f - 360))
def room(f, hour):
    p = day(f) if hour == 'day' else night(f) if hour == 'night' else raw('walk-dusk', min(83, max(0, f - 135)))
    return unlit('walk-' + hour, p, f) if hour != 'day' and 135 <= f < 240 else p
# ---- the paper behind the room
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); rng = np.random.default_rng(5); grain = rng.normal(0, .8, (H, W, 1)).astype(np.float32)
lines = ((yy % 72 < 2) | (xx % 72 < 2))[..., None].astype(np.float32)
glow = lambda cx, cy, rx, ry, p=1.5: np.clip(1 - np.hypot((xx - cx) / rx, (yy - cy) / ry), 0, 1)[..., None] ** p
def paper(base, line, a, spots):
    p = np.zeros((H, W, 3), np.float32) + bgr(base)
    for col, g, s in spots: p = p * (1 - g * s) + bgr(col) * g * s
    return p * (1 - lines * a) + bgr(line) * lines * a
DAY = paper('#fbf4e6', '#8c1d3b', .05, [('#ffe3ae', glow(250, 560, 900, 800), .75), ('#f8cfd2', glow(700, 1380, 800, 560), .5)])
DUSK = paper('#dba79f', '#5a1d38', .05, [('#f7bf8c', glow(330, 760, 900, 800), .8), ('#9a6a8c', glow(540, 1900, 1100, 700), .6)])
NIGHT = paper('#2c1230', '#ffdcc2', .035, [('#5b2546', glow(560, 960, 900, 900), .9), ('#8a4444', glow(620, 820, 620, 480), .35)])
specks = [(rng.uniform(30, 1050), rng.uniform(40, 1880), rng.uniform(1.2, 2.6), rng.integers(1, 4), rng.uniform(0, 6.28)) for _ in range(46)]
def dust(img, f):  # a few specks of light in the evening air
    for x, y, r, n, p in specks:
        a = .16 + .26 * (.5 + .5 * np.sin(2 * np.pi * n * f / N + p)); X, Y = x + 10 * np.sin(2 * np.pi * f / N + p), y + 14 * np.cos(2 * np.pi * f / N + p); x0, y0 = int(X) - 8, int(Y) - 8
        if 0 <= x0 < W - 16 and 0 <= y0 < H - 16: g = np.exp(-((xx[y0:y0 + 16, x0:x0 + 16] - X) ** 2 + (yy[y0:y0 + 16, x0:x0 + 16] - Y) ** 2) / (2 * r * r))[..., None] * a; img[y0:y0 + 16, x0:x0 + 16] = img[y0:y0 + 16, x0:x0 + 16] * (1 - g) + np.float32([175, 215, 255]) * g
    return img
BY = {'day': DAY, 'dusk': DUSK, 'night': NIGHT}; SHADOW = {'day': .17, 'dusk': .25, 'night': .42}
def zoom(f): return .905 + .07 * ease(f / 360) if f < 360 else .975 - .07 * ease((f - 360) / 60)
def scene(f, mix):
    """`mix`: how much of each hour. The paper and the room change together."""
    back = sum(BY[h] * k for h, k in mix.items() if k > 0)
    if mix.get('night', 0) > 0: back = back * (1 - mix['night']) + dust(back.copy(), f) * mix['night']
    pic = sum(room(f, h) * k for h, k in mix.items() if k > 0)
    if 150 < f < 250: pic = halo(pic.copy(), f)
    s = zoom(f); M = np.float32([[s, 0, 540 - 540 * s], [0, s, 1000 - 556 * s]]); pic = cv2.warpAffine(pic, M, (W, H), flags=cv2.INTER_LINEAR if s > .96 else cv2.INTER_AREA)
    sh = cv2.resize(cv2.GaussianBlur(cv2.resize(pic[..., 3], (270, 480), interpolation=cv2.INTER_AREA), (0, 0), 9), (W, H)); sh = np.vstack([np.zeros((34, W), np.float32), sh[:-34]])[..., None] * sum(SHADOW[h] * k for h, k in mix.items())
    back = back * (1 - sh) + np.float32([40, 15, 45]) * sh
    return back * (1 - pic[..., 3:]) + pic[..., :3]
# ---- words and the small label
art = {f'{k}-{n}': cv2.imread(f'art/{k}-{n}.png', -1).astype(np.float32) for k in 'split morning evening tick end'.split() for n in ('day', 'night')}
def over(img, p, cx, cy, a):
    if a <= 0: return
    h, w = p.shape[:2]; x, y = int(round(cx - w / 2)), int(round(cy - h / 2)); m = p[..., 3:] / 255 * a; img[y:y + h, x:x + w] = img[y:y + h, x:x + w] * (1 - m) + p[..., :3] * m
def word(img, k, hour, f, a, b, cy=270, cx=540):
    """Comes in softly at a, is gone at b."""
    k1 = ease((f - a) / 12) if a >= 0 else 1; over(img, art[f'{k}-{hour}'], cx, cy + 14 * (1 - k1), k1 * ease((b - f) / 10))
def label(name):
    out = []
    for i in (0, 1):
        l = cv2.imread(f'art/{name}{i}.png').astype(np.float32); k = 92 / l.shape[0]; l = cv2.resize(l, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); h, w = l.shape[:2]
        m = np.zeros((h * 4, w * 4), np.uint8); cv2.rectangle(m, (h * 2, 0), (w * 4 - h * 2, h * 4), 255, -1); cv2.circle(m, (h * 2, h * 2), h * 2, 255, -1); cv2.circle(m, (w * 4 - h * 2, h * 2), h * 2, 255, -1)
        out.append(np.dstack([l, cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32)]))
    return out
LABEL = {}
def tag(img, name, f, a, tick, b, cy=402):
    if not a <= f < b: return
    if name not in LABEL: LABEL[name] = label(name)
    u, d = LABEL[name]; k = ease((f - tick) / 5); p = u * (1 - k) + d * k; al = ease((f - a) / 10) * ease((b - f) / 10); g = 1 + .05 * np.sin(np.pi * min(1, max(0, (f - tick) / 12)))
    if g > 1.002: p = cv2.resize(p, None, fx=g, fy=g, interpolation=cv2.INTER_LINEAR)
    s = np.zeros((p.shape[0] + 60, p.shape[1] + 60, 4), np.float32); s[30:-30, 30:-30, 3] = p[..., 3] * .3; s = cv2.GaussianBlur(s, (0, 0), 10); s[..., :3] = (40, 15, 45)
    over(img, s, 540, cy + 10, al); over(img, p, 540, cy + 10 * (1 - ease((f - a) / 12)), al)
TICKS = (96, 226)
def line_at(f): return 540 if f < 58 else 540 + 620 * ease((f - 58) / 30) if f < 90 else -80 + 620 * ease((f - 360) / 30)
def frame(f):
    if f < 88 or f >= 360:
        x = line_at(f); a, b = scene(f, {'day': 1}), scene(f, {'night': 1})
        for img, h in ((a, 'day'), (b, 'night')):
            if f < 88: word(img, 'split', h, f, -1, 74, cx=522)
            else: word(img, 'end', h, f, 370, 999); word(img, 'tick', h, f, 306, 366)
        if 78 <= f < 90: word(a, 'morning', 'day', f, 78, 999, 262)
        k = np.clip((xx - x) / 14 + .5, 0, 1)[..., None]; img = a * (1 - k) + b * k
        g = (np.exp(-((xx - x) / 2.2) ** 2) * .85 + np.exp(-((xx - x) / 16) ** 2) * .28)[..., None]; img = img * (1 - g) + np.float32([225, 240, 255]) * g
        if f < 88: tag(img, 'flowers', f, 84, TICKS[0], 152)
    else:
        a, b = ease((f - 150) / 30), ease((f - 174) / 40); img = scene(f, {'day': (1 - a) * (1 - b), 'dusk': a * (1 - b), 'night': b})
        word(img, 'morning', 'day', f, 78, 156, 262); word(img, 'evening', 'night', f, 208, 300, 262); word(img, 'tick', 'night', f, 306, 366)
        tag(img, 'flowers', f, 84, TICKS[0], 152); tag(img, 'read', f, 213, TICKS[1], 298)
    return np.clip(img + grain, 0, 255).astype(np.uint8)
if __name__ == '__main__':
    if sys.argv[1] != 'part':
        for f in map(int, sys.argv[1:]): cv2.imwrite(f'out/s{f:04d}.png', frame(f))
    else:
        a, b, out = int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
        p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-c:v', 'libx264', '-qp', '0', '-preset', 'ultrafast', '-pix_fmt', 'yuv444p', out], stdin=subprocess.PIPE)
        for f in range(a, b): p.stdin.write(frame(f).tobytes())
        p.stdin.close(); p.wait()
