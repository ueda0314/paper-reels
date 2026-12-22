"""Threads で「伸びている言葉」を集める小さな道具。投稿文を書くときの材料にする（自動では投稿に入れない）。

  python3 -I pipeline/threads_trends.py report [--out trends.md]

1. 自分の投稿の成績: 最近の投稿を表示回数（views）順に並べ、よく伸びた投稿に多い言葉を出す
   （権限 threads_manage_insights が要る）
2. 話題の投稿の言葉: キーワード検索（人気順）で、心理学・実験・脳などの投稿を集め、よく出てくる言葉を出す
   （権限 threads_keyword_search が要る。承認前は自分の投稿しか検索できない）
どちらも権限が無ければ、その部分は「使えません」と書いて飛ばす。言葉の区切りは BudouX。
環境変数: THREADS_ACCESS_TOKEN（任意で THREADS_USER_ID, TREND_KEYWORDS=カンマ区切り）
"""
import collections
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
# ワークフローでは BudouX を .deps/ に入れる（python3 -I は site-packages の一部や PYTHONPATH を読まないため）
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".deps"))
import threads as th  # noqa: E402

KEYWORDS = [k.strip() for k in os.environ.get(
    "TREND_KEYWORDS", "心理学,実験,脳,人間関係,雑学,習慣,お金,メンタル").split(",") if k.strip()]
PARTICLES = re.compile(r"(の|が|を|に|は|で|と|も|へ|や|から|まで|より|って|ね|よ|な|か|けど|たら|ても)$")
JUNK = re.compile(r"^[\W\d_ーぁ-ん]{0,2}$")


def words(texts):
    import budoux
    parser = budoux.load_default_japanese_parser()
    c = collections.Counter()
    for t in texts:
        # 毎回付ける定型文（AI 表記・論文のリンク）は数えない
        t = "\n".join(l for l in t.splitlines() if th.AI_NOTE not in l and not l.startswith("📄"))
        seen = set()
        for chunk in parser.parse(re.sub(r"https?://\S+|#\S+|\s+", " ", t)):
            w = re.sub(r"[\s、。！？!?「」『』（）()…・,.:：;；\"'“”]+", "", chunk)
            w = PARTICLES.sub("", w)
            if 2 <= len(w) <= 10 and not JUNK.match(w) and not re.search(r"[\U0001F300-\U0001FAFF]", w):
                seen.add(w)
        c.update(seen)  # 1投稿で何回出ても1回と数える
    return c


def own_posts(n=50):
    posts = th.call("GET", f"{th.USER}/threads", fields="id,text,timestamp,permalink", limit=n).get("data", [])
    rows = []
    for p in posts:
        if not p.get("text"):
            continue
        ins = th.call("GET", f"{p['id']}/insights", metric="views,likes,replies,reposts,quotes").get("data", [])
        m = {i["name"]: (i.get("values") or [{}])[0].get("value", i.get("total_value", {}).get("value", 0)) for i in ins}
        rows.append((m.get("views", 0) or 0, m, p))
    return sorted(rows, key=lambda r: -r[0])


def search(q):
    return th.call("GET", "keyword_search", q=q, search_type="TOP", fields="id,text,username,permalink,timestamp",
                   limit=50).get("data", [])


def report(out=None):
    th.need()
    md = ["# Threads の伸びている言葉", ""]
    me = th.call("GET", "me", fields="username").get("username", "")
    # 1. 自分の投稿
    md += ["## 自分の投稿の成績（表示回数順・上位10）", ""]
    try:
        rows = own_posts()
        for v, m, p in rows[:10]:
            first = (p["text"].strip().splitlines() or [""])[0][:40]
            md.append(f"- 👁 {v} ❤ {m.get('likes', 0)} 💬 {m.get('replies', 0)} 🔁 {m.get('reposts', 0)} ｜ [{first}]({p.get('permalink', '')})")
        top = [p["text"] for _, _, p in rows[:max(5, len(rows) // 3)]]
        rest = [p["text"] for _, _, p in rows[len(top):]]
        ct, cr = words(top), words(rest)
        good = [w for w, n in ct.most_common(60) if n >= 2 and ct[w] / max(1, len(top)) > cr[w] / max(1, len(rest))][:20]
        md += ["", "伸びた投稿に多い言葉: " + ("、".join(good) if good else "（まだ投稿が少なく、はっきりしません）"), ""]
    except SystemExit as e:
        md += [f"使えません（権限 threads_manage_insights が無い可能性）: {str(e)[:200]}", ""]
    # 2. 話題の投稿
    md += ["## 話題の投稿によく出る言葉（キーワード検索・人気順）", ""]
    texts, others = [], 0
    for q in KEYWORDS:
        try:
            for p in search(q):
                if p.get("text"):
                    texts.append(p["text"])
                    others += p.get("username") != me
        except SystemExit as e:
            md += [f"使えません（権限 threads_keyword_search が無い可能性）: {str(e)[:200]}", ""]
            break
    if texts and not others:
        md += ["検索できたのは自分の投稿だけでした（threads_keyword_search の承認前は、自分の投稿しか検索できません）", ""]
    elif texts:
        c = words(texts)
        md += [f"検索した言葉: {'、'.join(KEYWORDS)}（{len(texts)}投稿）", "",
               "よく出る言葉: " + "、".join(f"{w}（{n}）" for w, n in c.most_common(40) if w not in KEYWORDS), ""]
    text = "\n".join(md)
    if out:
        open(out, "w").write(text)
    print(text)


if __name__ == "__main__":
    if sys.argv[1:2] == ["report"]:
        report(sys.argv[3] if sys.argv[2:3] == ["--out"] else None)
    else:
        print(__doc__)
        sys.exit(2)
