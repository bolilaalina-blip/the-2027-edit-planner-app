"""A small evening tune for the film, played by code: felt piano, soft pad, light brushes, and the clicks of the screen."""
import numpy as np, sys
from scipy.signal import fftconvolve, butter, sosfilt
from scipy.io import wavfile
SR = 48000; B = .625; T = 15.0; rng = np.random.default_rng(3)
n = int(SR * (T + 2)); dry = np.zeros((n, 2)); wet = np.zeros((n, 2))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def lp(x, f, o=2): return sosfilt(butter(o, f, fs=SR, output='sos'), x, axis=0)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x, axis=0)
def add(buf, t, x, g=1, pan=0):
    i = int(t * SR); x = x[:max(0, n - i)]; buf[i:i+len(x), 0] += x * g * np.cos((pan + 1) * np.pi / 4) * 1.41; buf[i:i+len(x), 1] += x * g * np.sin((pan + 1) * np.pi / 4) * 1.41
def piano(m, d, v=1.0):
    f = hz(m); t = np.arange(int(SR * (d + .5))) / SR; y = np.zeros_like(t)
    for det in (-.35, .3):
        for k in range(1, 9):
            fk = f * k * np.sqrt(1 + .0004 * k * k) + det * k * .35
            if fk > 9000: break
            y += np.sin(2 * np.pi * fk * t + k * 1.3 + det) * np.exp(-t * (1.7 + .7 * k) * (f / 330) ** .35) * k ** -1.35 * np.exp(-(1 - v) * k * .5)
    y *= 1 - np.exp(-t / .004); y *= np.clip((d + .5 - t) / .35, 0, 1)
    knock = lp(rng.standard_normal(len(t)) * np.exp(-t / .012), 700) * .25
    return (y * .5 + knock) * v
CH = [(53, [60, 64, 67, 72]), (50, [60, 65, 69, 72]), (46, [58, 62, 65, 69]), (48, [58, 62, 64, 67]), (45, [60, 64, 67, 72]), (53, [60, 64, 69, 72])]
TUNE = [[(0, 76), (1.5, 79), (2, 77), (3, 72)], [(0, 74), (1, 77), (2, 81), (3.5, 79)], [(0, 77), (1.5, 74), (2.5, 76), (3, 77)], [(0, 79), (1, 76), (2, 74), (3, 72)], [(0, 76), (1, 79), (2, 84), (3, 81)], [(0, 81), (1, 77)]]
for b, ((bass, ch), tune) in enumerate(zip(CH, TUNE)):
    t0 = b * 4 * B
    for buf, g in ((dry, .5), (wet, .3)):
        add(buf, t0, piano(bass, 4 * B, .6), g * .9, -.2); add(buf, t0 + 2 * B, piano(bass + 12 if b % 2 else bass + 7, 2 * B, .45), g * .7, -.2)
    for i, k in enumerate([0, 1, 2, 3, 2, 1, 2, 1]):
        if b == 5 and i > 3: break
        p = piano(ch[k], 1.4 * B, .42 + .06 * rng.random()); h = rng.uniform(0, .012)
        add(dry, t0 + i * B / 2 + h, p, .3, .25 - .15 * k); add(wet, t0 + i * B / 2 + h, p, .3)
    for q, m in tune:
        p = piano(m, 1.8 * B, .72); add(dry, t0 + q * B, p, .42, .1); add(wet, t0 + q * B, p, .5)
    t = np.arange(int(SR * (4 * B + 1.2))) / SR  # pad
    env = np.clip(t / .9, 0, 1) * np.clip((4 * B + 1.2 - t) / 1.2, 0, 1)
    pad = sum(np.sin(2 * np.pi * hz(m) * (1 + d) * t + m) for m in ch for d in (-.0016, .0016)) * env
    add(wet, t0, lp(pad, 900), .010)
if True:  # brushes and a heartbeat of a kick, from the second bar
    for i in range(8, 46):
        t = np.arange(int(.09 * SR)) / SR; x = hp(rng.standard_normal(len(t)), 5000) * np.exp(-t / .022) * (1 - np.exp(-t / .004))
        add(dry, i * B / 2 + (.02 if i % 2 else 0), x, .07 if i % 2 else .04, .3)
        if i % 4 == 0: tk = np.arange(int(.3 * SR)) / SR; add(dry, i * B / 2, np.sin(2 * np.pi * (52 * tk + 34 * .03 * (1 - np.exp(-tk / .03)))) * np.exp(-tk / .1), .26)
def click(t): x = np.arange(int(.03 * SR)) / SR; add(dry, t, hp(rng.standard_normal(len(x)), 1800) * np.exp(-x / .0025), .32); add(dry, t + .07, hp(rng.standard_normal(len(x)), 2600) * np.exp(-x / .002), .25)
def coin(t):
    for i, (m, g) in enumerate([(96, 1), (101, .9), (108, .5)]): x = np.arange(int(.7 * SR)) / SR; y = np.sin(2 * np.pi * hz(m) * x) * np.exp(-x / .16); add(dry, t + i * .075, y, .11 * g, .2); add(wet, t + i * .075, y, .06 * g)
def pop(t, m): x = np.arange(int(.16 * SR)) / SR; y = np.sin(2 * np.pi * (hz(m) * x + 90 * .02 * (1 - np.exp(-x / .02)))) * np.exp(-x / .035); add(dry, t, y, .2); add(wet, t, y, .15)
import json
for e in json.load(open('events.json')): dict(click=click, coin=coin, pop=pop)[e[0]](*e[1:])
ir_t = np.arange(int(1.9 * SR)) / SR; ir = np.stack([lp(rng.standard_normal(len(ir_t)), 4200) * np.exp(-ir_t / .42) for _ in range(2)], -1); ir /= np.sqrt((ir ** 2).sum(0))
rev = np.stack([fftconvolve(hp(wet, 220)[:, c], ir[:, c])[:n] for c in (0, 1)], -1)
hiss = lp(hp(rng.standard_normal((n, 2)), 300), 3500) * .0016
x = hp(dry + rev * .30, 32) + hiss
L = float(sys.argv[1]); x = x[:int(L * SR)]; e = np.arange(len(x)) / SR
x *= (np.clip(e / .02, 0, 1) * np.clip((L - e) / .9, 0, 1) ** 1.3)[:, None]
x = np.tanh(x / np.abs(x).max() * 1.25) * .82
wavfile.write('music.wav', SR, (x * 32767).astype(np.int16)); print('peak', np.abs(x).max(), 'rms dB', 20 * np.log10(np.sqrt((x ** 2).mean())))
