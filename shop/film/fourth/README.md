# Fourth film: day and night in one room

14 seconds, 1080x1920, runs in a circle. She waters the flowers in the morning and reads in the evening, in one unbroken view.

1. `npm run build` in the root of the project.
2. Here: `mkdir -p art out`, `node words.cjs`, then `node cap.mjs` with `day`, `dusk`, `night`, `dayturn`, `nightturn` and `label`. Each take may run on its own with its own `PORT`, up to four at a time.
3. `bash make.sh` (Python with numpy, scipy and opencv, and ffmpeg) writes `film.mp4`.

The same minutes are recorded at three hours of the planner, so the pictures fit each other to the pixel and the light can change while she walks. Both things are ticked as tasks on Today: then the camera of the room stays where it is. The string lights are those of the room. The planner shows them all at once, the film lights them one after the other.

Without music: `python3 sound.py plain` writes `plain.wav`, only the birds, the rain, the fire and the ticks. Put it under the finished picture with ffmpeg and `-c:v copy`.
