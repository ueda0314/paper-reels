# プライバシーポリシー（paper-reels）

paper-reels は、このリポジトリの持ち主が自分の動画を自分の SNS アカウント（Instagram・Facebook ページ・Threads・YouTube・TikTok）に投稿するためだけに使う、個人用のツールです。

- **使う権限**:
  - YouTube: 動画のアップロード（`youtube.upload`）と、自分のチャンネル情報の確認（`youtube.readonly`）
  - Meta（Instagram・Facebook ページ・Threads）: 自分のアカウントとページへの動画の投稿と、その確認に必要な権限（`instagram_content_publish`、`pages_show_list`、`pages_read_engagement`、`pages_manage_posts`、`pages_manage_engagement`、`pages_read_user_content`、`threads_basic`、`threads_content_publish` など）
  - TikTok: 自分のアカウントへの動画の送信（`user.info.basic`、`video.upload`、`video.publish`）
- **扱うデータ**: 認証情報（アクセストークン・リフレッシュトークンなど）は GitHub の暗号化された Secrets にだけ保存し、投稿のときにだけ使います。ログには出しません。投稿する動画とキャプションのほかに、ユーザーのデータは集めません。
- **第三者への提供**: Google・Meta・TikTok から受け取ったデータを第三者に渡したり、売ったり、広告に使ったりすることはありません。
- **ほかの人のデータ**: 持ち主以外のユーザーのデータは扱いません。
- **取り消し・削除**: 各サービスの設定からいつでもアクセスを取り消せます（[Google の「サードパーティ製アプリとサービス」](https://myaccount.google.com/connections)、Facebook の「設定とプライバシー」→「ビジネス統合」、TikTok の「設定とプライバシー」→「セキュリティ」→「アプリの権限」）。取り消すと、このツールは何もできなくなります。保存している認証情報は、リポジトリの Secrets から削除すれば消えます。

お問い合わせ: このリポジトリの Issue からどうぞ。
