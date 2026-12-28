#!/bin/bash
# usage: sheet.sh <画像のフォルダ> <列> <出力>  確認用の一覧
f=("$1"/*.jpg); r=$(( (${#f[@]}+$2-1)/$2 )); ffmpeg -v error -y -pattern_type glob -i "$1/*.jpg" -vf "scale=300:-1,tile=$2x$r" -frames:v 1 "$3"
