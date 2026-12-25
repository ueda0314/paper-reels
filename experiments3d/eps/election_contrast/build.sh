#!/bin/bash
# 「無言の対比」版: 声なし・16秒。usage: ./build.sh  → out/election_contrast.mp4
set -e;cd "$(dirname "$0")";D=$PWD/out;mkdir -p "$D"
export NODE_PATH=/opt/node22/lib/node_modules PAGE=eps/election_contrast/index.html
python3 sfx.py timing.json "$D/sfx.wav"
[ -n "$FROM" ] || rm -rf "$D/frames"  # FROM=288 TO=300 ./build.sh で一部のフレームだけ描き直す
P=();for k in 0 1 2 3;do (cd ../..;WORKERS=4 WK=$k node shot.js election_contrast "$D/frames" 30 >"$D/shot_$k.log" 2>&1)& P+=($!);done
for p in "${P[@]}";do wait "$p";done
ffmpeg -y -v error -framerate 30 -i "$D/frames/%05d.jpg" -i "$D/sfx.wav" -af loudnorm=I=-16:TP=-1.5 -ar 48000 -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -profile:v high -c:a aac -b:a 192k -movflags +faststart -shortest "$D/election_contrast.mp4"
echo "done $D/election_contrast.mp4"
