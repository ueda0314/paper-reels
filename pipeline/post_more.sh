#!/usr/bin/env bash
# Instagram 以外の SNS（YouTube ショート・Threads）にも同じ動画を投稿する。
#   bash pipeline/post_more.sh <リリースのタグ> <slug> [youtube threads ...]
# プラットフォームを省くと「Secrets が登録されているもの全部」に投稿する。
# 1つ失敗しても他は続け、このスクリプト自体は失敗にしない（Instagram の投稿を巻き戻さないため）。
# 結果は Markdown の箇条書きで標準出力の最後に「---more---」の後ろに出す。
# 必要な環境変数: GH_TOKEN, GITHUB_REPOSITORY と、各 SNS の Secrets
#   YouTube: YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN（任意で YT_PRIVACY）
#   Threads: THREADS_USER_ID, THREADS_ACCESS_TOKEN
set -uo pipefail
tag="$1"; slug="$2"; shift 2
want="$*"

enabled() {
  case "$1" in
    youtube) [ -n "${YT_REFRESH_TOKEN:-}" ] ;;
    threads) [ -n "${THREADS_ACCESS_TOKEN:-}" ] ;;
    *) return 1 ;;
  esac
}
label() { case "$1" in youtube) echo "YouTube ショート" ;; threads) echo "Threads" ;; *) echo "$1" ;; esac; }

[ -n "$want" ] || want="youtube threads"
mkdir -p dl-more
results=""
for p in $want; do
  if ! enabled "$p"; then
    echo "skip $p（Secrets 未登録）"
    case " $* " in *" $p "*) results+="- $(label "$p"): ⚠️ Secrets が未登録なので投稿していません"$'\n' ;; esac
    continue
  fi
  echo "::group::$p"
  log="dl-more/$p.log"
  case "$p" in
    youtube)
      ( [ -f "dl-more/$slug.mp4" ] || gh release download "$tag" --pattern "$slug.mp4" --dir dl-more ) &&
      ( [ -f "dl-more/$slug.caption.txt" ] || gh release download "$tag" --pattern "$slug.caption.txt" --dir dl-more ) &&
      thumb=""
      if [ -f "dl-more/$slug.jpg" ] || gh release download "$tag" --pattern "$slug.jpg" --dir dl-more 2>/dev/null; then thumb="dl-more/$slug.jpg"
      elif [ -f "experiments3d/ready/$slug.jpg" ]; then thumb="experiments3d/ready/$slug.jpg"; fi
      python3 -I pipeline/yt.py publish "dl-more/$slug.mp4" "dl-more/$slug.caption.txt" $thumb 2>&1 | tee "$log"
      ok=${PIPESTATUS[0]} ;;
    threads)
      ( [ -f "dl-more/$slug.caption.txt" ] || gh release download "$tag" --pattern "$slug.caption.txt" --dir dl-more ) &&
      url=$(curl -sIL -o /dev/null -w '%{url_effective}' "https://github.com/$GITHUB_REPOSITORY/releases/download/$tag/$slug.mp4") &&
      python3 -I pipeline/threads.py publish "$url" "dl-more/$slug.caption.txt" 2>&1 | tee "$log"
      ok=${PIPESTATUS[0]} ;;
  esac
  echo "::endgroup::"
  link=$(sed -n 's/^published: [^ ]* //p' "$log" 2>/dev/null | tail -1)
  if [ "${ok:-1}" = 0 ] && [ -n "$link" ]; then
    warn=""; grep -q '^WARNING:' "$log" && warn="（⚠️ YouTube 側で非公開に制限されています。README の「YouTube の公開制限」を見てください）"
    grep -q '^WARNING-THUMB:' "$log" && warn="$warn（⚠️ サムネは設定できませんでした。YouTube Studio で手動で差し替えられます）"
    results+="- $(label "$p"): $link$warn"$'\n'
  else
    results+="- $(label "$p"): ❌ 失敗しました（\`/retry $p\` とコメントすると、この SNS だけやり直します）"$'\n'
  fi
  ok=1
done
echo "---more---"
printf '%s' "$results"
exit 0
