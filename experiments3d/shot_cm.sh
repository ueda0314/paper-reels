#!/bin/bash
# 会話劇のCM: 声・音楽を作り、4並列で描画して書き出す。 usage: ./shot_cm.sh <ep> [stills t1,t2,..]
set -e;cd "$(dirname "$0")";EP=$1;D=eps/$EP/out
export NODE_PATH=/opt/node22/lib/node_modules
if [ "$2" = stills ]; then rm -rf $D/stills; node shot.js $EP $D/stills 30 $3 | grep -v GL; exit; fi
python3 cm_audio.py $EP
[ -n "$RESUME" ] || rm -rf $D/frames; for k in 0 1 2 3; do WORKERS=4 WK=$k node shot.js $EP $D/frames 30 > /tmp/shot_${EP}_$k.log 2>&1 & done; wait
ffmpeg -y -v error -framerate 30 -i $D/frames/%05d.jpg -i $D/mix.wav -c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -profile:v high -c:a aac -b:a 192k -movflags +faststart -shortest $D/$EP.mp4
echo done $D/$EP.mp4
