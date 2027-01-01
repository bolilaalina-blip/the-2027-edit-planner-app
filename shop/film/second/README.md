# The second film: the room, bingo and punch cards, with a voice

25 seconds, 1080 x 1920, on the same desk as the first film. It needs `keys/`, `track.json`, `dn.py`, `scene.py` and `oidn/` of the first film next to these files.

1. `python photos.py mount`, then `sea`, `books`, `peony`, `tea`: pictures for the bingo squares, made in 3D. The coffee is the CC0 photograph by Rachel Michetti that comes with scikit-image. Save them as jpg, 420 x 420, in `ph/`.
2. `node cap.mjs home desk flowers shelf bingo cards page-week page-month page-money page-year look-moss look-lagoon look-lavender look-espresso look-cranberry` records the planner.
3. `node words.cjs` draws the captions.
4. `python say.py` speaks. The voice is Kokoro, Apache 2.0: `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the releases of kokoro-onnx. No real person is imitated.
5. `TOTAL=750 MODE=depth python scene.py depth 540 960 1 0 750 1`, then `python comp.py 0 750 1` and `python music.py 25`. The places of the phrases are in `voice.json`, those of the clicks in `events.json`. `python music.py 25 plain` leaves only the voice and the clicks, in `plain.wav`.
