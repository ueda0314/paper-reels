#!/bin/bash
# 「無言の対比」版: 前半は無言、後半はナレーション。usage: ./build.sh  → out/election_contrast.mp4
#   FROM=288 TO=300 ./build.sh  一部のフレームだけ描き直す
#   先に pip install budoux と、experiments3d で npm i・フォントのコピー（experiments3d/README.md）
set -e;cd "$(dirname "$0")";D=$PWD/out;mkdir -p "$D"
export NODE_PATH=/opt/node22/lib/node_modules PAGE=eps/election_contrast/index.html
python3 narrate.py
python3 sfx.py timing.json "$D/sfx.wav"
[ -n "$FROM" ] || rm -rf "$D/frames"
P=();for k in 0 1 2 3;do (cd ../..;WORKERS=4 WK=$k node shot.js election_contrast "$D/frames" 30 >"$D/shot_$k.log" 2>&1)& P+=($!);done
for p in "${P[@]}";do wait "$p";done
# 声が入っているあいだは効果音を下げる
ffmpeg -y -v error -i "$D/vo.wav" -i "$D/sfx.wav" -filter_complex "[0:a]pan=stereo|c0=c0|c1=c0,asplit[v][k];[1:a]volume=0.75[s];[s][k]sidechaincompress=threshold=0.04:ratio=5:attack=20:release=350[d];[v]volume=1.7[w];[w][d]amix=inputs=2:normalize=0:duration=longest,loudnorm=I=-15:TP=-1.5[o]" -map "[o]" -ar 48000 "$D/mix.wav"
ffmpeg -y -v error -framerate 30 -i "$D/frames/%05d.jpg" -i "$D/mix.wav" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -profile:v high -c:a aac -b:a 192k -movflags +faststart -shortest "$D/election_contrast.mp4"
echo "done $D/election_contrast.mp4"
