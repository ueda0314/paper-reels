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
import base64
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
# 返信でつなげる（既定）。THREADS_REPLIES=0 にすると、返信なしの1投稿だけで出す
SINGLE = os.environ.get("THREADS_REPLIES", "").strip() in ("0", "false", "no")
# 返信は、最初の投稿から少し時間をあけて付ける（すぐ付けるとプロフィールで2つ目まで並んで見えるため。試している設定）
# 0 にすると、すぐ続けて付ける
REPLY_DELAY = int(os.environ.get("THREADS_REPLY_DELAY", "60") or 0)  # 分
HOOK_MAX = 30  # 最初の投稿（フック）の文字数の目安。プロフィールやフィードでぱっと読める長さ
DEFAULT_TAG = "心理学"  # 話題タグ（投稿案の "tag" で変えられる）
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
    key = re.sub(r"_v\d+$", "", key)  # 差し替え版（例: exp_ayumu2007_v2）も元の台本に合わせる
    if not key:
        return None
    names = {key, re.sub(r"\d+$", "", key)}  # hans1907 と hans のどちらの書き方にも合わせる
    roots = [os.path.join(REPO, "experiments3d", "eps"), os.path.join(REPO, "blender3d")]
    for eps, d in [(r, d) for r in roots if os.path.isdir(r) for d in sorted(os.listdir(r))]:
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


def load_plan(slug):
    """experiments3d/threads/<slug>.json（オーナーが確認したフックの投稿案）。無ければ None"""
    f = os.path.join(REPO, "experiments3d", "threads", f"{slug}.json") if slug else ""
    if f and os.path.exists(f):
        plan = json.load(open(f))
        if plan.get("posts"):
            return plan
    return None


def auto_posts(caption, slug):
    """フックの投稿案が無い動画: 台本のナレーションからスレッドを作る（台本も無ければキャプションを縮めた1投稿）"""
    sp = find_script(slug)
    if not sp:
        return [shorten(caption, LIMIT - len(AI_NOTE) - 2)]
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
    return posts


def thread_posts(caption, slug="", ig_link="", which=0, video=None):
    """スレッドの投稿のリスト。[0] が最初の投稿、残りは順に返信する。
    which=0 は夜の動画つきの投稿、1 以降はその日のうちに出す文章だけの投稿（別の切り口のフック）"""
    if video is None:
        video = which == 0
    plan = load_plan(slug)
    if plan:
        p = plan["posts"][which]
        # "hook"（30字以下の1文）があれば、それだけを最初の投稿にして、"text" からは返信で続ける
        head = [p["hook"].strip(), p["text"].strip()] if p.get("hook", "").strip() else [p["text"].strip()]
        posts = head + [r.strip() for r in p.get("replies", []) if r.strip()]
        if video:  # 動画つきの投稿には、キャプションの出典も返信で付ける
            srcs = [n for n in caption_notes(caption) if n.startswith("📄")]
            if srcs:
                posts.append("\n\n".join(srcs))
    elif video:
        posts = auto_posts(caption, slug)
    else:
        raise SystemExit(f"{slug} にはフックの投稿案（experiments3d/threads/{slug}.json）がありません")
    posts = [fit(p) for p in posts]
    if SINGLE:
        # 1投稿だけで完結させる（自分への返信でつなげると、プロフィールで2つ並んで見づらいため）
        first = posts[0]
        if video:
            srcs = [l for n in caption_notes(caption) for l in n.splitlines() if re.match(r"https?://", l.strip())]
            if srcs:
                first += "\n\n📄 論文: " + srcs[0].strip()
            if AI_LABEL:
                first += "\n\n" + AI_NOTE
        return [fit(first)]
    if video:
        if AI_LABEL:
            posts[0] = fit(posts[0], LIMIT - len(AI_NOTE) - 2) + "\n\n" + AI_NOTE
        if ig_link:
            posts.append(f"🎬 インスタでも公開しています\n{ig_link}")
    elif ig_link:
        note = "（動画はAIツールで作成しています）" if AI_LABEL else ""
        posts.append(f"🎬 この実験は、3Dアニメの動画で紹介しています{note}\n{ig_link}")
    return posts


def topic_tag(slug):
    plan = load_plan(slug)
    return (plan or {}).get("tag", "") or DEFAULT_TAG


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


def create(**params):
    """投稿の入れ物を作る。話題タグが受け付けられないときは、タグなしでやり直す"""
    try:
        return call("POST", f"{USER}/threads", **params)
    except SystemExit as e:
        if params.get("topic_tag") and "topic_tag" in str(e):
            print("WARNING-TAG: 話題タグを付けられなかったので、タグなしで投稿します")
            params.pop("topic_tag")
            return create(**params)
        if params.get("link_attachment") and "link" in str(e).lower():
            print("WARNING-LINK: リンクのプレビューを付けられなかったので、本文の最後にリンクを書きます")
            params["text"] = params.get("text", "") + "\n" + params.pop("link_attachment")
            return create(**params)
        raise


def post_chain(posts, video_url="", tag="", link=""):
    """posts[0] を投稿し、残りを順に返信でつなげる。最初の投稿のリンクを返す。
    link は文章だけの投稿に付けるリンクのプレビュー（インスタの動画）"""
    need()
    first = dict(media_type="VIDEO", video_url=video_url) if video_url else dict(media_type="TEXT")
    if link and not video_url:
        first["link_attachment"] = link
    if tag:
        first["topic_tag"] = tag
    c = create(text=posts[0], **first)
    print("container:", c["id"])
    wait_ready(c["id"], "動画" if video_url else "投稿")
    try:
        p = call("POST", f"{USER}/threads_publish", creation_id=c["id"])
    except SystemExit as e:
        # リンクのプレビューは、入れ物を作るときは通っても公開のときに断られることがある
        # （"invalid link attachment"）。そのときはプレビューなしで本文の最後にリンクを書いて出し直す
        if not (first.get("link_attachment") and "link" in str(e).lower()):
            raise
        print("WARNING-LINK: 公開のときにリンクのプレビューを断られたので、本文の最後にリンクを書いて出し直します")
        text = posts[0] + "\n" + first.pop("link_attachment")
        c = create(text=text, **first)
        print("container:", c["id"])
        wait_ready(c["id"], "投稿")
        p = call("POST", f"{USER}/threads_publish", creation_id=c["id"])
    link = call("GET", p["id"], fields="permalink").get("permalink", "")
    print("published:", p["id"], link)
    if len(posts) > 1:
        if REPLY_DELAY > 0 and later(p["id"], posts[1:]):
            print(f"返信 {len(posts) - 1} 件は {REPLY_DELAY} 分後に付けます（threads-replies）")
        else:
            reply_chain(p["id"], posts[1:])
    return link


def reply_chain(parent, texts):
    """parent に texts を順に返信でつなげる。途中で失敗しても最初の投稿は出ているので、警告だけにする"""
    need()
    for i, text in enumerate(texts, 2):
        try:
            r = call("POST", f"{USER}/threads", media_type="TEXT", text=text, reply_to_id=parent)
            wait_ready(r["id"], "返信")
            parent = call("POST", f"{USER}/threads_publish", creation_id=r["id"])["id"]
            print(f"reply {i}/{len(texts) + 1}:", parent)
        except SystemExit as e:
            print(f"WARNING: {i}つ目の返信に失敗しました（最初の投稿は出ています）: {e}")
            break


def later(root, texts):
    """返信を threads-replies ワークフローにまかせる（REPLY_DELAY 分待ってから付ける）。頼めなかったら False"""
    repo, gh = os.environ.get("GITHUB_REPOSITORY", ""), os.environ.get("GH_TOKEN", "") or os.environ.get("GITHUB_TOKEN", "")
    if not (repo and gh):
        return False
    body = json.dumps({"ref": os.environ.get("THREADS_REPLIES_REF", "main"), "inputs": {
        "root": root, "delay": str(REPLY_DELAY),
        "replies": base64.b64encode(json.dumps(texts, ensure_ascii=False).encode()).decode()}}).encode()
    req = urllib.request.Request(f"https://api.github.com/repos/{repo}/actions/workflows/threads-replies.yml/dispatches",
                                 data=body, method="POST", headers={
                                     "Authorization": f"Bearer {gh}", "Accept": "application/vnd.github+json"})
    try:
        urllib.request.urlopen(req, timeout=30).read()
        return True
    except (urllib.error.URLError, OSError) as e:
        print(f"WARNING: 返信をあとで付ける予約ができなかったので、すぐ付けます: {e}")
        return False


def publish(video_url, caption_file, slug=""):
    posts = thread_posts(open(caption_file).read(), slug, os.environ.get("IG_LINK", "").strip())
    return post_chain(posts, video_url, topic_tag(slug))


def publish_extra(slug, which):
    """その日のうちに出す、文章だけの投稿（別の切り口のフック）"""
    ig = os.environ.get("IG_LINK", "").strip()
    posts = thread_posts("", slug, ig, int(which), video=False)
    return post_chain(posts, "", topic_tag(slug), ig if SINGLE else "")


def preview(caption_file, slug=""):
    caption = open(caption_file).read() if caption_file != "-" else ""
    plan = load_plan(slug)
    ig = os.environ.get("IG_LINK", "").strip() or "（インスタのリンク）"
    archive = bool(plan and plan.get("archive"))
    for w in range(len(plan["posts"]) if plan else 1):
        video = w == 0 and not archive
        posts = thread_posts(caption, slug, ig, w, video)
        print(f"===== {'夜（動画つき）' if video else f'切り口{w}（文章だけ）'}  話題タグ: {topic_tag(slug)} =====")
        for i, t in enumerate(posts, 1):
            body = len(t.replace(chr(10), ""))
            print(f"--- {i}/{len(posts)}（{body}文字）{'最初の投稿' if i == 1 else '返信'} ---")
            print(t)


if __name__ == "__main__":
    if sys.argv[1:2] == ["check"]:
        check()
    elif sys.argv[1:2] == ["refresh"] and len(sys.argv) == 3:
        refresh(sys.argv[2])
    elif sys.argv[1:2] == ["publish"] and len(sys.argv) in (4, 5):
        publish(*sys.argv[2:])
    elif sys.argv[1:2] == ["extra"] and len(sys.argv) == 4:
        publish_extra(sys.argv[2], sys.argv[3])
    elif sys.argv[1:2] == ["replies"] and len(sys.argv) == 4:  # threads-replies から: replies 最初の投稿のID BASE64のJSON
        reply_chain(sys.argv[2], json.loads(base64.b64decode(sys.argv[3]).decode()))
    elif sys.argv[1:2] == ["preview"] and len(sys.argv) in (3, 4):
        preview(*sys.argv[2:])
    else:
        print(__doc__)
        sys.exit(2)
