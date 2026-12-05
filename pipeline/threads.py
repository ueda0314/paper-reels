"""Threads API の小さなクライアント（標準ライブラリだけ）。動画を Threads に投稿する。

環境変数（GitHub Secrets から渡す。ログには絶対に出さない）: THREADS_USER_ID, THREADS_ACCESS_TOKEN

  python3 -I pipeline/threads.py check                                  # 接続テスト（投稿しない）
  python3 -I pipeline/threads.py publish <動画URL> <キャプションファイル>   # 動画投稿

Threads の本文は500文字まで。キャプションが長いときは
「1行目 + 出典のURL + 音声クレジット」に縮める（全文はインスタ・YouTube側にある）。
"""
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

TOKEN = os.environ.get("THREADS_ACCESS_TOKEN", "").strip()
USER = os.environ.get("THREADS_USER_ID", "").strip()
BASE = "https://graph.threads.net/v1.0"
LIMIT = 500


def call(method, path, **params):
    params["access_token"] = TOKEN
    q = urllib.parse.urlencode(params)
    url, data = f"{BASE}/{path}", None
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
        shown = path.replace(USER, "<THREADS_USER_ID>") if USER else path
        raise SystemExit(f"Threads API error {e.code} on {method} /{shown}: {body}")


def need():
    if not TOKEN or not USER:
        raise SystemExit("THREADS_USER_ID か THREADS_ACCESS_TOKEN が Secrets に登録されていません")


def check():
    need()
    me = call("GET", "me", fields="id,username")
    print("アカウント:", me.get("username"))
    print("OK: 接続できました（投稿はしていません）")


def shorten(caption):
    caption = caption.strip()
    if len(caption) <= LIMIT:
        return caption
    lines = [l.strip() for l in caption.splitlines() if l.strip()]
    keep = [lines[0]] if lines else []
    doi = next((l for l in lines if re.match(r"https?://", l)), "")
    credit = next((l for l in lines if l.startswith("音声:")), "")
    if doi:
        keep.append("📄 出典: " + doi)
    if credit:
        keep.append(credit)
    text = "\n\n".join(keep)
    return text[:LIMIT - 1] + "…" if len(text) > LIMIT else text


def publish(video_url, caption_file):
    need()
    text = shorten(open(caption_file).read())
    c = call("POST", f"{USER}/threads", media_type="VIDEO", video_url=video_url, text=text)
    cid = c["id"]
    print("container:", cid)
    for _ in range(60):  # 最大10分待つ
        st = call("GET", cid, fields="status,error_message")
        print("status:", st.get("status"))
        if st.get("status") == "FINISHED":
            break
        if st.get("status") in ("ERROR", "EXPIRED"):
            raise SystemExit(f"動画の処理に失敗: {st}")
        time.sleep(10)
    else:
        raise SystemExit("動画の処理が10分で終わりませんでした")
    p = call("POST", f"{USER}/threads_publish", creation_id=cid)
    link = call("GET", p["id"], fields="permalink").get("permalink", "")
    print("published:", p["id"], link)
    return link


if __name__ == "__main__":
    if sys.argv[1:2] == ["check"]:
        check()
    elif sys.argv[1:2] == ["publish"] and len(sys.argv) == 4:
        publish(sys.argv[2], sys.argv[3])
    else:
        print(__doc__)
        sys.exit(2)
