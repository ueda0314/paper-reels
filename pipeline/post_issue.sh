#!/usr/bin/env bash
# 【確認】Issue の動画を Instagram にリール投稿して、Issue を「投稿済み」にして閉じる。
#   bash pipeline/post_issue.sh <Issue番号> [予約枠の日付 YYYY-MM-DD]
# 予約枠の日付を渡すと、完了コメントに <!-- slot: 日付 --> を残す（1日1本の判定に使う）。
# 必要な環境変数: GH_TOKEN, GITHUB_REPOSITORY, IG_USER_ID, IG_ACCESS_TOKEN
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
python3 -I pipeline/ig.py publish "$url" "dl/$slug.caption.txt" | tee result.txt
link=$(sed -n 's/^published: [^ ]* //p' result.txt)

gh label create posted --color 0E8A16 --description "投稿済み" --force >/dev/null
gh label create queued --color 5319E7 --description "予約投稿の待ち行列" --force >/dev/null
gh issue edit "$issue" --remove-label review --remove-label queued --add-label posted >/dev/null
note=""
[ -n "$slot" ] && note=" <!-- slot: $slot -->"
gh issue close "$issue" --comment "✅ 投稿しました: $link$note"
echo "posted #$issue $slug $link"
