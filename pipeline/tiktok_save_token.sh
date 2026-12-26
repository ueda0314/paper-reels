#!/usr/bin/env bash
# TikTok の新しいリフレッシュトークン（tiktok.py が書いたファイル）を、Secrets の TIKTOK_REFRESH_TOKEN に保存する。
#   bash pipeline/tiktok_save_token.sh <ファイル>
# TikTok はトークンを使うたびに新しいリフレッシュトークンを返し、古いものは少しあとで使えなくなる（2026-12-24 に確認）。
# 保存には、リポジトリの Secrets を書ける個人用トークン（TIKTOK_SECRET_WRITER か GH_SECRETS_TOKEN）が要る。
# 保存できなかったときは「WARNING-SECRET:」を出す（post_more.sh が Issue に ⚠️ を付ける）。失敗にはしない。
set -uo pipefail
f="${1:-}"
[ -n "$f" ] && [ -s "$f" ] || exit 0
if [ -n "${TIKTOK_SECRET_WRITER:-}" ] &&
   GH_TOKEN="$TIKTOK_SECRET_WRITER" gh secret set TIKTOK_REFRESH_TOKEN --repo "$GITHUB_REPOSITORY" < "$f"; then
  echo "TIKTOK_REFRESH_TOKEN を新しい値に更新しました"
else
  echo "WARNING-SECRET: 新しいリフレッシュトークンを Secrets に保存できませんでした（書き込み用トークンが無いか、権限が足りません）"
fi
rm -f "$f"
exit 0
