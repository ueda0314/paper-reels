"""Instagram Graph API の小さなクライアント（標準ライブラリだけ）

環境変数: IG_USER_ID, IG_ACCESS_TOKEN（GitHub Secrets から渡す。ログには絶対に出さない）
         AI_LABEL（任意。既定は付ける。0 にすると「AI情報」ラベルを付けない）

動画は 3DCG と合成音声（AI）で作っているので、投稿に Instagram の「AI情報」ラベルを付ける
（Graph API の is_ai_generated=true。AI 使用の自己申告）。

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
AI_LABEL = os.environ.get("AI_LABEL", "").strip() not in ("0", "false", "no")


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
    check_token()
    print("OK: 接続できました（投稿はしていません）")


def check_token():
    """トークンに付いている権限を出す。投稿の権限が無ければ失敗にする（Facebookログインのトークンだけ）"""
    if HOST != "graph.facebook.com":
        return
    try:
        data = call("GET", "me/permissions").get("data", [])
    except SystemExit as e:
        print("WARNING: 権限は確かめられませんでした:", str(e)[:300])
        return
    scopes = {d["permission"] for d in data if d.get("status") == "granted"}
    print("権限:", ", ".join(sorted(scopes)))
    if "instagram_manage_insights" not in scopes:
        print("WARNING: instagram_manage_insights が無いので、再生・保存・シェアは取れません")
    if "instagram_content_publish" not in scopes:
        raise SystemExit("instagram_content_publish が無いので、投稿できません。権限を足してトークンを作り直してください")


def publish(video_url, caption_file, cover_url=""):
    caption = open(caption_file).read().strip()
    params = dict(media_type="REELS", video_url=video_url, caption=caption, share_to_feed="true")
    if cover_url:
        params["cover_url"] = cover_url
        print("cover:", cover_url)
    if AI_LABEL:
        params["is_ai_generated"] = "true"
    try:
        c = call("POST", f"{USER}/media", **params)
    except SystemExit as e:
        # API 側が is_ai_generated を受け付けないときは、ラベル無しで投稿を続ける（投稿自体は止めない）
        if not (AI_LABEL and "is_ai_generated" in str(e)):
            raise
        print("WARNING: AIラベル（is_ai_generated）が拒否されたので、ラベル無しで投稿します:", e)
        params.pop("is_ai_generated")
        c = call("POST", f"{USER}/media", **params)
    print("AIラベル:", "付ける" if "is_ai_generated" in params else "付けない")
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
