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

## 動画の作り方

1. `scripts/queue/` に台本 JSON を追加して main に入れる → **render** ワークフローが自動で動画にする
2. Actions タブの実行結果 → 下の **Artifacts** から `reels-◯◯` をダウンロード（MP4 とキャプション）
3. 手動で作り直したいとき: Actions → render → **Run workflow** → slug（例 `peanut`）を入力

台本の書き方は [docs/script-format.md](docs/script-format.md) を参照。

## ロードマップ

- [x] ステップ1: 台本 → 動画 の自動化（このリポジトリ）
- [ ] ステップ2: Instagram API の準備（プロアカウント、Meta アプリ、トークンを Secrets へ）
- [ ] ステップ3: 動画ができたら Issue で確認 → `/approve` で承認
- [ ] ステップ4: 承認された動画を自動でリール投稿（予約投稿）
- [ ] ステップ5: 台本作りの自動化

## ローカルで動かす場合

```bash
docker run -d -p 50021:50021 voicevox/voicevox_engine:cpu-0.26.2
python3 -I pipeline/make_video.py scripts/queue/peanut.json --out out
```
（Node.js 22 と ffmpeg、Chrome が必要）
