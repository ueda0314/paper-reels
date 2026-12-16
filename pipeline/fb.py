"""Facebook ページに動画を投稿する小さなクライアント（標準ライブラリだけ）

環境変数（GitHub Secrets から渡す。ログには絶対に出さない）: FB_PAGE_ID, FB_PAGE_TOKEN
任意: AI_LABEL（既定は付ける。0 にすると付けない）, GRAPH_VERSION（既定 v22.0）

個人のプロフィールには API で投稿できないので、Facebook「ページ」に投稿する。
FB_PAGE_TOKEN は「ページアクセストークン」（README の「Facebook ページにも投稿する」で作る。期限なし）。

- 90秒以下の動画 → リール（Reels Publishing API）。AI ラベルは is_ai_generated=true で付ける
- 90秒を超える動画 → リールの上限（3〜90秒）を超えるので、ページの通常の動画として投稿する。
  この方法には AI ラベルの指定が無いので、説明文の最後に AI 作成の表記を入れる

  python3 -I pipeline/fb.py check                                     # 接続テスト（投稿しない）
  python3 -I pipeline/fb.py publish <動画ファイル> <キャプションファイル> [表紙画像ファイル]
"""
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid

VERSION = os.environ.get("GRAPH_VERSION", "v22.0")
TOKEN = os.environ.get("FB_PAGE_TOKEN", "").strip()
PAGE = os.environ.get("FB_PAGE_ID", "").strip()
GRAPH = f"https://graph.facebook.com/{VERSION}"
AI_LABEL = os.environ.get("AI_LABEL", "").strip() not in ("0", "false", "no")
AI_NOTE = "🤖 この動画はAIツール（3DCG・合成音声）で作成しています"
REEL_MAX = 90.0  # リールにできる長さの上限（秒）


def _hide(text):
    text = text.replace(TOKEN, "***") if TOKEN else text
    return text.replace(PAGE, "<FB_PAGE_ID>") if PAGE else text


def _send(req, what):
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        raise SystemExit(f"Facebook API error {e.code} on {_hide(what)}: {_hide(e.read().decode(errors='replace'))}")


def call(method, path, **params):
    params["access_token"] = TOKEN
    q = urllib.parse.urlencode(params)
    url, data = f"{GRAPH}/{path}", None
    if method == "GET":
        url += "?" + q
    else:
        data = q.encode()
    return _send(urllib.request.Request(url, data=data, method=method), f"{method} /{path}")


def multipart(url, fields, files, what):
    """files: {名前: (ファイルパス, Content-Type)}"""
    b = uuid.uuid4().hex
    parts = []
    for k, v in fields.items():
        parts.append(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode())
    for k, (path, ctype) in files.items():
        head = f'--{b}\r\nContent-Disposition: form-data; name="{k}"; filename="{os.path.basename(path)}"\r\nContent-Type: {ctype}\r\n\r\n'
        with open(path, "rb") as f:
            parts.append(head.encode() + f.read() + b"\r\n")
    parts.append(f"--{b}--\r\n".encode())
    req = urllib.request.Request(url, data=b"".join(parts), method="POST",
                                 headers={"Content-Type": f"multipart/form-data; boundary={b}"})
    return _send(req, what)


def need():
    if not TOKEN or not PAGE:
        raise SystemExit("FB_PAGE_ID か FB_PAGE_TOKEN が Secrets に登録されていません")


def duration(path):
    """MP4 の長さ（秒）を mvhd ボックスから読む"""
    with open(path, "rb") as f:
        data = f.read()

    def boxes(start, end):
        i = start
        while i + 8 <= end:
            size = int.from_bytes(data[i:i + 4], "big")
            kind = data[i + 4:i + 8]
            head = 8
            if size == 1:
                size, head = int.from_bytes(data[i + 8:i + 16], "big"), 16
            elif size == 0:
                size = end - i
            if size < head:
                return
            yield kind, i + head, i + size
            i += size

    for kind, s, e in boxes(0, len(data)):
        if kind == b"moov":
            for k2, s2, _ in boxes(s, e):
                if k2 == b"mvhd":
                    if data[s2] == 1:
                        scale = int.from_bytes(data[s2 + 20:s2 + 24], "big")
                        dur = int.from_bytes(data[s2 + 24:s2 + 32], "big")
                    else:
                        scale = int.from_bytes(data[s2 + 12:s2 + 16], "big")
                        dur = int.from_bytes(data[s2 + 16:s2 + 20], "big")
                    return dur / scale
    raise SystemExit(f"{path} の長さを読めません（MP4 ではない？）")


def check():
    need()
    page = call("GET", PAGE, fields="name,link")
    print("ページ:", page.get("name"), page.get("link", ""))
    try:
        info = call("GET", "debug_token", input_token=TOKEN).get("data", {})
    except SystemExit as e:
        print("権限の確認はスキップ:", e)
        info = {}
    if info:
        scopes = set(info.get("scopes", []))
        miss = {"pages_show_list", "pages_read_engagement", "pages_manage_posts"} - scopes
        print("権限:", ", ".join(sorted(scopes)))
        if miss:
            raise SystemExit("足りない権限: " + ", ".join(sorted(miss)))
        exp = info.get("expires_at", 0)
        print("期限:", "なし" if not exp else time.strftime("%Y-%m-%d", time.gmtime(exp)))
        if info.get("type") != "PAGE":
            print("注意: これはページアクセストークンではありません（README の手順で me/accounts から取ったものを使う）")
    print("OK: 接続できました（投稿はしていません）")


def wait(video_id, ready):
    for _ in range(60):  # 最大10分待つ
        st = call("GET", video_id, fields="status").get("status", {})
        print("status:", json.dumps(st, ensure_ascii=False))
        if st.get("video_status") == "error" or any(
                (st.get(p) or {}).get("status") == "error" for p in ("uploading_phase", "processing_phase", "publishing_phase")):
            raise SystemExit(f"動画の処理に失敗: {st}")
        if ready(st):
            return
        time.sleep(10)
    raise SystemExit("動画の処理が10分で終わりませんでした")


def set_thumb(video_id, cover):
    try:
        multipart(f"{GRAPH}/{video_id}/thumbnails", {"access_token": TOKEN, "is_preferred": "true"},
                  {"source": (cover, "image/jpeg")}, f"POST /{video_id}/thumbnails")
        print("cover:", cover)
    except SystemExit as e:
        print("WARNING-THUMB: 表紙を設定できませんでした:", e)


def publish_reel(video, text, cover):
    start = call("POST", f"{PAGE}/video_reels", upload_phase="start")
    vid = start["video_id"]
    print("video_id:", vid)
    size = os.path.getsize(video)
    with open(video, "rb") as f:
        req = urllib.request.Request(
            f"https://rupload.facebook.com/video-upload/{VERSION}/{vid}", data=f.read(), method="POST",
            headers={"Authorization": f"OAuth {TOKEN}", "offset": "0", "file_size": str(size),
                     "Content-Type": "application/octet-stream"})
    up = _send(req, f"POST rupload /{vid}")
    if not up.get("success"):
        raise SystemExit(f"アップロードに失敗: {up}")
    wait(vid, lambda st: (st.get("uploading_phase") or {}).get("status") == "complete")
    if cover:
        set_thumb(vid, cover)
    params = dict(upload_phase="finish", video_id=vid, video_state="PUBLISHED", description=text)
    if AI_LABEL:
        params["is_ai_generated"] = "true"
    try:
        call("POST", f"{PAGE}/video_reels", **params)
    except SystemExit as e:
        # API 側が is_ai_generated を受け付けないときは、本文に AI 表記を入れて投稿を続ける
        if not (AI_LABEL and "is_ai_generated" in str(e)):
            raise
        print("WARNING-AI: AIラベル（is_ai_generated）が拒否されたので、本文に AI 表記を入れて投稿します:", e)
        params.pop("is_ai_generated")
        params["description"] = text + "\n\n" + AI_NOTE
        call("POST", f"{PAGE}/video_reels", **params)
    print("AIラベル:", "付ける" if "is_ai_generated" in params else ("本文に表記" if AI_LABEL else "付けない"))
    wait(vid, lambda st: st.get("video_status") in ("ready", "published")
         or (st.get("publishing_phase") or {}).get("status") == "complete")
    return vid, f"https://www.facebook.com/reel/{vid}"


def publish_video(video, text, cover):
    if AI_LABEL:
        text = text + "\n\n" + AI_NOTE
        print("AIラベル: 本文に表記（通常の動画には AI ラベルの API が無いため）")
    files = {"source": (video, "video/mp4")}
    if cover:
        files["thumb"] = (cover, "image/jpeg")
        print("cover:", cover)
    r = multipart(f"https://graph-video.facebook.com/{VERSION}/{PAGE}/videos",
                  {"access_token": TOKEN, "description": text, "published": "true"}, files, "POST /<FB_PAGE_ID>/videos")
    vid = r["id"]
    print("video_id:", vid)
    wait(vid, lambda st: st.get("video_status") in ("ready", "published"))
    link = call("GET", vid, fields="permalink_url").get("permalink_url", "")
    if link.startswith("/"):
        link = "https://www.facebook.com" + link
    return vid, link or f"https://www.facebook.com/{vid}"


def publish(video, caption_file, cover=""):
    need()
    text = open(caption_file).read().strip()
    sec = duration(video)
    print(f"長さ: {sec:.1f}秒")
    if sec <= REEL_MAX:
        vid, link = publish_reel(video, text, cover)
    else:
        print(f"WARNING-LONG: {REEL_MAX:.0f}秒を超えるのでリールではなく通常の動画として投稿します")
        vid, link = publish_video(video, text, cover)
    print("published:", vid, link)
    return link


if __name__ == "__main__":
    if sys.argv[1:2] == ["check"]:
        check()
    elif sys.argv[1:2] == ["duration"] and len(sys.argv) == 3:
        print(f"{duration(sys.argv[2]):.2f}")
    elif sys.argv[1:2] == ["publish"] and len(sys.argv) in (4, 5):
        publish(*sys.argv[2:])
    else:
        print(__doc__)
        sys.exit(2)
