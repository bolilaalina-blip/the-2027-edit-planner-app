"""The voice of the film (Kokoro, Apache 2.0). Writes a wav per phrase."""
import soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
LINES = {
 'a': "This is my planner. And yes, it has a bedroom.",
 'b1': "My tasks are on the desk.", 'b2': "My habits are in the flowers.", 'b3': "And my books are on the shelf.",
 'c1x': "You don't need to print bingo cards for your goals,", 'c2x': "or punch cards for your habits.", 'c3': "Because you already have them, in your planner.",
 'f': "The twenty twenty-seven planner. For your phone, tablet, and laptop.",
}
for n, t in LINES.items():
    x, sr = k.create(t, voice='af_heart', speed=1.0, lang='en-us')
    e = np.flatnonzero(np.abs(x) > .01); x = x[max(0, e[0] - 700):e[-1] + 2400]
    sf.write(f'p_{n}.wav', x, sr); print(n, round(len(x) / sr, 2), 'peak', round(float(np.abs(x).max()), 2))
