"""Threads に、その日のうちに別の切り口のフックを出すための小さなヘルパー（標準ライブラリと gh CLI だけ）。

1日に2種類の文章だけの投稿を出す（日本時間）:
  ・今の動画の別の切り口: 夜 22:00〜 / 朝 7:30〜 / 昼 12:00〜
    題材は「いちばん最近に投稿した動画」。投稿案 experiments3d/threads/<slug>.json の posts[1:] を順に使う
  ・これまでの動画につなげる投稿: 朝 6:30〜 / 10:00〜 / 15:00〜 / 17:30〜
    題材は、それより前に投稿した動画のうち "archive": true の投稿案があるもの。
    いちばん長く出していない動画から、まだ出していない切り口を1つずつ（posts[0] から）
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

SLOTS = [("a1", dt.time(6, 30), dt.time(7, 15)),
         ("morning", dt.time(7, 30), dt.time(9, 45)),
         ("a2", dt.time(10, 0), dt.time(11, 30)),
         ("noon", dt.time(12, 0), dt.time(14, 45)),
         ("a3", dt.time(15, 0), dt.time(16, 30)),
         ("a4", dt.time(17, 30), dt.time(18, 45)),
         ("night", dt.time(22, 0), dt.time(23, 59, 59))]
LABEL = {"morning": "朝", "noon": "昼", "night": "夜",
         "a1": "早朝（これまでの動画）", "a2": "午前（これまでの動画）", "a3": "午後（これまでの動画）", "a4": "夕方（これまでの動画）"}
MARK = re.compile(r"<!-- threads-extra: (\d{4}-\d{2}-\d{2}) (\w+) idx=(\d+) -->")
REPO_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def current_slot(force=False):
    t = rq.now().time()
    for name, a, b in SLOTS:
        if a <= t <= b:
            return name
    if not force:
        return ""
    # 時間帯の外: 直前の枠（夜中〜朝6:30は早朝の枠として扱う）
    prev = [name for name, a, _ in SLOTS if a <= t]
    return prev[-1] if prev else SLOTS[0][0]


def posted_issues():
    issues = [i for i in rq.api(f"repos/{rq.REPO}/issues?state=closed&labels=posted&per_page=100")
              if "pull_request" not in i and i.get("closed_at")]
    return sorted(issues, key=lambda i: i["closed_at"])


def latest_posted():
    issues = posted_issues()
    return issues[-1] if issues else None


def slug_of(issue):
    m = re.search(r"<!-- reel: slug=([a-z0-9_-]+) ", issue.get("body") or "")
    return m.group(1) if m else ""


def ig_of(bodies):
    ig = ""
    for b in bodies:
        found = re.findall(r"https://www\.instagram\.com/reel/[A-Za-z0-9_-]+/?", b)
        if found:
            ig = found[-1]
    return ig


def pick_archive(slot):
    """これまでの動画: いちばん長く出していない動画の、まだ出していない切り口"""
    today = rq.now().date().isoformat()
    issues = posted_issues()
    cands = []
    for issue in issues[:-1]:  # いちばん新しい動画は「今の動画」の枠で出す
        slug = slug_of(issue)
        f = os.path.join(REPO_DIR, "experiments3d", "threads", f"{slug}.json")
        if not slug or not os.path.exists(f):
            continue
        plan = json.load(open(f))
        if not plan.get("archive"):
            continue
        bodies = [c.get("body") or "" for c in rq.comments(issue["number"])]
        marks = [m.groups() for b in bodies for m in MARK.finditer(b)]
        if any(d == today and s == slot for d, s, _ in marks):
            print(f"今日の{LABEL[slot]}の枠はもう出しました", file=sys.stderr)
            return
        used = {int(i) for _, s, i in marks if s.startswith("a")}
        left = [i for i in range(len(plan["posts"])) if i not in used]
        if left:
            last = max((d for d, s, _ in marks if s.startswith("a")), default="")
            cands.append((last, issue["closed_at"], issue["number"], slug, left[0], ig_of(bodies)))
    if not cands:
        print("これまでの動画の投稿案は、使い切ったか、まだありません", file=sys.stderr)
        return
    _, _, num, slug, idx, ig = min(cands)
    print(f"issue={num}\nslug={slug}\nidx={idx}\nig={ig}\nslot={slot}")


def pick(force=False):
    slot = current_slot(force)
    if not slot:
        print("枠の時間外です", file=sys.stderr)
        return
    if slot.startswith("a"):
        return pick_archive(slot)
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
    used = {int(i) for _, s, i in marks if not s.startswith("a")}
    left = [i for i in range(1, n) if i not in used]
    if not left:
        print(f"{slug} の切り口は使い切りました", file=sys.stderr)
        return
    ig = ig_of(bodies)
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
