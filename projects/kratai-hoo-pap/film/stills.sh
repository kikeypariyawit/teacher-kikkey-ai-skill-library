#!/bin/sh
set -eu
export LIB=${LIB:-$HOME/lemo-opuscar}
sh assets.sh
node "$LIB/core/render/still.mjs" "$PWD" --size 1080x1920 --out .work/p 2 31.5 55.1 34
mkdir -p .work/look
cp .work/p/t_2.jpg .work/look/S01.jpg
cp .work/p/t_31.5.jpg .work/look/S07.jpg
cp .work/p/t_55.1.jpg .work/look/S11.jpg
node "$LIB/core/render/still.mjs" "$PWD" --size 1080x1920 --out .work/p --prefix cover_ --q cover 2
cp .work/p/cover_2.jpg cover.jpg
