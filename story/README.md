# ストーリー動画（妄想ショートドラマなど）

実験紹介リール（`experiments3d/`）とは別の、セリフ劇の縦型3Dアニメ。
**別アカウントに投稿する予定なので、今のアカウントの確認 Issue や自動投稿キュー（`experiments3d/ready/`、`scripts/queue/` など）には置かない。**
このフォルダはどの GitHub Actions のきっかけにもならない。

```
<name>/script.json   台本（配役と声、場面ごとのセリフ・長さ、悲鳴や笑い声などの追加の声）
<name>/main.js       3Dシーン・カメラ割り・画面の文字
lib/human.js         人物（中学生・先生）を関節つきで組み立てる
tts.py               セリフの声（Google Cloud TTS の Chirp3-HD）と時間割 timed.json、口パク用の音量
audio.py             効果音・映画風BGMを合成してセリフと混ぜる（現実に戻る場面でBGMを完全に止める）
shot.js              ヘッドレス Chromium で1フレームずつ撮る
```

```bash
cd story && ./build.sh chuni                 # chuni/out/chuni.mp4（CPU 3並列で15分ほど）
./build.sh chuni stills 1.5,7,10.5           # 指定秒の静止画だけ
```

- 声は Google の無料枠の中だけで使う（`experiments3d/voice.py` と同じ数え方）。送った文字数は `usage/google-tts/` に記録されるので一緒にコミットする
- 同じセリフ・同じ声は `out/cache/` から再利用するので、作り直しても文字数は増えない

| 名前 | 作品 |
|---|---|
| chuni | 授業中、俺だけが世界の異変に気づいた（中二の妄想 → 現実の落差で笑わせる） |
