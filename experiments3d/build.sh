#!/bin/bash
# usage: ./build.sh <ep> [stills t1,t2,..]
set -e;cd "$(dirname "$0")";EP=$1;D=eps/$EP/out
export NODE_PATH=/opt/node22/lib/node_modules
if [ "$2" = stills ]; then rm -rf $D/stills; node shot.js $EP $D/stills 30 $3 | grep -v GL; exit; fi
python3 tts.py $EP
python3 sfx.py $D/timed.json $D/sfx.wav ${SFX:-}
python3 -c "
import json,subprocess
T=json.load(open('$D/timed.json'));n=len(T['scenes']);ins=[]
for i in range(n): ins+=['-i','$D/vo%d.wav'%i]
f=';'.join('[%d:a]aresample=48000,adelay=%d:all=1[a%d]'%(i,int(s['start']*1000),i) for i,s in enumerate(T['scenes']))+';'+''.join('[a%d]'%i for i in range(n))+'amix=inputs=%d:normalize=0,apad=whole_dur=%s[vo]'%(n,T['total'])
subprocess.run(['ffmpeg','-y','-v','error',*ins,'-filter_complex',f,'-map','[vo]','-ac','1','-ar','48000','$D/vo.wav'],check=True)"
ffmpeg -y -v error -i $D/vo.wav -i $D/sfx.wav -filter_complex "[1:a]volume=0.55[s];[s][0:a]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=300[sd];[0:a]volume=1.6[v];[v][sd]amix=inputs=2:normalize=0,loudnorm=I=-15:TP=-1.5[o]" -map "[o]" -ar 48000 $D/mix.wav
rm -rf $D/frames; J=${JOBS:-${NW:-2}};for k in $(seq 0 $((J-1))); do WORKERS=$J WK=$k node shot.js $EP $D/frames 30 > /tmp/shot_$EP_$k.log 2>&1 & done; wait
ffmpeg -y -v error -framerate 30 -i $D/frames/%05d.jpg -i $D/mix.wav -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -profile:v high -c:a aac -b:a 192k -movflags +faststart -shortest $D/$EP.mp4
echo done $D/$EP.mp4
