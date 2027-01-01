# One dry click for the plain list, a soft pop and coins for the planner. No tune.
import json, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR, n = 48000, 48000 * 15; rng = np.random.default_rng(3); dry = np.zeros((n, 2)); wet = np.zeros((n, 2))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
filt = lambda x, f, kind='low': sosfilt(butter(2, f, kind, fs=SR, output='sos'), x, axis=0)
def add(buf, t, x, g, pan=0): i = int(t * SR); x = x[:n - i]; buf[i:i + len(x)] += x[:, None] * g * np.array([1 - pan, 1 + pan])
def click(t):  # short, dry, no room around it
    x = np.arange(int(.05 * SR)) / SR; add(dry, t, filt(rng.standard_normal(len(x)), 1500, 'high') * np.exp(-x / .0018) + .5 * np.sin(2 * np.pi * 1900 * x) * np.exp(-x / .004), .42)
def pop(t, m=72):
    x = np.arange(int(.2 * SR)) / SR; y = np.sin(2 * np.pi * (hz(m) * x + 90 * .02 * (1 - np.exp(-x / .02)))) * np.exp(-x / .045); add(dry, t, y, .38); add(wet, t, y, .2)
def coin(t):
    for i, (m, g) in enumerate([(91, 1), (96, 1), (103, .55)]):
        x = np.arange(int(.8 * SR)) / SR; y = (np.sin(2 * np.pi * hz(m) * x) + .25 * np.sin(2 * np.pi * hz(m) * 2.76 * x) * np.exp(-x / .05)) * np.exp(-x / .17) * (1 - np.exp(-x / .001)); add(dry, t + i * .075, y, .2 * g, .15); add(wet, t + i * .075, y, .1 * g)
cues = []
for s in json.load(open('scenes.json')):
    if 'tick' in s: a = s['from'] / 30; cues += [('click', a + 6 / 30), ('pop', a + s['tick'] / 30), ('coin', a + (s['tick'] + 3) / 30)]
cues += [('pop', 346 / 30), ('pop', 390 / 30)]
for k, t in cues: globals()[k](t)
e = np.arange(int(1.1 * SR)) / SR; ir = np.stack([filt(rng.standard_normal(len(e)), 4500) * np.exp(-e / .22) for _ in range(2)], -1); ir /= np.sqrt((ir ** 2).sum(0))
out = dry + .8 * np.stack([fftconvolve(wet[:, c], ir[:, c])[:n] for c in (0, 1)], -1)
out = np.tanh(out / np.abs(out).max() * 1.3); out *= .8 / np.abs(out).max(); wavfile.write('sound.wav', SR, (out * 32767).astype(np.int16)); print(cues)
