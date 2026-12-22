#!/bin/sh
set -eu
cd "$(dirname "$0")"
export LIB=${LIB:-$HOME/lemo-opuscar}
export JOBS=${JOBS:-4}
[ -d "$LIB" ] || git clone --depth 1 https://github.com/lemomo-ai/lemo-opuscar "$LIB"
if [ ! -x "$LIB/.venv/bin/python" ] || [ ! -d "$LIB/node_modules/three" ]; then
  sh "$LIB/plugin/skills/lemo-opuscar/scripts/setup.sh" deps
fi
sh assets.sh
if [ -z "${VOICE_DIR:-}" ]; then
  if [ ! -x .work/tts/bin/python ]; then
    PY=$(command -v python3.12 || command -v python3)
    "$PY" -m venv .work/tts
  fi
  .work/tts/bin/python -c "import edge_tts,gtts" 2>/dev/null || .work/tts/bin/python -m pip install edge-tts gTTS
  .work/tts/bin/python voice.py
fi
if [ "${REUSE_PICTURE:-0}" != 1 ];then
  sh stills.sh
  node render.mjs 1080
fi
sh finish.sh
"$LIB/.venv/bin/python" qa.py
