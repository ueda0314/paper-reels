# 『最後の1枚』（90秒の短い物語）

予備知識なしで見られる、1話完結の頭脳戦。Three.js（GPUなしのヘッドレス Chromium）で描き、声は VOICEVOX、音楽と効果音は計算で作る。

```bash
npm ci                                   # three のみ
docker run -d -p 50021:50021 voicevox/voicevox_engine:cpu-0.26.2
export NODE_PATH=/opt/node22/lib/node_modules   # playwright のある場所
python3 voice.py                         # 声と時刻表 -> out/timed.json
node shoot.js stills /tmp/s all .3,.8    # 構図の確認（./sheet.sh /tmp/s 12 /tmp/s.png で一覧）
for k in 0 1 2 3; do node shoot.js film $k 4 & done; wait   # 全コマ（約10分）。止めても続きから描く。描き直すコマは out/fr から消す
python3 sound.py
for i in 0 1 2 3; do python3 compose.py video $i 4 & done; wait; python3 compose.py mux 4   # -> out/last-card.mp4
```

- `script.py` 台本と声、`film.js` カット割り、`stage.js` 台・鍵の壁・カード、`people.js` 人物（表情・まばたき・口の動き・指まで形だけで作る）、`compose.py` 字幕と文字、`sound.py` 音
- 声に出すせりふは音の大きさで口が動く。心の声は口を動かさない
- 袖へのカードの出し入れは、袖口に置いた切り取り面（`clipCard`）で隠している

## 筋と前ふり

| 前ふり | 答え |
|---|---|
| 女が袖にすがる（`plead`。一瞬、赤が見える） | そのとき袖の中の赤をすり替えた（`swap`） |
| 5回目に負けた黒いカード | 袖に入れて、男に自分で引かせた |
| 男が袖口を直す、「どうせ、当たらない」 | 赤は最初から机の上になかった |
| 壁の鍵 | 全員の店を取り返す |

逆転を「残りの2枚をめくらせて勝つ」にしなかったのは、有名な黒い石のなぞなぞなど、同じ形の話がすでにあるため。
