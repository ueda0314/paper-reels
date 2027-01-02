#!/bin/bash
# usage: film.sh <話> ...  全コマを4つに分けて描く（途中で止めても、続きから描く）
cd "$(dirname "$0")"; export NODE_PATH=${NODE_PATH:-/opt/node22/lib/node_modules}
for e in "$@"; do for k in 0 1 2 3; do node shoot.js film $e $k 4 & done; wait; done
