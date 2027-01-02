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
4. Issue に `/approve` とコメント → 投稿待ちキューに入る。**daily-post** ワークフローが毎日 19:30〜21:00（日本時間）にキューの古い順から1本ずつ Instagram にリール投稿し、続けて **YouTube ショート・Threads・TikTok・Facebook ページ**（Secrets を登録したものだけ）にも同じ動画を投稿して、全部のリンクを返して Issue を閉じる
   - Instagram 以外が失敗しても Instagram の投稿は取り消さない。失敗した SNS だけ、投稿済みの Issue に `/retry youtube`（または `/retry threads` / `/retry tiktok` / `/retry facebook`）とコメントすればやり直せる
   - `/now` … キューを待たずに今すぐ投稿 / `/reject` … 投稿せずに閉じる（キューからも外す）
   - 投稿済みの Issue に `/queue` とコメントすると、同じ動画をもう一度キューに入れる（再投稿）。Actions → daily-post → Run workflow の「queue_issue」に Issue 番号を入れても同じ
   - キューの中身は `queued` ラベルの Issue 一覧で見られる。反応するのはリポジトリのオーナーのコメントだけ

- 長尺（横長・10分ほど）の YouTube 動画: 制作スレッドが Release と【確認・長尺】Issue を作る → Issue に `/approve` で YouTube だけにすぐ投稿（サムネも設定）、`/reject` で閉じる（`.github/workflows/yt-long.yml`）
- 作り直したいとき: Actions → render → **Run workflow** → slug（例 `peanut`）を入力（空欄なら全部）
- シリーズを一括確認して毎日投稿: Actions → **series-batch** → Run workflow で全話を動画にして自動チェックし、【一括確認】Issue が届く。`/approve` で第1話をすぐ投稿し、以後は毎日18:00に1話ずつ自動投稿（`/reject` で停止）。例 [free-will](scripts/series/free-will/README.md)
- 接続確認: Actions → ig-check → **Run workflow**（Instagram と、登録済みなら YouTube・Threads・TikTok・Facebook も確かめる。投稿はしない）

台本の書き方は [docs/script-format.md](docs/script-format.md) を参照。

## ロードマップ

- [x] ステップ1: 台本 → 動画 の自動化（このリポジトリ）
- [x] ステップ2: Instagram API の準備（Secrets: `IG_USER_ID`, `IG_ACCESS_TOKEN`）
- [x] ステップ3: 動画ができたら Issue で確認 → `/approve` で承認
- [x] ステップ4: 承認された動画をリール投稿
- [x] 予約投稿（毎日 19:30〜21:00 に1本、キュー順）
- [x] YouTube ショート・Threads にも同時投稿（Secrets を登録すると有効になる）
- [x] TikTok にも送る（Secrets を登録すると有効になる。最初は受信箱への下書き）
- [x] Facebook ページにも投稿（Secrets を登録すると有効になる）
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

Secrets に `THREADS_ACCESS_TOKEN` を登録すると、インスタに出した動画を Threads にも同じ時間に自動で投稿する（`THREADS_USER_ID` は任意。空ならトークンの持ち主のアカウントに投稿する）。
Threads では、最初の投稿は **30字以下のフック1文**（投稿案の `"hook"`。夜は動画とAI表記つき）だけにし、くわしい内容（`"text"` と `"replies"`）・論文・インスタのリンクは **60分あけて返信で** つなげる（2つ目がプロフィールで並んで見えないようにするため。待ち時間は `THREADS_REPLY_DELAY` 分、返信は **threads-replies** ワークフローが付ける）。`THREADS_REPLIES=0` にすると返信なしの1投稿だけで出す。
オーナーが確認したフックの投稿案 `experiments3d/threads/<slug>.json` があればそれを使い、無い動画は台本（`experiments3d/eps/*/script.json`）のナレーションから自動で作る。
投稿案があると、夜の動画のあと **threads-extra** ワークフローが、同じ実験の別の切り口（文章だけ）を夜22時・朝7時半・昼12時ごろに1本ずつ出す（`posts` の2つ目以降を順に。インスタのリンク付き）。
さらに、これまでに投稿した動画につなげる短い投稿（30文字以下・絵文字入り）を、朝6時半・10時・15時・17時半ごろに1本ずつ出す。題材は `"archive": true` の投稿案がある過去の動画で、いちばん長く出していない動画から順に回す。
投稿文の材料として、**threads-trends** ワークフローが毎週月曜に「伸びている言葉」を Issue にまとめる（自分の投稿の成績＝権限 `threads_manage_insights`、話題の投稿のキーワード検索＝権限 `threads_keyword_search`。無い権限の部分は飛ばす）。
投稿案の形: `{"tag": "心理学", "posts": [{"text": "最初の投稿（80〜150文字）", "replies": ["返信", ...]}, ...]}`。`posts[0]` が夜の動画つきの投稿。
出る文章は `python3 -I pipeline/threads.py preview experiments3d/ready/<slug>.caption.txt <slug>` で確かめられる（投稿はしない）。

### トークンの作り方（1回だけ）

1. [Meta for Developers](https://developers.facebook.com/apps/) で、インスタ用とは別に新しいアプリを作る。「ユースケース」で **Threads API にアクセス** を選ぶ
2. アプリの **ユースケース → Threads API にアクセス → カスタマイズ（設定）** で、権限 `threads_basic` と `threads_content_publish` を追加する
3. **アプリの役割 → 役割 → メンバーを追加 → Threads テスター** で、投稿したい Threads アカウントを招待する
4. Threads（アプリかウェブ）で **設定 → アカウント → ウェブサイトのアクセス許可 → 招待** を開き、招待を承認する
5. 2 の設定画面にある **ユーザートークン生成ツール（User Token Generator）** で、そのアカウントの「アクセストークンを生成」を押し、表示されたトークン（`TH` で始まる長い文字列）をコピーする（60日有効の長期トークン）。画面が見つからないときは、[Graph API エクスプローラ](https://developers.facebook.com/tools/explorer/) でホストを `threads.net` にして同じ2つの権限でトークンを作る
6. GitHub のこのリポジトリの **Settings → Secrets and variables → Actions → New repository secret** で、名前 `THREADS_ACCESS_TOKEN`、値にトークンを貼って保存する
7. **Actions → ig-check → Run workflow** で、Threads のアカウント名が表示されれば完了（投稿はしない）

### トークンを自動で延長する（おすすめ）

トークンは60日で切れる。**threads-token** ワークフローが毎週月曜に延長して Secrets を書き換えるので、次の個人用トークンを1つ登録しておけば作り直しは要らない。

1. GitHub の **Settings（自分のアカウント）→ Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**
2. Repository access は **Only select repositories** で `paper-reels` だけを選び、Permissions の **Secrets** を **Read and write** にする（他は触らない）。有効期限は最長（1年など）にする
3. できたトークンを、このリポジトリの Secrets に名前 `GH_SECRETS_TOKEN` で登録する（TikTok 用に `TIKTOK_SECRET_WRITER` をもう登録してあれば、それがそのまま使われるので、この 1〜3 は要らない）
4. **Actions → threads-token → Run workflow** を1回動かして、緑になれば完了（トークンを作ってから24時間以上たってから動かす）

延長に失敗したり、トークンが切れたりしたときは「Threads のトークンを作り直してください」という Issue が立つ。そのときは上の 5〜6 をやり直す。

## TikTok にも送る（任意）

TikTok の Secrets が無いあいだは何もしない。登録すると、次の投稿から TikTok にも同じ動画を送る。

### まず知っておくこと（TikTok の制限）

- **API でそのまま「全員に公開」で投稿するには、TikTok の監査（audit）に通る必要がある。** 監査前のアプリで投稿すると「自分だけ」に固定され、投稿するアカウントも非公開にしておく必要がある（1日5人まで）。
- しかも TikTok の規約では、**「自分やチームのアカウントに上げるための道具」は監査に通らない例**として挙がっている。このリポジトリはまさにそれなので、監査は通らない前提で考える。
- そこで既定は **`inbox`（下書き）モード**: 毎晩の投稿のときに、TikTok アプリの受信箱へ動画を「下書き」として送る。スマホに通知が来るので、開いてキャプションを貼り（Issue のコメントに TikTok 用キャプションが載る）、「AI生成コンテンツ」をオンにして投稿する。音楽やサムネもアプリで選べる。
  - 下書きは24時間で5本まで送れる（1日1本なので足りる）
- 監査が通ったときや、「自分だけ」で試すときは Variables に `TIKTOK_MODE` = `direct` を入れる（公開範囲は `TIKTOK_PRIVACY`、既定 `SELF_ONLY`。監査が通ったら `PUBLIC_TO_EVERYONE`）。

### 設定（1回だけ）

1. [TikTok for Developers](https://developers.tiktok.com/) に TikTok アカウントでログインし、**Manage apps → Connect an app** でアプリを作る（名前は何でも可。アイコン・説明・利用規約とプライバシーポリシーのURLが求められる）
2. アプリに **Login Kit** と **Content Posting API** を追加する
   - Login Kit のプラットフォームは **Desktop**、Redirect URI に `http://127.0.0.1:8765/callback/` を登録する
   - スコープは `user.info.basic` と `video.upload`（`direct` を使うなら Content Posting API の **Direct Post** をオンにして `video.publish` も）
3. アプリを **審査に出す（Submit for review）**。本番のアカウントで使うにはアプリの審査が要る（これは上の「監査」とは別。審査が通るまでは Sandbox に自分のアカウントを Target user として足して試せる）
4. アプリの **Client key** と **Client secret** をメモする
5. 手元のPC（Python 3 があればOK）でこのリポジトリを開き、次を実行。ブラウザが開くので、**投稿したい TikTok アカウント**で許可する
   ```bash
   python3 -I pipeline/tiktok.py auth
   ```
   （`direct` を使うなら `TIKTOK_MODE=direct python3 -I pipeline/tiktok.py auth`）。最後に表示される長い文字列がリフレッシュトークン（365日有効）
6. GitHub の Settings → Secrets and variables → Actions → **New repository secret** で3つ登録
   - `TIKTOK_CLIENT_KEY` / `TIKTOK_CLIENT_SECRET` / `TIKTOK_REFRESH_TOKEN`
7. **（必須）** TikTok はつなぐたびにリフレッシュトークンを新しくし、古いものは少しあとで使えなくなる（2026-12-24 に、古いトークンのままで翌日の投稿が `invalid_grant` で失敗した）。
   新しいトークンを自動で Secrets に保存するために、[Fine-grained personal access token](https://github.com/settings/personal-access-tokens/new) を「このリポジトリだけ・Secrets: Read and write」で作り、`TIKTOK_SECRET_WRITER` として登録する。
   Threads 用の `GH_SECRETS_TOKEN` をもう登録してあれば、それが使われるので要らない。保存できなかったときは Issue に ⚠️ が出る
8. Actions → ig-check → Run workflow で「アカウント: ◯◯」と出れば完了

### TikTok の公開制限

`direct` モードで投稿完了コメントに「公開範囲が『自分だけ』」の ⚠️ が付いたら、アプリでその動画の公開範囲を「全員」に変えるか、`TIKTOK_MODE` を消して `inbox` に戻す。
リフレッシュトークンは365日で切れる。切れる30日前から投稿完了コメントに ⚠️ が付くので、`auth` をやり直して登録し直す。

## Facebook ページにも投稿する（任意）

Facebook の Secrets が無いあいだは何もしない。登録すると、次の投稿から Facebook ページにも同じ動画を投稿する。

- **個人のプロフィールには API で投稿できない**ので、Facebook「ページ」を作ってそこに投稿する
- 90秒以下の動画は **リール** として投稿する。リールは API では3〜90秒までなので、**90秒を超える動画はページの通常の動画**として投稿する（完了コメントに ℹ️ が付く）
- キャプションは Instagram と同じ全文。表紙（サムネ）も同じ画像を設定する（失敗しても投稿は続け、⚠️ が付く）
- 1日30本まで（1日1本なので足りる）

### 設定（1回だけ）

1. **ページを作る**: Facebook にログインして [ページを作成](https://www.facebook.com/pages/create) を開く。ページ名（例: Instagram と同じアカウント名）、カテゴリ（例: 「教育」「科学・技術」）を入れて作る。プロフィール画像も Instagram と同じものにしておく
2. **Meta のアプリに権限を足す**: [Meta for Developers](https://developers.facebook.com/apps/) で、Instagram 用に作ったアプリ（新しく作ってもよい）を開く
   - 「ユースケース」→「ユースケースを追加」→ **「ページのすべてを管理」**（Manage everything on your Page）を追加
   - その中の権限で `pages_show_list`, `pages_read_engagement`, `pages_manage_posts` を「追加」にする（表紙も付けるなら `pages_manage_engagement`, `pages_read_user_content` も）
   - 自分のページに投稿するだけなので、アプリレビューやビジネス認証は要らない
3. **トークンを作る**: [グラフAPIエクスプローラ](https://developers.facebook.com/tools/explorer/) を開く
   - 右の列の「Metaアプリ」で手順2のアプリを選び、「ユーザーまたはページ」は「ユーザートークンを取得」
   - 「許可」に手順2の権限を全部入れて **Generate Access Token** → ログイン画面で **手順1のページ** にチェックを入れて許可
4. **長期トークンにする**: 出てきたトークンをコピーし、[アクセストークンデバッガー](https://developers.facebook.com/tools/debug/accesstoken/) に貼って「デバッグ」→ 一番下の **「アクセストークンを延長」** → 出てきた長期トークンをコピー
5. **ページのトークンを取る**: グラフAPIエクスプローラに戻り、上の「アクセストークン」欄に手順4の長期トークンを貼る。下の欄に `me/accounts?fields=id,name,access_token` と入れて **送信**
   - （「Generate Access Token」は押さない。押すと短いトークンに戻る）結果の手順1のページの `id` → **`FB_PAGE_ID`**、`access_token` → **`FB_PAGE_TOKEN`**
   - このページトークンは **期限なし**（デバッガーに貼ると「有効期限: なし」と出る）。Facebook のパスワードを変えたり、アプリの許可を外したりすると無効になるので、そのときは手順3からやり直す
6. GitHub のリポジトリ → Settings → Secrets and variables → Actions → **New repository secret** で `FB_PAGE_ID` と `FB_PAGE_TOKEN` を登録
7. Actions → ig-check → Run workflow で「ページ: ◯◯」と「期限: なし」が出れば完了
8. 最初の投稿のあと、ログインしていないブラウザ（シークレットウィンドウ）でページを開き、動画が見えるか確かめる。見えないときはアプリが「開発」モードのままなので、アプリの左の「公開」から **「公開する」** を押す。押せないときは「アプリの設定」→「ベーシック」でプライバシーポリシーURL（`https://github.com/ueda0314/paper-reels/blob/main/docs/privacy.md`）・カテゴリ・アイコンを入れて保存する

## Notion の「動画管理」表とつなぐ（任意）

Notion の表で、候補・制作中・確認待ち・投稿待ち・投稿済み・見送りと成績をまとめて見られる。**notion-sync** ワークフローが1日1回、状況と成績を書き込む（AI は使わない）。`NOTION_TOKEN` が無いあいだは何もしない。

- 「操作」で **投稿待ちに入れる** / **見送る** を選ぶと、`/approve` / `/reject` と同じことをする。読み取るのは毎朝の notion-sync と、daily-post が動くとき（毎晩の投稿の直前を含む）
- 炎上リスク・理由・次の一手の欄は人が書く場所で、プログラムは変えない。リポジトリは公開なので、こうしたメモは Issue ではなく Notion に書く
- 「見直し候補」は、投稿から7日たった動画のうち、Instagram の再生が同じジャンルの中央値の半分以下のものに付く（同じジャンルで5本たまってから）
- Instagram の再生・保存・シェアには、`instagram_manage_insights` の権限が付いた `IG_ACCESS_TOKEN` が要る。無ければいいねとコメントだけ入る

### 設定（1回だけ）

1. [Notion の Developer connections](https://app.notion.com/developers/connections) → **New connection**。名前を入れ、Authentication method は **API token** を選び、**Create connection**
2. **Content access** タブ → **Edit access** で「動画管理」の表だけを選ぶ。**Configuration** タブで **API token** をコピーする
3. GitHub の Settings → Secrets and variables → Actions → **New repository secret** で、名前 `NOTION_TOKEN` として登録する
4. Actions → **notion-sync** → Run workflow で動かし、最後に「Notion: 完了」と出れば完了

## AI ラベル（自動で付く）

動画は 3DCG と合成音声（AI）で作っているので、自動投稿では各 SNS に AI 使用を申告する。
- Instagram: Graph API の `is_ai_generated=true` を付けて投稿し、「AI情報」ラベルを出す。API が受け付けなかったときはラベル無しで投稿を続け、ログに WARNING を出す。
- YouTube: `status.containsSyntheticMedia=true`（「改変または合成されたコンテンツ」の申告）。
- Threads: API に AI ラベルの指定が無いので、本文の最後に「🤖 この動画はAIツール（3DCG・合成音声）で作成しています」を入れる。
- Facebook: リールは `is_ai_generated=true` を付けて投稿し、「AI情報」ラベルを出す（受け付けなかったときは本文に AI 表記を入れる）。90秒を超えて通常の動画になるときは API に項目が無いので、本文の最後に Threads と同じ AI 表記を入れる。
- TikTok: `direct` モードでは `is_aigc=true` を付けて投稿し、「クリエイターがAI生成とラベル付け」が出る。`inbox`（下書き）モードは API に項目が無いので、アプリで投稿するときに「AI生成コンテンツ」をオンにする（Issue のコメントにも書かれる）。

止めたいときはリポジトリの Variables に `AI_LABEL=0` を登録する。
すでに投稿済みの動画には付かないので、アプリから手動で付ける（Instagram・Facebook: 投稿の「…」→「編集」→「AI情報」をオン、YouTube Studio: 動画の詳細 →「改変または合成されたコンテンツ」で「はい」）。

## ローカルで動かす場合

```bash
docker run -d -p 50021:50021 voicevox/voicevox_engine:cpu-0.26.2
python3 -I pipeline/make_video.py scripts/queue/peanut.json --out out
```
（Node.js 22 と ffmpeg、Chrome が必要）
