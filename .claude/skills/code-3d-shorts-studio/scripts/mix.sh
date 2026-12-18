#!/bin/bash
# Mix VO + music + one impact SFX onto the silent render, loudness-normalised for Shorts (-14 LUFS).
# usage: tools/mix.sh <ep-dir> <vo_delay_s> <sfx_time_s> <duration_s>
#   expects <ep>/out/silent.mp4 and <ep>/audio/{vo.mp3,music.mp3,sfx_shatter.mp3}; writes <ep>/out/final.mp4
set -euo pipefail
EP="$1"; VOD="$2"; SFX="$3"; DUR="$4"
FF="$(dirname "$0")/node_modules/ffmpeg-static/ffmpeg"
A="$EP/audio"
ms() { python3 -c "print(int(float('$1')*1000))"; }
FADE=$(python3 -c "print(float('$DUR')-1.2)")
"$FF" -y -loglevel error -i "$EP/out/silent.mp4" -i "$A/vo.mp3" -i "$A/music.mp3" -i "$A/sfx_shatter.mp3" -filter_complex "
[1:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay=$(ms $VOD)|$(ms $VOD),apad,atrim=0:$DUR,asplit=2[vo][key];
[2:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.42,atrim=0:$DUR,afade=t=in:d=0.4,afade=t=out:st=$FADE:d=1.2[mu];
[mu][key]sidechaincompress=threshold=0.04:ratio=5:attack=25:release=450:makeup=1[duck];
[3:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay=$(ms $SFX)|$(ms $SFX),volume=0.85,afade=t=out:st=$(python3 -c "print(float('$SFX')+4)"):d=2.5,apad,atrim=0:$DUR[fx];
[vo][duck][fx]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart -t "$DUR" "$EP/out/final.mp4"
echo "wrote $EP/out/final.mp4"
