# 実写に近い3Dリール（Blender）

ケタ違い図鑑のリールを参考に、動き・カット割り・テンポだけを取り入れた作り方（映像や素材、文字の書体、ロゴは使っていない）。
Blender を Python（`bpy`）から動かし、質感も物の形もすべて計算で作る。GPU なし・費用0円。

```
lib.py                 部品: 質感（タイル・ステンレス・木・カーペット・スイカ・パン・グミ・菌）、カメラ、光
tts.py                 ナレーション（VOICEVOX 青山龍星。映像の長さと文字の時刻に合わせて、間を調整する）
<名前>/script.json     台本
<名前>/scene.py        舞台とカット割り（SHOTS）。STILL のカットは高画質の1枚を描き、合成でゆっくり寄る
<名前>/compose.py      タイマー・見出し・効果音・音楽・書き出し
<名前>/factcheck.md    裏どり
```

```bash
uv venv --python 3.13 .venv && uv pip install --python .venv/bin/python bpy==5.3.1 pillow numpy
docker run -d -p 50021:50021 voicevox/voicevox_engine:cpu-0.26.2
python3 tts.py fivesec
SC=35 OUT=/tmp/pv .venv/bin/python fivesec/scene.py land,micro stills .5,1   # 下見（小さい静止画）
SC=80 THREADS=2 .venv/bin/python fivesec/scene.py all                       # 本番。描いたコマは飛ばすので途中から再開できる
.venv/bin/python fivesec/compose.py audio
for i in 0 1; do .venv/bin/python fivesec/compose.py video $i 2 & done; wait
.venv/bin/python fivesec/compose.py mux 2                                   # out/fivesec.mp4
```

## 参考リールから取り入れたこと

- 冒頭0秒で物が落ちはじめ、問いと残り時間を出す。残り時間は画面に出しつづける
- 1カット約1〜3秒。引き・接写・真上・床すれすれを交互に使う
- 背景のぼけ（被写界深度）と、動きのブレを入れる
- 文字は1〜2行だけ。大事な言葉だけ黄色。字幕は出さない
- 最後のコマを最初のコマにつなげて、ループさせる（出典カードとアカウント紹介は入れず、出典は画面の下に小さく出す）
