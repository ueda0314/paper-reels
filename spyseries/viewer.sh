#!/bin/bash
# 初見の人に見せる材料を作る: 字幕つきの画面を2秒ごとに並べた紙と、聞こえるせりふの一覧。usage: viewer.sh <出力先> <話> ...
cd "$(dirname "$0")"; O=$1; shift; mkdir -p "$O"
for e in "$@"; do ffmpeg -y -v error -i out/ep$e/ep$e.mp4 -vf "fps=1/2:start_time=0,scale=360:-1,drawtext=text='%{pts\:hms}':fontsize=22:fontcolor=yellow:x=6:y=6,tile=5x3" -q:v 4 "$O/${e}話_%d.jpg" & done; wait
python3 - "$O" "$@" <<'P'
import json, sys
for e in sys.argv[2:]:
    T = json.load(open(f"out/ep{e}/timed.json")); L = [f"第{e}話"]
    for s in T["shots"]:
        for l in s["lines"]: t = s["f0"] / 24 + l["at"]; L.append(f"{int(t // 60)}:{int(t % 60):02d} {l['who']}「{l['text']}」")
    open(f"{sys.argv[1]}/{e}話_せりふ.txt", "w").write("\n".join(L))
P
