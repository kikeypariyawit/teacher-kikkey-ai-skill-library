#!/bin/sh
set -eu
# Linear gain preserves the two silences, impact dynamics and rain over the join.
I=$(ffmpeg -nostats -i .work/mix.wav -af ebur128=peak=true -f null - 2>&1|awk '$1=="I:"{print $2}'|tail -1)
DB=$(awk -v i="$I" 'BEGIN {print -14-i}')
ffmpeg -y -v error -i .work/picture.mp4 -i .work/mix.wav -map 0:v -map 1:a -c:v copy -af "volume=${DB}dB,aresample=192000,alimiter=limit=0.805:attack=6:release=90:level=disabled:latency=1,aresample=48000,apad,atrim=end_sample=3024000" -c:a aac -b:a 256k -movflags +faststart -metadata title="กระต่ายหูพับ" -metadata:s:a:0 language=tha kratai-hoo-pap.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,avg_frame_rate,nb_frames,duration -of compact kratai-hoo-pap.mp4
ffmpeg -nostats -i kratai-hoo-pap.mp4 -vn -af ebur128=peak=true -f null - 2>&1|tail -14
