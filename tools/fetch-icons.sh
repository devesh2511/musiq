#!/usr/bin/env bash
# Download CC0 3D icons from 3dicons.co into assets/icons/ (run once; files are committed).
set -euo pipefail
BASE="https://bvconuycpdvgzbvbkijl.supabase.co/storage/v1/object/public/sizes"
mkdir -p assets/icons
fetch() {
  local slug=$1 name=$2
  for angle in dynamic front; do
    if curl -fsSL "$BASE/$slug/$angle/400/color.webp" -o "assets/icons/$name.webp"; then
      echo "$name <- $slug ($angle)"; return 0
    fi
  done
  echo "FAILED: $slug" >&2; return 1
}
fetch b81ead-headphone headphone
fetch 4e7918-thumb-up thumb-up
fetch 49654f-trophy trophy
fetch 0ef25b-calender calendar
fetch 1858b9-map-pin map-pin
fetch 331e9c-music music
python tools/cutout_icons.py
