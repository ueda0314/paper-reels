"""YouTube Data API v3 の小さなクライアント（標準ライブラリだけ）。動画を YouTube ショートとして投稿する。

環境変数（GitHub Secrets から渡す。ログには絶対に出さない）:
  YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN
  YT_PRIVACY（任意: public / unlisted / private。既定は public）
  AI_LABEL（任意。既定は付ける。0 にすると「改変または合成されたコンテンツ」の申告をしない）

  python3 -I pipeline/yt.py auth                                 # 【手元のPCで1回だけ】リフレッシュトークンを取る
  python3 -I pipeline/yt.py thumb <動画ID> <画像>                     # 投稿済みのショートにサムネだけ設定し直す
  python3 -I pipeline/yt.py check                                # 接続テスト（投稿しない）
  python3 -I pipeline/yt.py publish <動画ファイル> <キャプションファイル> [サムネJPEG]   # ショート投稿
  python3 -I pipeline/yt.py publish-long <動画ファイル> <概要欄ファイル> [サムネJPEG]  # 横長の通常動画（長尺）を投稿

ショートの条件（縦長・3分以内）は投稿前に ffprobe で確かめる。長尺は横長・15分以内かを確かめる（15分を超えるとチャンネルの確認が要る）。
タイトルはキャプションの1行目、説明欄はキャプション全文、タグはハッシュタグから作る。長尺のタイトルには #Shorts を付けない。
"""
import http.server
import json
import os
import re
import secrets
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

SCOPES = "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly"
CLIENT_ID = os.environ.get("YT_CLIENT_ID", "").strip()
CLIENT_SECRET = os.environ.get("YT_CLIENT_SECRET", "").strip()
REFRESH = os.environ.get("YT_REFRESH_TOKEN", "").strip()
PRIVACY = (os.environ.get("YT_PRIVACY", "").strip() or "public").lower()
CATEGORY = "27"  # 教育
# 動画は 3DCG と合成音声（AI）で作っているので、合成コンテンツとして申告する（status.containsSyntheticMedia）
AI_LABEL = os.environ.get("AI_LABEL", "").strip() not in ("0", "false", "no")
MAX_SECONDS = 180
MAX_LONG_SECONDS = 15 * 60
_token = ""


def _hide(text):
    for s in (CLIENT_SECRET, REFRESH, _token):
        if len(s) >= 8:
            text = text.replace(s, "***")
    return text


def _req(url, data=None, headers=None, method=None):
    req = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            return r.status, dict(r.headers), r.read()
    except urllib.error.HTTPError as e:
        body = _hide(e.read().decode(errors="replace"))
        raise SystemExit(f"YouTube API error {e.code} on {method or ('POST' if data else 'GET')} "
                         f"{url.split('?')[0]}: {body}")


def token():
    global _token
    if not (CLIENT_ID and CLIENT_SECRET and REFRESH):
        raise SystemExit("YT_CLIENT_ID / YT_CLIENT_SECRET / YT_REFRESH_TOKEN が Secrets に登録されていません")
    if not _token:
        data = urllib.parse.urlencode({"client_id": CLIENT_ID, "client_secret": CLIENT_SECRET,
                                       "refresh_token": REFRESH, "grant_type": "refresh_token"}).encode()
        _, _, body = _req("https://oauth2.googleapis.com/token", data=data)
        _token = json.loads(body)["access_token"]
    return _token


def api(method, path, **params):
    url = f"https://www.googleapis.com/youtube/v3/{path}?" + urllib.parse.urlencode(params)
    _, _, body = _req(url, headers={"Authorization": f"Bearer {token()}"}, method=method)
    return json.loads(body)


def check():
    ch = api("GET", "channels", part="snippet,statistics", mine="true").get("items", [])
    if not ch:
        raise SystemExit("このアカウントには YouTube チャンネルがありません（YouTube でチャンネルを作ってください）")
    c = ch[0]
    print("チャンネル:", c["snippet"]["title"], "/ 動画数:", c["statistics"].get("videoCount"))
    print("公開設定:", PRIVACY)
    print("OK: 接続できました（投稿はしていません）")


def probe(path):
    """(秒数, 幅, 高さ)。ffprobe が無ければ None"""
    try:
        out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                              "stream=width,height:format=duration", "-of", "json", path],
                             check=True, capture_output=True, text=True).stdout
    except (FileNotFoundError, subprocess.CalledProcessError):
        return None
    j = json.loads(out)
    s = j["streams"][0]
    return float(j["format"]["duration"]), int(s["width"]), int(s["height"])


def metadata(caption, long=False):
    """キャプションから タイトル・説明・タグ を作る（YouTube の制限に合わせて切る）"""
    clean = caption.replace("<", "＜").replace(">", "＞").strip()
    first = next((l.strip() for l in clean.splitlines() if l.strip()), "")
    tags = re.findall(r"#([^\s#]+)", clean)
    title = re.sub(r"#\S+", "", first).strip()
    limit = 100 if long else 90
    if len(title) > limit:
        title = title[:limit - 1] + "…"
    if not long:
        title = f"{title} #Shorts"
    desc = clean
    while len(desc.encode()) > 4900:
        desc = desc[:-50]
    kept, total = [], 0
    for t in dict.fromkeys(tags):
        if total + len(t) + 1 > 450:
            break
        kept.append(t)
        total += len(t) + 1
    return title, desc, kept


def set_thumbnail(vid, image):
    """カスタムサムネを設定する。ショートで効かない・チャンネル未確認などで失敗しても投稿は止めない"""
    try:
        with open(image, "rb") as f:
            data = f.read()
        _req(f"https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId={vid}", data=data, method="POST",
             headers={"Authorization": f"Bearer {token()}", "Content-Type": "image/jpeg"})
        print("thumbnail: set")
    except SystemExit as e:
        print(f"WARNING-THUMB: サムネを設定できませんでした（動画は投稿済み）: {e}")


def wait_processed(vid, limit=300):
    """アップロード直後はまだ処理中。処理が終わる前にサムネを送ると、ショートでは後から自動サムネに
    上書きされて残らないことがあるので、処理完了（最大 limit 秒）を待ってから設定する"""
    waited = 0
    while waited < limit:
        items = api("GET", "videos", part="processingDetails,status", id=vid).get("items", [])
        st = items[0].get("processingDetails", {}).get("processingStatus", "") if items else ""
        print("processing:", st or "?")
        if st in ("succeeded", "failed", "terminated"):
            return st
        time.sleep(15)
        waited += 15
    return "timeout"


def thumb_cmd(vid, image):
    wait_processed(vid)
    set_thumbnail(vid, image)


def publish(video, caption_file, thumb="", long=False):
    if PRIVACY not in ("public", "unlisted", "private"):
        raise SystemExit(f"YT_PRIVACY は public / unlisted / private のどれかにしてください（今: {PRIVACY}）")
    info = probe(video)
    if info:
        sec, w, h = info
        print(f"動画: {sec:.1f}秒 {w}x{h}")
        if long:
            if sec > MAX_LONG_SECONDS:
                raise SystemExit(f"長尺は{MAX_LONG_SECONDS // 60}分以内にしてください（この動画は{sec:.0f}秒。超える場合はチャンネルの確認が必要）")
            if w <= h:
                raise SystemExit("長尺の投稿は横長の動画だけです（縦長は publish でショートとして投稿）")
        else:
            if sec > MAX_SECONDS:
                raise SystemExit(f"ショートは{MAX_SECONDS}秒以内です（この動画は{sec:.0f}秒）")
            if w > h:
                raise SystemExit("ショートは縦長か正方形の動画だけです")
    title, desc, tags = metadata(open(caption_file).read(), long)
    print("title:", title)
    meta = {
        "snippet": {"title": title, "description": desc, "tags": tags, "categoryId": CATEGORY,
                    "defaultLanguage": "ja", "defaultAudioLanguage": "ja"},
        "status": {"privacyStatus": PRIVACY, "selfDeclaredMadeForKids": False,
                   "containsSyntheticMedia": AI_LABEL},
    }
    size = os.path.getsize(video)
    init = ("https://www.googleapis.com/upload/youtube/v3/videos?"
            + urllib.parse.urlencode({"uploadType": "resumable", "part": "snippet,status"}))
    _, headers, _ = _req(init, data=json.dumps(meta).encode(), method="POST", headers={
        "Authorization": f"Bearer {token()}", "Content-Type": "application/json; charset=UTF-8",
        "X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": str(size)})
    location = headers.get("Location") or headers.get("location")
    if not location:
        raise SystemExit("アップロード先URLを受け取れませんでした")
    with open(video, "rb") as f:
        data = f.read()
    _, _, body = _req(location, data=data, method="PUT", headers={
        "Authorization": f"Bearer {token()}", "Content-Type": "video/mp4", "Content-Length": str(size)})
    v = json.loads(body)
    vid = v["id"]
    got = v.get("status", {}).get("privacyStatus", "")
    print("privacy:", got)
    print("合成コンテンツの申告:", v.get("status", {}).get("containsSyntheticMedia", AI_LABEL))
    if got and got != PRIVACY:
        print(f"WARNING: {PRIVACY} を指定しましたが {got} になりました。"
              "Google Cloud のプロジェクトが YouTube API の監査前だと、API で上げた動画は非公開に制限されます。")
    if thumb and os.path.exists(thumb):
        wait_processed(vid)
        set_thumbnail(vid, thumb)
    link = f"https://youtu.be/{vid}" if long else f"https://youtube.com/shorts/{vid}"
    print("published:", vid, link)
    return link


def auth():
    """手元のPCで実行する。ブラウザで許可すると、リフレッシュトークンを表示する"""
    cid = CLIENT_ID or input("クライアント ID: ").strip()
    csec = CLIENT_SECRET or input("クライアント シークレット: ").strip()
    state = secrets.token_urlsafe(16)
    got = {}

    class H(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
            if q.get("state", [""])[0] == state:
                got.update({k: v[0] for k, v in q.items()})
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.end_headers()
            self.wfile.write("<p>完了しました。このタブを閉じて、ターミナルに戻ってください。</p>".encode())

        def log_message(self, *a):
            pass

    srv = http.server.HTTPServer(("127.0.0.1", 0), H)
    redirect = f"http://127.0.0.1:{srv.server_port}"
    url = "https://accounts.google.com/o/oauth2/v2/auth?" + urllib.parse.urlencode({
        "client_id": cid, "redirect_uri": redirect, "response_type": "code", "scope": SCOPES,
        "access_type": "offline", "prompt": "consent", "state": state})
    print("\n次のURLをブラウザで開いて、投稿したい YouTube チャンネルのアカウントで許可してください:\n")
    print(url, "\n")
    try:
        import webbrowser
        webbrowser.open(url)
    except Exception:
        pass
    while "code" not in got and "error" not in got:
        srv.handle_request()
    if "error" in got:
        raise SystemExit(f"許可されませんでした: {got['error']}")
    data = urllib.parse.urlencode({"code": got["code"], "client_id": cid, "client_secret": csec,
                                   "redirect_uri": redirect, "grant_type": "authorization_code"}).encode()
    with urllib.request.urlopen("https://oauth2.googleapis.com/token", data=data, timeout=60) as r:
        tok = json.loads(r.read())
    if "refresh_token" not in tok:
        raise SystemExit("リフレッシュトークンが返りませんでした。もう一度やり直してください。")
    print("\nYT_REFRESH_TOKEN に登録する値（人に見せないでください）:\n")
    print(tok["refresh_token"])


if __name__ == "__main__":
    cmd = sys.argv[1:2]
    if cmd == ["check"]:
        check()
    elif cmd == ["thumb"] and len(sys.argv) == 4:
        thumb_cmd(sys.argv[2], sys.argv[3])
    elif cmd == ["auth"]:
        auth()
    elif cmd == ["publish"] and len(sys.argv) in (4, 5):
        publish(*sys.argv[2:])
    elif cmd == ["publish-long"] and len(sys.argv) in (4, 5):
        publish(*sys.argv[2:], long=True)
    else:
        print(__doc__)
        sys.exit(2)
