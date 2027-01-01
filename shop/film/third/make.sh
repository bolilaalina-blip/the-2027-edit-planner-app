PY=${PY:-python3}
for k in 0 1 2; do OMP_NUM_THREADS=1 $PY comp.py part $((k * 150)) $((k * 150 + 150)) out/p$k.mkv & done; $PY sound.py; wait
printf "file p0.mkv\nfile p1.mkv\nfile p2.mkv\n" > out/l.txt
ffmpeg -v error -y -f concat -i out/l.txt -i sound.wav -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset medium -crf 17 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -ar 48000 -t 15 -movflags +faststart film.mp4 && echo done
