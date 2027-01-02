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

## 映画の予告編風（`spy/`『消えた60秒』）

オリジナルのスパイ映画の予告編（30秒・24fps・120BPM。カットは拍の頭でつなぐ）。ほかの作品の名前・曲・ロゴは使わない。

```
people.py   人物: 体のメッシュと骨。走る・跳ぶ・滑りこむ・着地の姿勢を式で作る（主人公 / 黒服 / 街の人）
world.py    雨の街・看板・大画面・監視カメラ・車・水しぶき
scene.py    カット割り（CUTS）と各カット。名前が p で始まるカットは一人称（頭の位置にカメラ）
grade.py    映画風の仕上げ: もや・光のにじみ・横に伸びる光・色・雨・粒子
sound.py    音楽と効果音（すべて計算で作る）と、声とのミックス
tts.py      声（VOICEVOX 青山龍星）。時刻と文は script.json
compose.py  文字・残り時間・題名を重ねて書き出す
```

```bash
uv pip install --python .venv/bin/python bpy==5.3.1 pillow numpy scipy opencv-python-headless OpenEXR
cd spy; P=../.venv/bin/python
SC=42 SPP=10 $P scene.py chase stills .3,.8          # 下見（out/pv）
SC=75 $P scene.py all                                # 本番（out/exr）。途中から再開できる。4コアで約1時間半
python3 tts.py; $P sound.py
for i in 0 1 2 3; do $P compose.py video $i 4 & done; wait; $P compose.py mux 4   # out/spy.mp4
```

「リアルに見せる」ために参考リールから取り入れた手法: 窓や看板を大量に並べた街、質感と水たまりのムラ、濡れた路面の映りこみ、光る看板のにじみ、奥ほど濃いもや、映画風の色。
