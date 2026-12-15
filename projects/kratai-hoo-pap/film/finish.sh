#!/bin/sh
set -eu
export LIB=${LIB:-$HOME/lemo-opuscar}
export OPENBLAS_NUM_THREADS=1
"$LIB/.venv/bin/python" mix.py
ffmpeg -loglevel error -y -f concat -safe 0 -i .work/v1080/join.txt -c copy .work/picture.mp4
sh mux.sh
