#!/bin/sh
set -eu
base="${ASR_HOME:-$HOME/.codex/tools/short-film}"
model="$base/sherpa-onnx-whisper-small"
for cut in '0 21' '21 22' '43 20'
do
  a=${cut% *}
  b=${cut#* }
  ffmpeg -v error -y -ss "$a" -t "$b" -i "$1" -ac 1 -ar 16000 -af 'apad=pad_dur=4' ".work/check$a.wav"
  "$base/sherpa-onnx-v2.0.4-osx-x64-shared-no-tts/bin/sherpa-onnx-offline" --provider=cpu --num-threads=3 --whisper-language=th --whisper-enable-segment-timestamps=true --whisper-encoder="$model/small-encoder.int8.onnx" --whisper-decoder="$model/small-decoder.int8.onnx" --tokens="$model/small-tokens.txt" ".work/check$a.wav" >".work/$2-$a.json" 2>".work/asr$a.log"
  cat ".work/$2-$a.json"
done
