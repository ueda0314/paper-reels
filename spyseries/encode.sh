#!/bin/bash
# usage: encode.sh <話> ...  字幕つきの動画に書き出す
cd "$(dirname "$0")"; PY=${PY:-python3}
for e in "$@"; do for i in 0 1 2 3; do $PY compose.py $e video $i 4 & done; wait; $PY compose.py $e mux 4; done
