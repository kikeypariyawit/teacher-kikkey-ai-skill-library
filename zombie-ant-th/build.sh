#!/bin/sh
# One command: มดซอมบี้ (Zombie Ant) · Colored-Pencil Science Illustration, Thai, 54.5 s, no narration
#   sh build.sh                  events, picture, score + foley mix, master, subtitles (.srt), readcheck, poster
#   WORKERS=3 sh build.sh        render workers (default 3)
#   READSTEP=0.2 sh build.sh     coarser, faster legibility check (default 0.04 s)
# Narration: the ElevenLabs MP3s named in voice/lines.json go in voice/ (not in git); without them the film builds with no voice.
# Needs the Lemo-Opuscar library (LIB) with its core tools and python venv, and the VCSL + VSCO 2 CE sample libraries:
#   sh "$LIB/tools/fetch.sh" instruments vcsl; sh "$LIB/tools/fetch.sh" instruments vsco2ce
# Without a GPU (Linux cloud machines) run with LEMO_ANGLE=swiftshader: about 4 s a frame per worker.
set -e
LIB=${LIB:-/root/lemo-opuscar}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
HERE=$(cd "$(dirname "$0")" && pwd)
PY=${PY:-"$LIB/.venv/bin/python"}
WORKERS=${WORKERS:-3}
NAME=zombie-ant-th
cd "$HERE"
cat src/main.js src/_world.js src/_eng_b.js src/_views.js src/_c2.js src/_labels.js src/_d2.js src/_init.js > main.js
[ -f glyphs.json ] || "$PY" tools/skeleton.py
mkdir -p out stills
cd "$LIB"
"$PY" core/audio/sampler.py --need "$HERE/mix.py"
node core/render/events.mjs "$HERE"
node core/render/video.mjs "$HERE" --fps 24 --workers "$WORKERS" --out "$HERE/out/video.mp4"
"$PY" "$HERE/mix.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/$NAME.mp4" 24 1
"$PY" -c "import json; s=json.load(open('$HERE/texts.json'))['subs']; json.dump([{'t0':a,'t1':b,'text':c} for a,b,c in s], open('$HERE/out/cues.json','w'), ensure_ascii=False)"
"$PY" core/render/srt.py "$HERE/out/cues.json" "$HERE/subtitles_th.srt"
node core/render/readcheck.mjs "$HERE" --step "${READSTEP:-0.04}" > "$HERE/out/readcheck.txt" && echo "readcheck ok" || tail -8 "$HERE/out/readcheck.txt"
ffmpeg -y -loglevel error -ss 2.6 -i "$HERE/$NAME.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
echo "done: $HERE/$NAME.mp4"
