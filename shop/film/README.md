# The evening film

A vertical film, 1080 x 1920, just under 15 seconds: the real planner on a desk in the evening. The desk, the music and the sounds are made by the code here, nothing is borrowed.

Work in a copy of this folder outside the repository for the big files, or in place (they are git-ignored).

1. `uv venv --python 3.13 venv`, then install `bpy numpy scipy pillow opencv-python-headless OpenEXR` into it. Unpack Open Image Denoise 2.3.3 into `oidn/`.
2. `npm run build` in the project, then `node cap.mjs room cat year style-paris style-academia style-japanese style-boho style-cozy look-moss look-lagoon look-lavender look-espresso look-cranberry` records the planner frame by frame. The film moves close to the cat, so record that clip with `DPR=3`.
3. `node words.cjs` draws the captions.
4. `python scene.py keys 1080 1920 32 0 301 30` renders eleven places of the camera, `MODE=depth python scene.py depth 540 960 1 0 448 1` the depth of every frame.
5. `python comp.py 0 448 1` puts the frames together, `python music.py 14.933` plays the tune.
6. `ffmpeg` joins `out/%04d.png` and `music.wav`.
