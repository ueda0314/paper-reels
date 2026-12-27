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

## 場所の紹介動画（`pecan/`『ペカンの森』）

論文の動画ではなく、場所を紹介するイメージ動画（63秒・24fps）。前半は俯瞰と一人称で逃げる夜の街、光を抜けて、後半は一人称で歩く野原。

```
shots.py     カット割りと長さ（名前が p で始まるカットは一人称）
script.json  声と画面の文字、出す時刻
people.py    人物: 大きめの頭と、苦しい顔・笑った顔・指のある手。走る式は予告編から
city.py      前半: 街・硬貨・時計・角帽・鏡・トロフィー・光のすき間・カエル
day.py       後半: 空・草・ピーカンの木・鶏小屋・畑・干し柿・ピザ窯・食卓と、後半のカット
scene.py     前半のカットと描画
grade.py     仕上げ（grade: 夜 / day: 昼）
sound.py     音楽と効果音（すべて計算で作る）
compose.py   文字を重ねて書き出す
```

```bash
uv pip install --python .venv/bin/python bpy==5.3.1 pillow numpy scipy opencv-python-headless OpenEXR
cd pecan; P=../.venv/bin/python
SC=45 SPP=6 $P scene.py ptable stills .3,.8   # 下見（out/pv）
SC=80 SPP=6 $P scene.py night; SC=80 SPP=8 $P scene.py day   # 本番（out/exr）。途中から再開できる。4コアで2〜3時間
python3 tts.py; $P sound.py
for i in 0 1 2 3; do $P compose.py video $i 4 & done; wait; $P compose.py mux 4   # out/pecan.mp4
```
