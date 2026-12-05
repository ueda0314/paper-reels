# paper-reels

論文を引用して、わかりやすいアニメーション付きの縦動画（Instagramリール）を作り、投稿するための仕組みです。
シリーズ第1弾は「健康の常識、くつがえった論文」。

## しくみ

```
台本(JSON) ──▶ ナレーション(VOICEVOX) ──▶ アニメーション(HyperFrames) ──▶ MP4 + キャプション
scripts/queue/      pipeline/make_video.py                           GitHub Actions の成果物
```

- **動画生成**: [HyperFrames](https://github.com/heygen-com/hyperframes)（Apache-2.0, v0.9.104 に固定, 利用データ送信はオフ）
- **音声**: [VOICEVOX](https://voicevox.hiroshiba.jp/) ずんだもん（無料・クレジット表記が必要 → 動画とキャプションに自動で入る）
- **フォント**: Noto Sans JP（SIL Open Font License, `template/assets/fonts/OFL.txt`）
- **費用**: 0円（Public リポジトリの GitHub Actions は無料）

## 動画を作って投稿する流れ

1. `scripts/queue/` に台本 JSON を追加して main に入れる → **render** ワークフローが動画を作る
2. 動画とキャプションが **Releases** に置かれ、**【確認】◯◯** という Issue が届く
3. Issue のリンクから動画を見て、チェックリストを確認
4. Issue に `/approve` とコメント → 投稿待ちキューに入る。**daily-post** ワークフローが毎日 19:30〜21:00（日本時間）にキューの古い順から1本ずつ Instagram にリール投稿し、リンクを返して Issue を閉じる
   - `/now` … キューを待たずに今すぐ投稿 / `/reject` … 投稿せずに閉じる（キューからも外す）
   - 投稿済みの Issue に `/queue` とコメントすると、同じ動画をもう一度キューに入れる（再投稿）。Actions → daily-post → Run workflow の「queue_issue」に Issue 番号を入れても同じ
   - キューの中身は `queued` ラベルの Issue 一覧で見られる。反応するのはリポジトリのオーナーのコメントだけ

- 作り直したいとき: Actions → render → **Run workflow** → slug（例 `peanut`）を入力（空欄なら全部）
- シリーズを一括確認して毎日投稿: Actions → **series-batch** → Run workflow で全話を動画にして自動チェックし、【一括確認】Issue が届く。`/approve` で第1話をすぐ投稿し、以後は毎日18:00に1話ずつ自動投稿（`/reject` で停止）。例 [free-will](scripts/series/free-will/README.md)
- 接続確認: Actions → ig-check → **Run workflow**（投稿はしない）

台本の書き方は [docs/script-format.md](docs/script-format.md) を参照。

## ロードマップ

- [x] ステップ1: 台本 → 動画 の自動化（このリポジトリ）
- [x] ステップ2: Instagram API の準備（Secrets: `IG_USER_ID`, `IG_ACCESS_TOKEN`）
- [x] ステップ3: 動画ができたら Issue で確認 → `/approve` で承認
- [x] ステップ4: 承認された動画をリール投稿
- [x] 予約投稿（毎日 19:30〜21:00 に1本、キュー順）
- [ ] ステップ5: 台本作りの自動化

## ローカルで動かす場合

```bash
docker run -d -p 50021:50021 voicevox/voicevox_engine:cpu-0.26.2
python3 -I pipeline/make_video.py scripts/queue/peanut.json --out out
```
（Node.js 22 と ffmpeg、Chrome が必要）
