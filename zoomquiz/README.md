# ズームアウト動物クイズ

写真の一部を大きく映し、少しずつ引いていって「どこで何の動物か分かったか」を当てるリール（約40秒）。

```bash
python3 zoomquiz/make.py zoomquiz/eps/chameleon.json            # zoomquiz/out/<slug>/<slug>.mp4（CPUで1〜2分）
python3 zoomquiz/make.py zoomquiz/eps/chameleon.json 1,12,30    # 指定秒の静止画だけ
```

- 写真は iNaturalist の CC0（研究グレードの観察）から選ぶ。Wikimedia Commons はクラウド環境からの画像取得が止められる
- 台本の書き方は `make.py` の先頭。ナレーションは `experiments3d/voice.py`（Google の無料枠 → VOICEVOX）
- 使った文字数の記録（`usage/google-tts/`）は動画と一緒にコミットする
