# 実験紹介 3Dアニメ（試作）

1本完結型。冒頭フック → 実験を3Dアニメで説明 → 出典カード。Three.js をヘッドレス Chromium で1フレームずつ描画する。

```bash
cd experiments3d && npm i && cp ../template/assets/fonts/NotoSansJP.ttf .
docker run -d -p 50021:50021 voicevox/voicevox_engine:cpu-0.26.2
python3 tts.py script.json out          # ナレーション（青山龍星）と timed.json
python3 sfx.py out/timed.json out/sfx.wav
node shot.js frames 30                  # 全フレーム書き出し（CPUで約15分）
# 音声ミックスと mp4 化は試作スレッドの手順を参照
```
現状 index.html はリベット実験（Libet et al. 1983）専用のシーン。
