"""投稿待ちキュー（予約投稿）の小さなヘルパー。標準ライブラリと gh CLI だけを使う。

キューの中身は GitHub の Issue で持つ:
  - キューに入っている動画 = ラベル `queued` が付いた開いている【確認】Issue
  - 並び順 = その Issue に付いた最後の `<!-- queued -->` コメントの時刻（古い順）
  - その日の予約枠を使ったか = `<!-- slot: YYYY-MM-DD -->` を含むコメントがあるか（日付は日本時間）

  python3 -I pipeline/reel_queue.py list            # キューを古い順に表示（番号 時刻 タイトル）
  python3 -I pipeline/reel_queue.py next            # 次に投稿する Issue 番号（なければ空）
  python3 -I pipeline/reel_queue.py posted-today    # 今日の枠を使っていれば yes、まだなら no
  python3 -I pipeline/reel_queue.py in-window       # いまが 16:50〜18:30（日本時間）なら yes
  python3 -I pipeline/reel_queue.py eta <issue>     # その Issue が投稿される予定日（日本時間）
  python3 -I pipeline/reel_queue.py pos <issue>     # その Issue がキューの何番目か
  python3 -I pipeline/reel_queue.py today           # 今日の日付（日本時間）

環境変数: GITHUB_REPOSITORY（owner/name）。GH_TOKEN は gh が読む。
"""
import datetime as dt
import json
import os
import subprocess
import sys
import time

JST = dt.timezone(dt.timedelta(hours=9))
WINDOW = (dt.time(16, 50), dt.time(18, 30))  # この時間帯に1日1本（17:00ごろ。起動の少し前から受け付ける）
REPO = os.environ.get("GITHUB_REPOSITORY", "ueda0314/paper-reels")
QUEUED = "<!-- queued -->"


def now():
    fake = os.environ.get("REEL_QUEUE_NOW")  # テスト用: ISO 8601
    return dt.datetime.fromisoformat(fake).astimezone(JST) if fake else dt.datetime.now(JST)


def api(path):
    out = subprocess.run(["gh", "api", path], check=True, capture_output=True, text=True).stdout
    return json.loads(out)


def comments(n):
    res, page = [], 1
    while True:
        batch = api(f"repos/{REPO}/issues/{n}/comments?per_page=100&page={page}")
        res += batch
        if len(batch) < 100:
            return res
        page += 1


def queue():
    issues = [i for i in api(f"repos/{REPO}/issues?state=open&labels=queued&per_page=100")
              if "pull_request" not in i]
    items = []
    for i in issues:
        stamps = [c["created_at"] for c in comments(i["number"]) if QUEUED in (c.get("body") or "")]
        items.append((stamps[-1] if stamps else i["created_at"], i["number"], i["title"]))
    return sorted(items)


def posted_today():
    today = now().date().isoformat()
    since = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(hours=30)).strftime("%Y-%m-%dT%H:%M:%SZ")
    for i in api(f"repos/{REPO}/issues?state=all&labels=posted&since={since}&per_page=100"):
        if any(f"<!-- slot: {today} -->" in (c.get("body") or "") for c in comments(i["number"])):
            return True
    return False


def in_window(t=None):
    t = (t or now()).time()
    return WINDOW[0] <= t < WINDOW[1]


def queue_with(n, tries=6, wait=5):
    """n を含むキューを返す。ラベルを付けた直後は一覧にまだ出てこないことがあるので、少し待って取り直す"""
    for i in range(tries):
        q = [num for _, num, _ in queue()]
        if n in q or i == tries - 1:
            return q
        time.sleep(wait)


def pos(n):
    q = queue_with(n)
    return str(q.index(n) + 1) if n in q else ""


def eta(n):
    q = queue_with(n)
    if n not in q:
        return ""
    t = now()
    start = t.date()
    if t.time() >= WINDOW[1] or posted_today():
        start += dt.timedelta(days=1)
    return (start + dt.timedelta(days=q.index(n))).isoformat()


def main(argv):
    cmd = argv[1] if len(argv) > 1 else "list"
    if cmd == "list":
        for ts, num, title in queue():
            print(num, ts, title)
    elif cmd == "next":
        q = queue()
        print(q[0][1] if q else "")
    elif cmd == "posted-today":
        print("yes" if posted_today() else "no")
    elif cmd == "in-window":
        print("yes" if in_window() else "no")
    elif cmd == "eta":
        print(eta(int(argv[2])))
    elif cmd == "pos":
        print(pos(int(argv[2])))
    elif cmd == "today":
        print(now().date().isoformat())
    else:
        raise SystemExit(__doc__)


if __name__ == "__main__":
    main(sys.argv)
