"""Felt piano at 64 beats a minute, birds on the day's side, rain and a fire on the night's side. Made by code. It runs in a circle like the film."""
import sys, numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
from scipy.io import wavfile
SR, T = 48000, 14; n = SR * T; B = T / 15; rng = np.random.default_rng(21)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def filt(x, f, kind='low', o=2): return sosfilt(butter(o, f, kind, fs=SR, output='sos'), x, axis=0)
def add(buf, t, x, g=1, pan=0):  # what rings on after the end comes back at the start
    i = (int(t * SR) + np.arange(len(x))) % n; np.add.at(buf, i, x[:, None] * g * 1.41 * np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]))
def piano(m, d, v):
    f = hz(m); t = np.arange(int(SR * (d + .6))) / SR; y = np.zeros_like(t)
    for det in (-.3, .28):
        for k in range(1, 8):
            fk = f * k * np.sqrt(1 + .0004 * k * k) + det * k * .35
            if fk < 7000: y += np.sin(2 * np.pi * fk * t + k * 1.3 + det) * np.exp(-t * (1.3 + .6 * k) * (f / 330) ** .35) * k ** -1.5 * np.exp(-(1 - v) * k * .6)
    return (y * .5 * (1 - np.exp(-t / .006)) + filt(rng.standard_normal(len(t)) * np.exp(-t / .012), 600) * .18) * np.clip((d + .6 - t) / .45, 0, 1) * v
dry, wet, out = [np.zeros((n, 2)) for _ in range(3)]
BARS = [(53, [60, 64, 69], [(0, 76), (2, 79)]), (52, [60, 64, 67], [(1, 76)]), (50, [57, 60, 65], [(0, 74), (2, 77)]), (46, [58, 62, 65], [(0, 74), (1.5, 72)]), (48, [58, 62, 67], [(0, 70), (2, 72)])]
for b, (bass, ch, tune) in enumerate(BARS):
    t0 = b * 3 * B
    p = piano(bass, 3 * B, .5); add(dry, t0, p, .5, -.15); add(wet, t0, p, .35)
    for i, k in enumerate([0, 1, 2, 1, 2]): p = piano(ch[k], 1.8 * B, .36 + .05 * rng.random()); h = rng.uniform(0, .014); add(dry, t0 + (i + 1) * B / 2 + h, p, .3, .2 - .15 * k); add(wet, t0 + (i + 1) * B / 2 + h, p, .34)
    for q, m in tune: p = piano(m, 2.4 * B, .6); add(dry, t0 + q * B, p, .4, .08); add(wet, t0 + q * B, p, .55)
music = (dry, wet)
t = np.arange(n) / SR; ramp = lambda a, b: np.clip((t - a) / (b - a), 0, 1)
dayside = np.maximum(1 - ramp(4.8, 6.8), ramp(12, 13.4)); nightside = np.maximum(ramp(5.4, 7.2), 1 - ramp(2, 3)) * (1 - .45 * np.maximum(ramp(12, 13.2), 1 - ramp(1.9, 2)))
birds = np.zeros((n, 2))
for s in [.35, 1.15, 2.05, 2.5, 3.7, 4.4, 5.3, 12.6, 13.3]:
    kind, pan, at = rng.integers(0, 3), rng.uniform(-.8, -.1), s
    for j in range(rng.integers(3, 6)):
        d = [.07, .11, .05][kind]; x = np.arange(int(d * SR)) / SR; f0 = [3600, 2900, 4300][kind] * rng.uniform(.95, 1.06); sweep = [-900, 700, -400][kind]
        y = np.sin(2 * np.pi * (f0 * x + sweep * x * x / (2 * d)) + 1.2 * np.sin(2 * np.pi * 38 * x)) * np.sin(np.pi * x / d) ** 1.4; add(birds, at, y, .055 * rng.uniform(.5, 1), pan); at += d + [.05, .09, .03][kind]
rain = filt(filt(rng.standard_normal((n, 2)), 900, 'high'), 6500) * .012 * (1 + .15 * np.sin(2 * np.pi * t / 7))[:, None]
for _ in range(520): d = int(.012 * SR); x = np.arange(d) / SR; add(rain, rng.uniform(0, T), np.sin(2 * np.pi * rng.uniform(1400, 3800) * x) * np.exp(-x / .0022), .035 * rng.random() ** 2, rng.uniform(-.6, .9))
fire = filt(rng.standard_normal((n, 2)), 180) * .02
for _ in range(75): x = np.arange(int(.02 * SR)) / SR; add(fire, rng.uniform(0, T), filt(rng.standard_normal(len(x)), [700, 4200], 'band') * np.exp(-x / rng.uniform(.001, .004)), .22 * rng.random() ** 3, rng.uniform(0, .6))
click = np.zeros((n, 2))
for f in (96, 226):
    x = np.arange(int(.09 * SR)) / SR; add(click, f / 30, filt(rng.standard_normal(len(x)), 1400, 'high') * np.exp(-x / .002) * .5 + np.sin(2 * np.pi * 1150 * x) * np.exp(-x / .012) * .5, .2)
e = np.arange(int(2.2 * SR)) / SR; ir = np.stack([filt(rng.standard_normal(len(e)), 3600) * np.exp(-e / .5) for _ in range(2)], -1); ir /= np.sqrt((ir ** 2).sum(0))
def hall(w):
    r = np.stack([fftconvolve(w[:, c], ir[:, c]) for c in (0, 1)], -1); o = r[:n].copy(); o[:len(r) - n] += r[n:]; return filt(o, 180, 'high')
out = dry + .75 * hall(wet); print('piano rms dB', 20 * np.log10(out.std()))
parts = dict(birds=(birds + .6 * hall(birds)) * dayside[:, None], rain=rain * nightside[:, None], fire=fire * nightside[:, None], click=click + .15 * hall(click))
for k, v in parts.items(): print(k, 'peak', round(float(abs(v).max()), 3))
PLAIN = 'plain' in sys.argv  # only the room: birds, rain, fire and the ticks
if PLAIN: out = sum(v * dict(birds=1.5, rain=2.2, fire=1.1, click=1.1)[k] for k, v in parts.items())
else: out = out + sum(parts.values())
out = np.tanh(out / abs(out).max() * 1.15); out *= (.6 if PLAIN else .5) / abs(out).max()
wavfile.write('plain.wav' if PLAIN else 'sound.wav', SR, (out * 32767).astype(np.int16))
