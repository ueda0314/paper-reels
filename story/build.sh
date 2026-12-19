#!/bin/bash
# usage: ./build.sh <name> [stills t1,t2,..]
# <name>/script.json -> <name>/out/<name>.mp4（声 → 音 → 3D撮影 → 書き出し）
set -e; cd "$(dirname "$0")"; N=$1; D=$N/out
export NODE_PATH=${NODE_PATH:-/opt/node22/lib/node_modules}
[ -f NotoSansJP.ttf ] || cp ../template/assets/fonts/NotoSansJP.ttf .
[ -d node_modules ] || npm i
if [ "$2" = stills ]; then rm -rf $D/stills; node shot.js $N $D/stills 30 $3 | grep -v GL; exit; fi
python3 tts.py $N
python3 audio.py $N
rm -rf $D/frames; W=${WORKERS:-3}
for k in $(seq 0 $((W-1))); do WORKERS=$W WK=$k node shot.js $N $D/frames 30 > /tmp/story_$k.log 2>&1 & done; wait
ffmpeg -y -v error -framerate 30 -i $D/frames/%05d.jpg -i $D/mix.wav -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -profile:v high -c:a aac -b:a 192k -movflags +faststart -shortest $D/$N.mp4
echo done $D/$N.mp4
