"""Instagram Graph API の小さなクライアント（標準ライブラリだけ）

環境変数: IG_USER_ID, IG_ACCESS_TOKEN（GitHub Secrets から渡す。ログには絶対に出さない）

  python3 -I pipeline/ig.py check                                  # 接続テスト（投稿しない）
  python3 -I pipeline/ig.py publish <動画URL> <キャプションファイル> [表紙画像URL]   # リール投稿（表紙は JPEG の公開URL）
"""
import json, os, sys, time, urllib.error, urllib.parse, urllib.request

VERSION = os.environ.get("GRAPH_VERSION", "v22.0")
TOKEN = os.environ.get("IG_ACCESS_TOKEN", "").strip()
USER = os.environ.get("IG_USER_ID", "").strip()
# Instagramログインのトークンは "IG" で始まる → graph.instagram.com
# システムユーザー / Facebookログインのトークン → graph.facebook.com
HOST = "graph.instagram.com" if TOKEN.startswith("IG") else "graph.facebook.com"


def call(method, path, **params):
    url = f"https://{HOST}/{VERSION}/{path}"
    data = None
    params["access_token"] = TOKEN
    q = urllib.parse.urlencode(params)
    if method == "GET":
        url += "?" + q
    else:
        data = q.encode()
    try:
        with urllib.request.urlopen(urllib.request.Request(url, data=data, method=method), timeout=60) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        body = e.read().decode(errors="replace")
        if TOKEN:
            body = body.replace(TOKEN, "***")
        raise SystemExit(f"API error {e.code} on {method} /{path.replace(USER, '<IG_USER_ID>')}: {body}")


def check():
    if not TOKEN or not USER:
        raise SystemExit("IG_USER_ID か IG_ACCESS_TOKEN が Secrets に登録されていません")
    print(f"host: {HOST} ({VERSION})")
    me = call("GET", USER, fields="username,media_count")
    print("アカウント:", me.get("username"), "/ 投稿数:", me.get("media_count"))
    lim = call("GET", f"{USER}/content_publishing_limit", fields="quota_usage,config")
    print("投稿枠:", json.dumps(lim.get("data", lim), ensure_ascii=False))
    print("OK: 接続できました（投稿はしていません）")


def publish(video_url, caption_file, cover_url=""):
    caption = open(caption_file).read().strip()
    extra = {"cover_url": cover_url} if cover_url else {}
    if cover_url:
        print("cover:", cover_url)
    c = call("POST", f"{USER}/media", media_type="REELS", video_url=video_url, caption=caption, share_to_feed="true", **extra)
    cid = c["id"]
    print("container:", cid)
    for _ in range(60):  # 最大10分待つ
        st = call("GET", cid, fields="status_code,status")
        print("status:", st.get("status_code"))
        if st.get("status_code") == "FINISHED":
            break
        if st.get("status_code") in ("ERROR", "EXPIRED"):
            raise SystemExit(f"動画の処理に失敗: {st}")
        time.sleep(10)
    else:
        raise SystemExit("動画の処理が10分で終わりませんでした")
    p = call("POST", f"{USER}/media_publish", creation_id=cid)
    link = call("GET", p["id"], fields="permalink").get("permalink", "")
    print("published:", p["id"], link)
    return link


if __name__ == "__main__":
    if sys.argv[1:2] == ["check"]:
        check()
    elif sys.argv[1:2] == ["publish"] and len(sys.argv) in (4, 5):
        publish(*sys.argv[2:])
    else:
        print(__doc__)
        sys.exit(2)
