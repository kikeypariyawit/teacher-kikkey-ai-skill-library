#!/bin/sh
# Make a production project from the template:  sh new_project.sh ~/Claude-Code-Work/<Channel>/studio
set -e
DEST="$1"
[ -z "$DEST" ] && { echo "usage: new_project.sh <dest-folder>"; exit 1; }
case "$DEST" in "$HOME/Desktop"*) echo "never on Desktop"; exit 1;; esac
[ -e "$DEST/package.json" ] && { echo "project already exists: $DEST"; exit 1; }
SKILL_DIR="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$DEST"
rsync -a --exclude node_modules --exclude out "$SKILL_DIR/template/" "$DEST/"
cd "$DEST"
npm install --no-audit --no-fund
echo "✓ project ready: $DEST"
