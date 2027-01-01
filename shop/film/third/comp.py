# The split screen: a plain list above, the real room below. comp.py [frame ...] for stills, without frames the whole film
import sys, glob, json, subprocess, cv2, numpy as np
W, H, N = 1080, 1920, 450
ease = lambda t: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, t)))
art = {k: cv2.imread(f'art/{k}.png', -1).astype(np.float32) for k in 'note0 note1 note2 note3 dust t0 t1 t2 t3 vs b0 b1 b2 b3 e1 e2'.split()}
files = {k: sorted(glob.glob(f'clips/{k}/*')) for k in 'hello coffee stretch flowers full lcoffee-line lstretch-line lflowers-line lcoffee-coin lstretch-coin lflowers-coin'.split()}
cache = {}
def clip(k, i):
    f = files[k]; i = int(min(len(f) - 1, max(0, round(i))))
    if (k, i) not in cache:
        if len(cache) > 40: cache.pop(next(iter(cache)))
        cache[k, i] = cv2.imread(f[i]).astype(np.float32)
    return cache[k, i]
def rounded(w, h, r):
    m = np.zeros((h * 2, w * 2), np.uint8); r *= 2
    cv2.rectangle(m, (r, 0), (w * 2 - r, h * 2), 255, -1); cv2.rectangle(m, (0, r), (w * 2, h * 2 - r), 255, -1)
    for x in (r, w * 2 - r - 1):
        for y in (r, h * 2 - r - 1): cv2.circle(m, (x, y), r, 255, -1)
    return cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
def over(img, pic, x, y, a=1.0, mask=None):
    """`pic` with its own alpha, or with `mask`."""
    x, y = int(round(x)), int(round(y)); h, w = pic.shape[:2]
    x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h)
    if x1 <= x0 or y1 <= y0 or a <= 0: return
    p = pic[y0 - y:y1 - y, x0 - x:x1 - x]; m = (p[..., 3] / 255 if mask is None else mask[y0 - y:y1 - y, x0 - x:x1 - x])[..., None] * a
    img[y0:y1, x0:x1] = img[y0:y1, x0:x1] * (1 - m) + p[..., :3] * m
def sized(pic, k): return pic if abs(k - 1) < .003 else cv2.resize(pic, None, fx=k, fy=k, interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC)
def shown(img, k, cy, t, out=99, grow=True, cx=W / 2):
    """A line of text that pops in at 0 and leaves at `out`."""
    p = sized(art[k], .9 + .1 * ease(t / 5) + .035 * np.sin(min(1, max(0, t / 9)) * np.pi)) if grow else art[k]
    over(img, p, cx - p.shape[1] / 2, cy - p.shape[0] / 2, ease(t / 4 if grow else 1) * ease((out - t) / 4))
# Cream paper, a light grid, a soft pink glow: the same paper as behind the room in the full shot
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
paper = np.zeros((H, W, 3), np.float32) + np.float32([234, 245, 251])
def glow(img, cx, cy, rx, ry, s):
    a = np.clip(1 - np.hypot((xx - cx) / rx, (yy - cy) / ry), 0, 1)[..., None] ** 1.2 * s; img[:] = img * (1 - a) + np.float32([200, 190, 246]) * a
lower = paper.copy(); glow(lower, 540, 1220, 780, 640, .85)
lower[(yy % 72 < 2) | (xx % 72 < 2)] = lower[(yy % 72 < 2) | (xx % 72 < 2)] * .945 + np.float32([59, 29, 140]) * .055
SPLIT = 640  # the plain list takes the upper third
CARD = (70, SPLIT + 218, 940, 725); STRIP = 108
shadow = np.zeros((H, W), np.float32); cv2.rectangle(shadow, (CARD[0] + 6, CARD[1] + 22), (CARD[0] + CARD[2] - 6, CARD[1] + CARD[3] + 16), 1, -1); shadow = cv2.GaussianBlur(shadow, (0, 0), 22)[..., None] * .2
SC = json.load(open('scenes.json'))  # [start, end, clip, tick, [[film frame, clip frame] ...], pill place]
def room(f):
    """The picture of the room in the card at this moment."""
    i = max(k for k, s in enumerate(SC) if f >= s['from'])
    def one(s): a = s['way']; return clip(s['clip'], np.interp(f - s['from'], [p[0] for p in a], [p[1] for p in a]))
    def one_(s):
        a = one(s)
        if s['clip'] != 'hello': return a
        z = 1 + .5 * ease(f / 80); h, w = a.shape[:2]; x, y = .47 * w * (1 - 1 / z), .43 * h * (1 - 1 / z)  # slowly nearer to her
        return cv2.warpAffine(a, np.float32([[z, 0, -x * z], [0, z, -y * z]]), (w, h), flags=cv2.INTER_LINEAR)
    a = one_(SC[i]); k = (f - SC[i]['from'] + 1) / 6
    return a if i == 0 or k >= 1 else a * ease(k) + one_(SC[i - 1]) * (1 - ease(k))
def line(f):
    i = max(k for k, s in enumerate(SC) if f >= s['from']); s = SC[i]; name = s.get('line', 'lcoffee-line')
    return clip(name, 0 if 'tick' not in s else f - s['from'] - s['tick'] + 4)
def card(f):
    x, y, w, h = CARD; c = np.full((h, w, 3), 255, np.float32)
    l = line(f); k = (w - 36) / l.shape[1]; l = cv2.resize(l, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); cut = max(0, len(l) - STRIP + 6) // 2; l = l[cut:len(l) - cut].copy(); l[:26, -14:] = 255; t = (STRIP - len(l)) // 2; c[t:t + len(l), 18:18 + l.shape[1]] = l
    r = room(f); k = w / r.shape[1]; r = cv2.resize(r, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); c[STRIP:] = r[:h - STRIP]
    return c
MASK = rounded(CARD[2], CARD[3], 40)
def pill(img, f):
    for s in SC:
        if 'tick' not in s: continue
        t = f - s['from'] - s['tick'] - 3; end = s['to'] - s['from'] - s['tick'] - 3
        if t < 0 or f >= s['to']: continue
        p = clip(s['line'].replace('-line', '-coin'), 99)
        ink = np.where((p[60:130, 208:] > 150).all(2).any(0))[0]; stop = 208 + next(a for a, b in zip(ink, ink[1:]) if b - a > 22)  # the coin and "+4", without the purse
        p = p[:, :stop + 12]; p = cv2.copyMakeBorder(p, 0, 0, 0, 44, cv2.BORDER_REPLICATE); k = 114 / p.shape[0]; p = cv2.resize(p, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
        m = rounded(p.shape[1], p.shape[0], p.shape[0] // 2); g = .55 + .45 * ease(t / 4) + .09 * np.sin(min(1, t / 9) * np.pi)
        p, m = sized(p, g), cv2.resize(m, None, fx=g, fy=g) if abs(g - 1) >= .003 else m
        cx, cy = s['pill']; cy -= 10 * ease(t / 10); over(img, p, cx - p.shape[1] / 2, cy - p.shape[0] / 2, ease((t + 1) / 3) * ease((end - t) / 3), m)
SLIDE, GONE = 330, 354
def frame(f):
    img = lower.copy()
    if f < GONE:
        k = ease((f - SLIDE) / (GONE - SLIDE)) if f >= SLIDE else 0
        x, y, w, h = CARD
        if k == 0:
            img = img * (1 - shadow); over(img, card(f), x, y, 1, MASK)
            i = max(k for k, s in enumerate(SC) if f >= s['from']); s = SC[i]; t = f - s['from']
            shown(img, f'b{i}', SPLIT + (112 if i == 0 else 110), 99 if i == 0 else t - s['tick'] + 2, 10 ** 6 if i == 0 else s['to'] - s['from'] - s['tick'] + 2, grow=i > 0); pill(img, f)
        else:
            # The card opens until the room is the whole screen
            X, Y, w2, h2 = [int(round(a + (b - a) * k)) for a, b in zip(CARD, (0, 0, W, H))]; q = clip('full', f - SLIDE); q = lift(q)
            sx, sy, sw, sh = [a + (b - a) * k for a, b in zip((20, 560, 1040, 1040 * h / w), (0, 0, W, H))]; sh = sw * h2 / w2
            M = np.float32([[w2 / sw, 0, -sx * w2 / sw], [0, h2 / sh, -sy * h2 / sh]]); z = cv2.warpAffine(q, M, (w2, h2), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE)
            b = ease((f - SLIDE + 1) / 5); c = card(SLIDE - 1)
            if b < 1: z = z * b + cv2.resize(c, (w2, h2)) * (1 - b)
            sh_ = np.zeros((H // 4, W // 4), np.float32); cv2.rectangle(sh_, (X // 4 + 1, Y // 4 + 5), ((X + w2) // 4 - 1, (Y + h2) // 4 + 4), 1, -1)
            img *= 1 - cv2.resize(cv2.GaussianBlur(sh_, (0, 0), 5.5), (W, H))[..., None] * .2
            over(img, z, X, Y, 1, rounded(w2, h2, max(1, int(40 * (1 - k)))))
        top = np.full((SPLIT, W, 3), np.float32([226, 226, 226]), np.float32); up = -int(round((SPLIT + 12) * k))
        g = top
        full = np.zeros((H, W, 3), np.float32); full[:SPLIT] = g
        n = sum(f >= s['from'] + 6 for s in SC if 'tick' in s); over(full, art[f'note{n}'], 0, 0)
        i = max(k_ for k_, s in enumerate(SC) if f >= s['from']); t = f - SC[i]['from']
        if i == 0 or t >= 6: shown(full, f't{i}', 184, 99, 10 ** 6, grow=False)
        d = f - 281
        if 0 <= d < 62:
            px = -70 + d * 20.5; e = np.zeros((40, 110, 4), np.float32); cv2.ellipse(e, (55, 20), (34, 6), 0, 0, 360, (120, 120, 120, 90), -1); over(full, cv2.GaussianBlur(e, (0, 0), 4) * [0, 0, 0, 1] + np.float32([120, 120, 120, 0]), px - 55, 582); py = 566 - abs(np.sin(d * .32)) * 15; R = cv2.getRotationMatrix2D((60, 60), -d * 20.5 / 30 * 57.3 * .55, 1.05); over(full, cv2.warpAffine(art['dust'], R, (120, 120)), px - 60, py - 60)
        if up > -SPLIT: img[:SPLIT + up] = full[-up:SPLIT]
        if k == 0 and i == 0: shown(img, 'vs', SPLIT - 34, 99, 10 ** 6, grow=False)
    else: img = lift(clip('full', f - SLIDE)).copy()
    shown(img, 'e1', 330, f - 346, 390 - 346) if 346 <= f < 390 else None
    if f >= 390: shown(img, 'e2', 330, f - 390, 10 ** 6)
    return np.clip(img, 0, 255).astype(np.uint8)
def lift(q, by=72): return np.vstack([q[:by], q[:H - by]])  # a little lower, one square of the grid
if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] != 'part':
        for f in map(int, sys.argv[1:]): cv2.imwrite(f'out/s{f:04d}.png', frame(f))
    else:
        a, b, out = int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
        p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-c:v', 'ffv1', out], stdin=subprocess.PIPE)
        for f in range(a, b): p.stdin.write(frame(f).tobytes())
        p.stdin.close(); p.wait()
