"""Threads に、その日のうちに別の切り口のフックを出すための小さなヘルパー（標準ライブラリと gh CLI だけ）。

夜の動画投稿のあと、同じ実験について文章だけの投稿を 1日数本出す:
  夜 22:00〜24:00 / 朝 7:30〜10:00 / 昼 12:00〜15:00（日本時間）に 1本ずつ
題材は「いちばん最近に投稿した動画」。投稿案 experiments3d/threads/<slug>.json の posts[1:] を順に使い、
使い切ったら何もしない。出したら、その動画の【確認】Issue に <!-- threads-extra: 日付 枠 idx=N --> を残す。

  python3 -I pipeline/threads_extra.py pick [--force]   # 今出すものがあれば issue= slug= idx= ig= slot= を出す
  python3 -I pipeline/threads_extra.py mark <issue> <slot> <idx> <link>   # 出した印を Issue に残す
--force は時間帯の外でも、いちばん近い枠として扱う（手動実行用）。
"""
import datetime as dt
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import reel_queue as rq  # noqa: E402

SLOTS = [("morning", dt.time(7, 30), dt.time(10, 0)),
         ("noon", dt.time(12, 0), dt.time(15, 0)),
         ("night", dt.time(22, 0), dt.time(23, 59, 59))]
LABEL = {"morning": "朝", "noon": "昼", "night": "夜"}
MARK = re.compile(r"<!-- threads-extra: (\d{4}-\d{2}-\d{2}) (\w+) idx=(\d+) -->")
REPO_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def current_slot(force=False):
    t = rq.now().time()
    for name, a, b in SLOTS:
        if a <= t <= b:
            return name
    if not force:
        return ""
    # 時間帯の外: 直前の枠（夜中〜朝7:30は前日の夜ではなく朝として扱う）
    if t < dt.time(12, 0):
        return "morning"
    return "noon" if t < dt.time(22, 0) else "night"


def latest_posted():
    issues = [i for i in rq.api(f"repos/{rq.REPO}/issues?state=closed&labels=posted&per_page=30")
              if "pull_request" not in i and i.get("closed_at")]
    return max(issues, key=lambda i: i["closed_at"]) if issues else None


def pick(force=False):
    slot = current_slot(force)
    if not slot:
        print("枠の時間外です", file=sys.stderr)
        return
    issue = latest_posted()
    if not issue:
        print("投稿済みの動画がありません", file=sys.stderr)
        return
    m = re.search(r"<!-- reel: slug=([a-z0-9_-]+) ", issue.get("body") or "")
    if not m:
        print(f"#{issue['number']} から動画情報を読めません", file=sys.stderr)
        return
    slug = m.group(1)
    plan = os.path.join(REPO_DIR, "experiments3d", "threads", f"{slug}.json")
    if not os.path.exists(plan):
        print(f"{slug} にはフックの投稿案がありません（何もしません）", file=sys.stderr)
        return
    n = len(json.load(open(plan)).get("posts", []))
    bodies = [c.get("body") or "" for c in rq.comments(issue["number"])]
    today = rq.now().date().isoformat()
    marks = [m.groups() for b in bodies for m in MARK.finditer(b)]
    if any(d == today and s == slot for d, s, _ in marks):
        print(f"今日の{LABEL[slot]}の枠はもう出しました", file=sys.stderr)
        return
    used = {int(i) for _, _, i in marks}
    left = [i for i in range(1, n) if i not in used]
    if not left:
        print(f"{slug} の切り口は使い切りました", file=sys.stderr)
        return
    ig = ""
    for b in bodies:
        found = re.findall(r"https://www\.instagram\.com/reel/[A-Za-z0-9_-]+/?", b)
        if found:
            ig = found[-1]
    print(f"issue={issue['number']}\nslug={slug}\nidx={left[0]}\nig={ig}\nslot={slot}")


def mark(issue, slot, idx, link):
    today = rq.now().date().isoformat()
    body = (f"🧵 Threads に{LABEL.get(slot, slot)}の投稿（切り口{idx}）を出しました: {link}"
            f" <!-- threads-extra: {today} {slot} idx={idx} -->")
    subprocess.run(["gh", "issue", "comment", str(issue), "--repo", rq.REPO, "--body", body], check=True)


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["pick"]:
        pick("--force" in a)
    elif a[:1] == ["mark"] and len(a) == 5:
        mark(*a[1:])
    else:
        print(__doc__)
        sys.exit(2)
