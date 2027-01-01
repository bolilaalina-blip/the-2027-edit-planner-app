PY=${PY:-python3}
rm -f film.mp4
for k in 0 1 2; do $PY comp.py part $((k * 140)) $((k * 140 + 140)) out/p$k.mkv & done; $PY sound.py; wait
printf "file p0.mkv\nfile p1.mkv\nfile p2.mkv\n" > out/l.txt
ffmpeg -v error -y -f concat -i out/l.txt -i sound.wav -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset medium -crf 16 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -ar 48000 -t 14 -movflags +faststart film.mp4 && echo done
