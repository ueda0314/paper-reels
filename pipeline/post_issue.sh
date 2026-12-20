#!/usr/bin/env bash
# 【確認】Issue の動画を Instagram にリール投稿し、続けて YouTube ショート・Threads・TikTok など
# Secrets が登録されている SNS にも投稿して、Issue を「投稿済み」にして閉じる。
#   bash pipeline/post_issue.sh <Issue番号> [予約枠の日付 YYYY-MM-DD]
# 予約枠の日付を渡すと、完了コメントに <!-- slot: 日付 --> を残す（1日1本の判定に使う）。
# 必要な環境変数: GH_TOKEN, GITHUB_REPOSITORY, IG_USER_ID, IG_ACCESS_TOKEN（他の SNS は pipeline/post_more.sh を参照）
# 他の SNS の失敗では止めない（Instagram は投稿済みとして扱い、失敗した SNS だけ /retry で出し直せる）。
set -euo pipefail
issue="$1"; slot="${2:-}"
body=$(gh issue view "$issue" --json body --jq .body)
meta=$(printf '%s' "$body" | grep -oE '<!-- reel: slug=[a-z0-9_-]+ tag=[A-Za-z0-9._-]+ -->' | head -1 || true)
slug=$(printf '%s' "$meta" | sed -E 's/.*slug=([^ ]+).*/\1/')
tag=$(printf '%s' "$meta" | sed -E 's/.*tag=([^ ]+) .*/\1/')
[ -n "$slug" ] && [ -n "$tag" ] || { echo "Issue #$issue から動画情報を読めません"; exit 1; }

rm -rf dl && gh release download "$tag" --pattern "$slug.caption.txt" --dir dl
# Instagram には公開URLを渡す（GitHub のリダイレクト先をそのまま渡す）
url=$(curl -sIL -o /dev/null -w '%{url_effective}' "https://github.com/$GITHUB_REPOSITORY/releases/download/$tag/$slug.mp4")
# 表紙画像: リリースに $slug.jpg があればそれ、無ければリポジトリの experiments3d/ready/$slug.jpg（公開URL）。どちらも無ければ表紙なし
cover=""
if gh release view "$tag" --json assets --jq '.assets[].name' | grep -qx "$slug.jpg"; then
  cover=$(curl -sIL -o /dev/null -w '%{url_effective}' "https://github.com/$GITHUB_REPOSITORY/releases/download/$tag/$slug.jpg")
elif [ -f "experiments3d/ready/$slug.jpg" ]; then
  cover="https://raw.githubusercontent.com/$GITHUB_REPOSITORY/$(git rev-parse HEAD)/experiments3d/ready/$slug.jpg"
fi
python3 -I pipeline/ig.py publish "$url" "dl/$slug.caption.txt" $cover | tee result.txt
link=$(sed -n 's/^published: [^ ]* //p' result.txt)

IG_LINK="$link" bash pipeline/post_more.sh "$tag" "$slug" | tee more.txt
more=$(sed -n '/^---more---$/,$p' more.txt | sed 1d)

gh label create posted --color 0E8A16 --description "投稿済み" --force >/dev/null
gh label create queued --color 5319E7 --description "予約投稿の待ち行列" --force >/dev/null
gh issue edit "$issue" --remove-label review --remove-label queued --add-label posted >/dev/null
note=""
[ -n "$slot" ] && note=" <!-- slot: $slot -->"
msg="✅ 投稿しました
- Instagram: $link"
[ -n "$more" ] && msg="$msg
$more"
gh issue close "$issue" --comment "$msg$note"
echo "posted #$issue $slug $link"
