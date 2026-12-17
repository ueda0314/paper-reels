"""Threads API の小さなクライアント（標準ライブラリだけ）。動画を Threads に投稿する。

環境変数（GitHub Secrets から渡す。ログには絶対に出さない）: THREADS_ACCESS_TOKEN（必須）, THREADS_USER_ID（任意。空なら「me」= トークンの持ち主）
任意: AI_LABEL（既定は付ける。0 にすると本文末尾の AI 表記を付けない）

Threads API には AI ラベルの指定が無い（2026年12月時点）ので、本文の最後に AI 作成の表記を入れる。

  python3 -I pipeline/threads.py check                                  # 接続テスト（投稿しない）
  python3 -I pipeline/threads.py publish <動画URL> <キャプションファイル> [slug]   # 動画投稿（スレッド形式）
  python3 -I pipeline/threads.py refresh <出力ファイル>                  # 長期トークンを延長し、新しいトークンをファイルに書く（画面には出さない）

長期トークンは60日で切れる。refresh すると、その日からまた60日使える（発行から24時間以上たっていること）。

Threads では「スレッド形式」で出す（最初の数行のインパクトが大事なため）:
  1. 最初の投稿 = 実験のフック（「こんな実験があった」）+ 動画 + AI 表記
  2. それに返信する形で、実験の中身を順に（台本のナレーションを数場面ずつ）
  3. 出典と注意書き
  4. 最後にインスタの動画のリンク（環境変数 IG_LINK があるとき）
本文は台本 experiments3d/eps/*/script.json（裏どり済み）から自動で作る。
手で書きたいときは experiments3d/threads/<slug>.txt を置く（投稿ごとに「---」だけの行で区切る。1つ目がフック）。
台本が見つからない動画は、これまでどおりキャプションを縮めた1投稿にする。各投稿は500文字まで。

  python3 -I pipeline/threads.py preview <キャプションファイル> [slug]   # 投稿する文章を表示するだけ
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
USER = os.environ.get("THREADS_USER_ID", "").strip() or "me"
ROOT = "https://graph.threads.net"
BASE = ROOT + "/v1.0"
LIMIT = 500
AI_LABEL = os.environ.get("AI_LABEL", "").strip() not in ("0", "false", "no")
AI_NOTE = "🤖 この動画はAIツール（3DCG・合成音声）で作成しています"


def call(method, path, **params):
    params["access_token"] = TOKEN
    q = urllib.parse.urlencode(params)
    # 「/」で始まるパスはバージョンなし（トークン延長など）
    url, data = (ROOT + path if path.startswith("/") else f"{BASE}/{path}"), None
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
        shown = path.replace(USER, "<THREADS_USER_ID>") if USER != "me" else path
        raise SystemExit(f"Threads API error {e.code} on {method} /{shown.lstrip('/')}: {body}")


def need():
    if not TOKEN:
        raise SystemExit("THREADS_ACCESS_TOKEN が Secrets に登録されていません")


def check():
    need()
    me = call("GET", "me", fields="id,username")
    print("アカウント:", me.get("username"))
    print("OK: 接続できました（投稿はしていません）")


def refresh(out_file):
    need()
    r = call("GET", "/refresh_access_token", grant_type="th_refresh_token")
    new = r.get("access_token", "")
    if not new:
        raise SystemExit("新しいトークンを受け取れませんでした")
    if os.environ.get("GITHUB_ACTIONS"):
        print(f"::add-mask::{new}")
    with open(out_file, "w") as f:
        f.write(new)
    days = int(r.get("expires_in", 0)) // 86400
    print(f"OK: トークンを延長しました（あと約{days}日有効）")


def shorten(caption, limit=LIMIT):
    caption = caption.strip()
    if len(caption) <= limit:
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
    return text[:limit - 1] + "…" if len(text) > limit else text


def compose(caption):
    """Threads に出す本文。AI 表記の分を空けて縮め、最後に AI 表記を付ける"""
    if not AI_LABEL:
        return shorten(caption)
    return shorten(caption, LIMIT - len(AI_NOTE) - 2) + "\n\n" + AI_NOTE


HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
REPLY_SIZE = 150  # 返信1つあたりの目安の文字数（スマホでさっと読める長さ）


def find_script(slug):
    """exp_hans1907 → experiments3d/eps/hans/script.json（台本の slug が hans1907_3d のように始まるもの）"""
    key = re.sub(r"^exp_", "", slug or "")
    if not key:
        return None
    names = {key, re.sub(r"\d+$", "", key)}  # hans1907 と hans のどちらの書き方にも合わせる
    eps = os.path.join(REPO, "experiments3d", "eps")
    for d in sorted(os.listdir(eps)) if os.path.isdir(eps) else []:
        f = os.path.join(eps, d, "script.json")
        try:
            sp = json.load(open(f))
        except (OSError, ValueError):
            continue
        if str(sp.get("slug", "")).split("_")[0] in names or d in names:
            return sp
    return None


def display_text(scene):
    """ナレーションの文を、読む文章にする。古い台本は読み方をひらがなで say に書いているので、
    見出しの「漢字（よみ）」を使って漢字に戻す（例: せんたくもう → 選択盲）"""
    say = scene.get("say", "").strip()
    for h in scene.get("head", []) or []:
        for word, yomi in re.findall(r"([^\s（）「」]+)（([ぁ-んー]+)）", str(h)):
            say = say.replace(yomi, word)
    return say


def caption_notes(caption):
    """キャプションから「📄 出典…」と「※注意書き」の段落を取り出す"""
    paras = [p.strip() for p in re.split(r"\n\s*\n", caption.strip()) if p.strip()]
    keep = []
    for p in paras:
        if p.startswith("📄") or p.startswith("※"):
            # 音声クレジットの行は Threads では外す（動画の説明はインスタ側にある）
            lines = [l for l in p.splitlines() if not l.startswith("音声:")]
            keep.append("\n".join(lines).strip())
    return keep


def fit(text, limit=LIMIT):
    return text if len(text) <= limit else text[:limit - 1] + "…"


def thread_posts(caption, slug="", ig_link=""):
    """スレッドの投稿のリスト。[0] がフック（動画を付ける）、残りは順に返信する"""
    own = os.path.join(REPO, "experiments3d", "threads", f"{slug}.txt") if slug else ""
    sp = find_script(slug)
    if own and os.path.exists(own):
        posts = [p.strip() for p in re.split(r"(?m)^---\s*$", open(own).read()) if p.strip()]
    elif sp:
        scenes = [s for s in sp.get("scenes", []) if s.get("say", "").strip()]
        hooks = [display_text(s) for s in scenes if str(s.get("id", "")).startswith("hook")]
        rest = [display_text(s) for s in scenes if not str(s.get("id", "")).startswith("hook")]
        if not hooks and rest:
            hooks, rest = rest[:1], rest[1:]
        posts = ["\n".join(hooks) + "\n\n🧵 どんな実験だったのか、スレッドで👇"]
        cur = ""
        for line in rest:
            if cur and len(cur) + 1 + len(line) > REPLY_SIZE:
                posts.append(cur)
                cur = ""
            cur = f"{cur}\n{line}" if cur else line
        if cur:
            posts.append(cur)
        notes = caption_notes(caption)
        if notes:
            posts.append("\n\n".join(notes))
    else:
        return [compose(caption)]
    posts = [fit(p) for p in posts]
    if AI_LABEL:
        posts[0] = fit(posts[0], LIMIT - len(AI_NOTE) - 2) + "\n\n" + AI_NOTE
    if ig_link:
        posts.append(f"🎬 動画はインスタでも見られます\n{ig_link}")
    return posts


def wait_ready(cid, what):
    for _ in range(60):  # 最大10分待つ
        st = call("GET", cid, fields="status,error_message")
        print("status:", st.get("status"))
        if st.get("status") == "FINISHED":
            return
        if st.get("status") in ("ERROR", "EXPIRED"):
            raise SystemExit(f"{what}の処理に失敗: {st}")
        time.sleep(10 if what == "動画" else 3)
    raise SystemExit(f"{what}の処理が10分で終わりませんでした")


def publish(video_url, caption_file, slug=""):
    need()
    posts = thread_posts(open(caption_file).read(), slug, os.environ.get("IG_LINK", "").strip())
    c = call("POST", f"{USER}/threads", media_type="VIDEO", video_url=video_url, text=posts[0])
    print("container:", c["id"])
    wait_ready(c["id"], "動画")
    p = call("POST", f"{USER}/threads_publish", creation_id=c["id"])
    link = call("GET", p["id"], fields="permalink").get("permalink", "")
    print("published:", p["id"], link)
    # 続きを返信でつなげる。途中で失敗しても最初の投稿は出ているので、警告だけにする
    parent = p["id"]
    for i, text in enumerate(posts[1:], 2):
        try:
            r = call("POST", f"{USER}/threads", media_type="TEXT", text=text, reply_to_id=parent)
            wait_ready(r["id"], "返信")
            parent = call("POST", f"{USER}/threads_publish", creation_id=r["id"])["id"]
            print(f"reply {i}/{len(posts)}:", parent)
        except SystemExit as e:
            print(f"WARNING: {i}つ目の返信に失敗しました（最初の投稿は出ています）: {e}")
            break
    return link


def preview(caption_file, slug=""):
    posts = thread_posts(open(caption_file).read(), slug, os.environ.get("IG_LINK", "").strip())
    for i, t in enumerate(posts, 1):
        print(f"--- {i}/{len(posts)}（{len(t)}文字）{'＋動画' if i == 1 else '返信'} ---")
        print(t)


if __name__ == "__main__":
    if sys.argv[1:2] == ["check"]:
        check()
    elif sys.argv[1:2] == ["refresh"] and len(sys.argv) == 3:
        refresh(sys.argv[2])
    elif sys.argv[1:2] == ["publish"] and len(sys.argv) in (4, 5):
        publish(*sys.argv[2:])
    elif sys.argv[1:2] == ["preview"] and len(sys.argv) in (3, 4):
        preview(*sys.argv[2:])
    else:
        print(__doc__)
        sys.exit(2)
