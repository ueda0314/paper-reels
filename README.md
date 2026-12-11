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
4. Issue に `/approve` とコメント → 投稿待ちキューに入る。**daily-post** ワークフローが毎日 19:30〜21:00（日本時間）にキューの古い順から1本ずつ Instagram にリール投稿し、続けて **YouTube ショート・Threads**（Secrets を登録したものだけ）にも同じ動画を投稿して、全部のリンクを返して Issue を閉じる
   - Instagram 以外が失敗しても Instagram の投稿は取り消さない。失敗した SNS だけ、投稿済みの Issue に `/retry youtube`（または `/retry threads`）とコメントすればやり直せる
   - `/now` … キューを待たずに今すぐ投稿 / `/reject` … 投稿せずに閉じる（キューからも外す）
   - 投稿済みの Issue に `/queue` とコメントすると、同じ動画をもう一度キューに入れる（再投稿）。Actions → daily-post → Run workflow の「queue_issue」に Issue 番号を入れても同じ
   - キューの中身は `queued` ラベルの Issue 一覧で見られる。反応するのはリポジトリのオーナーのコメントだけ

- 作り直したいとき: Actions → render → **Run workflow** → slug（例 `peanut`）を入力（空欄なら全部）
- シリーズを一括確認して毎日投稿: Actions → **series-batch** → Run workflow で全話を動画にして自動チェックし、【一括確認】Issue が届く。`/approve` で第1話をすぐ投稿し、以後は毎日18:00に1話ずつ自動投稿（`/reject` で停止）。例 [free-will](scripts/series/free-will/README.md)
- 接続確認: Actions → ig-check → **Run workflow**（Instagram と、登録済みなら YouTube・Threads も確かめる。投稿はしない）

台本の書き方は [docs/script-format.md](docs/script-format.md) を参照。

## ロードマップ

- [x] ステップ1: 台本 → 動画 の自動化（このリポジトリ）
- [x] ステップ2: Instagram API の準備（Secrets: `IG_USER_ID`, `IG_ACCESS_TOKEN`）
- [x] ステップ3: 動画ができたら Issue で確認 → `/approve` で承認
- [x] ステップ4: 承認された動画をリール投稿
- [x] 予約投稿（毎日 19:30〜21:00 に1本、キュー順）
- [x] YouTube ショート・Threads にも同時投稿（Secrets を登録すると有効になる）
- [ ] ステップ5: 台本作りの自動化

## YouTube ショートにも投稿する（設定は1回だけ）

YouTube の Secrets が無いあいだは何もしない（今まで通り Instagram だけ）。登録すると、次の投稿から両方に出る。
タイトルはキャプションの1行目 + `#Shorts`、説明欄はキャプション全文（出典・VOICEVOX表記入り）、タグはハッシュタグから作る。
投稿前に「縦長・3分以内」かを確かめ、外れていれば YouTube には出さない。

1. [Google Cloud Console](https://console.cloud.google.com/) で新しいプロジェクトを作る
2. 「API とサービス」→「ライブラリ」で **YouTube Data API v3** を有効にする
3. 「OAuth 同意画面」を作る（User Type: 外部、アプリ名は何でも可）。作ったら **「アプリを公開」で「本番環境」にする**
   （「テスト」のままだとトークンが7日で切れて投稿が止まる。確認前の警告画面が出るが、自分で使うだけなら「詳細」→「移動」で進めてよい）
4. 「認証情報」→「認証情報を作成」→「OAuth クライアント ID」→ 種類 **デスクトップ アプリ** → クライアント ID とシークレットをメモ
5. 手元のPC（Python 3 があればOK）でこのリポジトリを開き、次を実行。ブラウザが開くので、**投稿したい YouTube チャンネルのアカウント**で許可する
   ```bash
   python3 -I pipeline/yt.py auth
   ```
   最後に表示される長い文字列がリフレッシュトークン
6. GitHub の Settings → Secrets and variables → Actions → **New repository secret** で3つ登録
   - `YT_CLIENT_ID` / `YT_CLIENT_SECRET` / `YT_REFRESH_TOKEN`
7. Actions → ig-check → Run workflow で「チャンネル: ◯◯」と出れば完了

### YouTube の公開制限（大事）

Google の規則で、**監査を受けていない Google Cloud プロジェクトから API で上げた動画は、YouTube 側で「非公開」に固定される**。
その場合は投稿完了コメントに ⚠️ が付く。直すには次のどちらか:
- [YouTube API サービスの監査フォーム](https://support.google.com/youtube/contact/yt_api_form) を出す（無料。数週間かかることがある）
- 監査が通るまでは、⚠️ が付いた動画を YouTube Studio で手で「公開」に切り替える

最初は様子を見たいときは、Settings → Secrets and variables → Actions → **Variables** に `YT_PRIVACY` = `unlisted`（限定公開）や `private` を入れる（空なら公開）。

## Threads にも投稿する（任意）

Instagram と同じ Meta のアプリで、Threads 用のトークンを別に作る。Secrets に `THREADS_USER_ID` と `THREADS_ACCESS_TOKEN`（権限 `threads_basic`, `threads_content_publish`）を登録すると有効になる。
Threads の本文は500文字までなので、長いキャプションは「1行目 + 出典のURL + 音声クレジット」に縮めて投稿する。
長期トークンは60日で切れるので、切れる前に作り直す。

## AI ラベル（自動で付く）

動画は 3DCG と合成音声（AI）で作っているので、自動投稿では各 SNS に AI 使用を申告する。
- Instagram: Graph API の `is_ai_generated=true` を付けて投稿し、「AI情報」ラベルを出す。API が受け付けなかったときはラベル無しで投稿を続け、ログに WARNING を出す。
- YouTube: `status.containsSyntheticMedia=true`（「改変または合成されたコンテンツ」の申告）。
- Threads: API に AI ラベルの指定が無いので、本文の最後に「🤖 この動画はAIツール（3DCG・合成音声）で作成しています」を入れる。

止めたいときはリポジトリの Variables に `AI_LABEL=0` を登録する。
すでに投稿済みの動画には付かないので、アプリから手動で付ける（Instagram: 投稿の「…」→「編集」→「AI情報」をオン、YouTube Studio: 動画の詳細 →「改変または合成されたコンテンツ」で「はい」）。

## ローカルで動かす場合

```bash
docker run -d -p 50021:50021 voicevox/voicevox_engine:cpu-0.26.2
python3 -I pipeline/make_video.py scripts/queue/peanut.json --out out
```
（Node.js 22 と ffmpeg、Chrome が必要）
