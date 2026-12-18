#!/bin/sh
# Start an episode folder:  sh new_episode.sh <project> <episodeId>
set -e
P="$1"; ID="$2"
[ -z "$ID" ] && { echo "usage: new_episode.sh <project> <episodeId>"; exit 1; }
D="$P/public/episodes/$ID"
[ -e "$D" ] && { echo "exists: $D"; exit 1; }
mkdir -p "$D"
cat > "$D/episode.json" <<JSON
{
  "id": "$ID",
  "title": {"th": "", "en": ""},
  "fps": 30,
  "sources": [],
  "shorts": [],
  "thumb": {"big": "", "icon": "question", "pose": "shock"},
  "scenes": [
    {"id": "s01", "type": "hook", "dur": {"th": 8}, "chapter": {"th": "", "en": ""}, "props": {"question": {"th": "", "en": ""}}}
  ]
}
JSON
printf '## s01\n\n' > "$D/script.th.md"
echo "✓ $D (fill script.th.md + episode.json, then run tools/build-timeline.mjs)"
