"""TikTok Content Posting API の小さなクライアント（標準ライブラリだけ）。動画を TikTok に送る。

環境変数（GitHub Secrets から渡す。ログには絶対に出さない）:
  TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET, TIKTOK_REFRESH_TOKEN
任意（リポジトリの Variables）:
  TIKTOK_MODE     inbox（既定）… TikTok アプリの受信箱に「下書き」として送る。アプリで通知を開いて投稿する
                  direct      … そのまま投稿する（Direct Post。TikTok の監査が通るまでは「自分だけ」にしか出せない）
  TIKTOK_PRIVACY  direct のときの公開範囲。SELF_ONLY（既定）/ PUBLIC_TO_EVERYONE / MUTUAL_FOLLOW_FRIENDS / FOLLOWER_OF_CREATOR
  AI_LABEL        既定は付ける。0 にすると direct で is_aigc（「AI生成」ラベル）を付けない
  TIKTOK_NEW_REFRESH_FILE  リフレッシュトークンが新しくなったとき、新しい値をこのファイルに書く（Secrets の更新用）

  python3 -I pipeline/tiktok.py auth                                  # 【手元のPCで1回だけ】リフレッシュトークンを取る
  python3 -I pipeline/tiktok.py check                                 # 接続テスト（投稿しない）
  python3 -I pipeline/tiktok.py publish <動画ファイル> <キャプションファイル>
  python3 -I pipeline/tiktok.py caption <キャプションファイル>         # TikTok 用のキャプションを表示するだけ

inbox で送った下書きにはキャプションを付けられない（API に項目が無い）。
アプリで貼れるように、post_more.sh が Issue のコメントに TikTok 用キャプションを載せる。
"""
import hashlib
import http.server
import json
import re
import os
import secrets
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

API = "https://open.tiktokapis.com/v2"
CLIENT_KEY = os.environ.get("TIKTOK_CLIENT_KEY", "").strip()
CLIENT_SECRET = os.environ.get("TIKTOK_CLIENT_SECRET", "").strip()
REFRESH = os.environ.get("TIKTOK_REFRESH_TOKEN", "").strip()
MODE = (os.environ.get("TIKTOK_MODE", "").strip() or "inbox").lower()
PRIVACY = (os.environ.get("TIKTOK_PRIVACY", "").strip() or "SELF_ONLY").upper()
AI_LABEL = os.environ.get("AI_LABEL", "").strip() not in ("0", "false", "no")
NEW_REFRESH_FILE = os.environ.get("TIKTOK_NEW_REFRESH_FILE", "").strip()
# direct には video.publish が要る（アプリで Direct Post を有効にしたときだけ許可される）
SCOPES = "user.info.basic,video.upload" + (",video.publish" if MODE == "direct" else "")
REDIRECT = "http://127.0.0.1:8765/callback/"  # TikTok の Login Kit（Desktop）にこのまま登録する
TITLE_LIMIT = 2200  # UTF-16 の長さ
MB = 1024 * 1024
_token = ""


def _hide(text):
    for s in (CLIENT_SECRET, REFRESH, _token):
        if len(s) >= 8:
            text = text.replace(s, "***")
    return text


def _req(url, data=None, headers=None, method=None, timeout=120):  # 直近の応答ヘッダーを _req.headers に残す
    req = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            _req.headers = dict(r.headers)
            return r.status, r.read()
    except urllib.error.HTTPError as e:
        body = _hide(e.read().decode(errors="replace"))
        raise SystemExit(f"TikTok API error {e.code} on {method or ('POST' if data else 'GET')} "
                         f"{url.split('?')[0]}: {body}")


_req.headers = {}

def _json(body, where):
    j = json.loads(body or b"{}")
    err = j.get("error") or {}
    if err.get("code") not in (None, "", "ok"):
        raise SystemExit(f"TikTok API error on {where}: {err.get('code')} {err.get('message', '')}")
    return j


def token():
    """リフレッシュトークンから24時間有効のアクセストークンを取る"""
    global _token
    if not (CLIENT_KEY and CLIENT_SECRET and REFRESH):
        raise SystemExit("TIKTOK_CLIENT_KEY / TIKTOK_CLIENT_SECRET / TIKTOK_REFRESH_TOKEN が Secrets に登録されていません")
    if _token:
        return _token
    data = urllib.parse.urlencode({"client_key": CLIENT_KEY, "client_secret": CLIENT_SECRET,
                                   "grant_type": "refresh_token", "refresh_token": REFRESH}).encode()
    _, body = _req(f"{API}/oauth/token/", data=data,
                   headers={"Content-Type": "application/x-www-form-urlencoded"})
    j = json.loads(body)
    if "access_token" not in j:
        raise SystemExit(f"アクセストークンを取れませんでした: {j.get('error', '')} {j.get('error_description', '')}"
                         "（リフレッシュトークンの期限切れなら `python3 -I pipeline/tiktok.py auth` で取り直す）")
    _token = j["access_token"]
    new = j.get("refresh_token", "")
    if new and new != REFRESH:
        # TikTok はリフレッシュ時に新しいリフレッシュトークンを返すことがある。新しい方を使わないと次から失敗する
        if NEW_REFRESH_FILE:
            fd = os.open(NEW_REFRESH_FILE, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
            with os.fdopen(fd, "w") as f:
                f.write(new)
        print("WARNING-REFRESH: リフレッシュトークンが新しくなりました（Secrets の TIKTOK_REFRESH_TOKEN を更新する必要があります）")
    days = int(j.get("refresh_expires_in", 0)) // 86400
    if days and days <= 30:
        print(f"WARNING-EXPIRE: リフレッシュトークンの期限まであと{days}日です。`python3 -I pipeline/tiktok.py auth` で取り直してください")
    return _token


def api(path, payload=None, method="POST", **params):
    url = f"{API}/{path}" + ("?" + urllib.parse.urlencode(params) if params else "")
    data = None if payload is None else json.dumps(payload).encode()
    _, body = _req(url, data=data, method=method, headers={
        "Authorization": f"Bearer {token()}", "Content-Type": "application/json; charset=UTF-8"})
    return _json(body, path).get("data", {})


def creator_info():
    return api("post/publish/creator_info/query/", {})


def check():
    me = api("user/info/", method="GET", fields="open_id,display_name").get("user", {})
    print("アカウント:", me.get("display_name"))
    print("モード:", MODE, "（inbox = 受信箱に下書き / direct = そのまま投稿）")
    if MODE == "direct":
        ci = creator_info()
        opts = ci.get("privacy_level_options", [])
        print("ユーザー名:", ci.get("creator_username"), "/ 選べる公開範囲:", ", ".join(opts))
        print("公開範囲の設定:", PRIVACY)
        if PRIVACY not in opts:
            raise SystemExit(f"TIKTOK_PRIVACY={PRIVACY} はこのアカウントでは使えません（選べるのは {', '.join(opts)}）。"
                             "TikTok の監査前は SELF_ONLY だけで、アカウントも非公開にしておく必要があります")
    print("OK: 接続できました（投稿はしていません）")


def utf16_len(s):
    return len(s.encode("utf-16-le")) // 2


def caption_text(caption):
    """TikTok のキャプション（2200文字まで）。長ければ末尾を削る"""
    text = caption.strip()
    if utf16_len(text) <= TITLE_LIMIT:
        return text
    while utf16_len(text) > TITLE_LIMIT - 1:
        text = text[:-1]
    return text.rstrip() + "…"


CHUNK = 5 * MB  # TikTok の決まり: 1つの塊は 5MB〜64MB（最後の塊だけ余りを含めて大きくてよい）


def chunks(size):
    """(chunk_size, total_chunk_count)。5MB ずつに分けて送る（最後の塊が余りを含む）。5MB 未満は1回で送る。
    16.8MB を1回で送ったとき、TikTok 側に先頭の約4MBしか残らず、動画が17秒あたりで止まった（2026-12-24）。
    10MB 未満は 5MB の塊を2つ作れないので1回で送る（chunk_size と動画の大きさを同じにしないと
    "The chunk size is invalid" になる。9.9MB の動画で起きた 2026-12-27）"""
    if size < 2 * CHUNK:
        return size, 1
    return CHUNK, size // CHUNK


def upload(upload_url, path, size, chunk, count):
    with open(path, "rb") as f:
        for i in range(count):
            first = i * chunk
            last = size - 1 if i == count - 1 else first + chunk - 1
            f.seek(first)
            data = f.read(last - first + 1)
            for attempt in range(3):
                try:
                    st, _ = _req(upload_url, data=data, method="PUT", timeout=600, headers={
                        "Content-Type": "video/mp4", "Content-Length": str(len(data)),
                        "Content-Range": f"bytes {first}-{last}/{size}"})
                    break
                except SystemExit as e:
                    if " error 5" not in str(e) or attempt == 2:
                        raise
                    time.sleep(5)
            got = _req.headers.get("Content-Range") or _req.headers.get("content-range") or ""
            print(f"upload: {i + 1}/{count} bytes {first}-{last}/{size} ({st}) {got}".rstrip())
    # 最後の応答の Content-Range（例: bytes 0-21252728/21252728）で、全部受け取られたか確かめる
    m = re.match(r"bytes 0-(\d+)/(\d+)", got or "")
    if m and int(m.group(1)) + 1 < size:
        raise SystemExit(f"TikTok が受け取ったのは {int(m.group(1)) + 1} バイトまででした（動画は {size} バイト）。途中で切れています")


def check_bytes(st, size):
    """TikTok が受け取ったバイト数が、動画の大きさと合っているか確かめる"""
    got = st.get("uploaded_bytes")
    print("uploaded_bytes:", got, "/", size)
    if got and int(got) < size:
        raise SystemExit(f"TikTok が受け取ったのは {got} バイトだけでした（動画は {size} バイト）。途中で切れています")


def wait(publish_id, done):
    """状態を見て、done（SEND_TO_USER_INBOX か PUBLISH_COMPLETE）になるまで最大10分待つ"""
    st = {}
    for _ in range(60):
        st = api("post/publish/status/fetch/", {"publish_id": publish_id})
        s = st.get("status")
        print("status:", s)
        if s in done:
            return st
        if s == "FAILED":
            raise SystemExit(f"TikTok 側の処理に失敗: {st.get('fail_reason', '')}")
        time.sleep(10)
    raise SystemExit(f"動画の処理が10分で終わりませんでした（最後の状態: {st.get('status')}）")


def publish(video, caption_file):
    if MODE not in ("inbox", "direct"):
        raise SystemExit(f"TIKTOK_MODE は inbox か direct にしてください（今: {MODE}）")
    size = os.path.getsize(video)
    chunk, count = chunks(size)
    source = {"source": "FILE_UPLOAD", "video_size": size, "chunk_size": chunk, "total_chunk_count": count}
    user = ""
    if MODE == "direct":
        ci = creator_info()
        user = ci.get("creator_username", "")
        opts = ci.get("privacy_level_options", [])
        if PRIVACY not in opts:
            raise SystemExit(f"TIKTOK_PRIVACY={PRIVACY} はこのアカウントでは使えません（選べるのは {', '.join(opts)}）")
        post = {"title": caption_text(open(caption_file).read()), "privacy_level": PRIVACY,
                "disable_comment": bool(ci.get("comment_disabled")), "disable_duet": bool(ci.get("duet_disabled")),
                "disable_stitch": bool(ci.get("stitch_disabled")), "is_aigc": AI_LABEL,
                "brand_content_toggle": False, "brand_organic_toggle": False}
        print("公開範囲:", PRIVACY, "/ AI生成ラベル:", AI_LABEL)
        init = api("post/publish/video/init/", {"post_info": post, "source_info": source})
    else:
        init = api("post/publish/inbox/video/init/", {"source_info": source})
    pid = init["publish_id"]
    print("publish_id:", pid)
    upload(init["upload_url"], video, size, chunk, count)

    if MODE == "inbox":
        st = wait(pid, ("SEND_TO_USER_INBOX", "PUBLISH_COMPLETE"))
        check_bytes(st, size)
        print("published:", pid, "受信箱に下書きを送りました（TikTok アプリの通知から投稿してください）")
        return
    st = wait(pid, ("PUBLISH_COMPLETE",))
    check_bytes(st, size)
    ids = st.get("publicaly_available_post_id") or []
    if ids and user:
        link = f"https://www.tiktok.com/@{user}/video/{ids[0]}"
    elif PRIVACY == "SELF_ONLY":
        link = "投稿しました（公開範囲「自分だけ」なので、アプリのプロフィールで確認できます）"
    else:
        link = "投稿しました（審査が終わると公開されます。アプリのプロフィールで確認できます）"
    if PRIVACY == "SELF_ONLY":
        print("WARNING-PRIVATE: 公開範囲が「自分だけ」です")
    print("published:", pid, link)


def auth():
    """手元のPCで実行する。ブラウザで許可すると、リフレッシュトークンを表示する"""
    key = CLIENT_KEY or input("Client key: ").strip()
    sec = CLIENT_SECRET or input("Client secret: ").strip()
    state = secrets.token_urlsafe(16)
    verifier = secrets.token_urlsafe(64)[:96]
    challenge = hashlib.sha256(verifier.encode()).hexdigest()  # TikTok は16進の SHA256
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

    p = urllib.parse.urlparse(REDIRECT)
    srv = http.server.HTTPServer((p.hostname, p.port), H)
    url = "https://www.tiktok.com/v2/auth/authorize/?" + urllib.parse.urlencode({
        "client_key": key, "response_type": "code", "scope": SCOPES, "redirect_uri": REDIRECT,
        "state": state, "code_challenge": challenge, "code_challenge_method": "S256"})
    print("\n次のURLをブラウザで開いて、投稿したい TikTok アカウントで許可してください:\n")
    print(url, "\n")
    try:
        import webbrowser
        webbrowser.open(url)
    except Exception:
        pass
    while "code" not in got and "error" not in got:
        srv.handle_request()
    if "error" in got:
        raise SystemExit(f"許可されませんでした: {got['error']} {got.get('error_description', '')}")
    data = urllib.parse.urlencode({"client_key": key, "client_secret": sec, "code": got["code"],
                                   "grant_type": "authorization_code", "redirect_uri": REDIRECT,
                                   "code_verifier": verifier}).encode()
    with urllib.request.urlopen(urllib.request.Request(
            f"{API}/oauth/token/", data=data,
            headers={"Content-Type": "application/x-www-form-urlencoded"}), timeout=60) as r:
        tok = json.loads(r.read())
    if "refresh_token" not in tok:
        raise SystemExit(f"リフレッシュトークンが返りませんでした: {tok.get('error', '')} {tok.get('error_description', '')}")
    print("許可された権限:", tok.get("scope"))
    print("\nTIKTOK_REFRESH_TOKEN に登録する値（人に見せないでください。365日有効）:\n")
    print(tok["refresh_token"])


if __name__ == "__main__":
    cmd = sys.argv[1:2]
    if cmd == ["check"]:
        check()
    elif cmd == ["auth"]:
        auth()
    elif cmd == ["publish"] and len(sys.argv) == 4:
        publish(sys.argv[2], sys.argv[3])
    elif cmd == ["caption"] and len(sys.argv) == 3:
        print(caption_text(open(sys.argv[2]).read()))
    else:
        print(__doc__)
        sys.exit(2)
