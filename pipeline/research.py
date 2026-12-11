"""伸びている投稿の調査レポート（Markdown）を作る

  python3 -I pipeline/research.py research/accounts.txt > report.md

- 他アカウント: Business Discovery API（いいね・コメント数。再生数は取得不可）
  「伸び率」= その投稿のいいね数 ÷ そのアカウントの直近投稿のいいね数の中央値
- 自分のアカウント: 直近投稿のいいね・コメント、取れればインサイト（再生・保存・シェア）
"""
import os, re, statistics, sys, datetime as dt

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ig

MEDIA = "caption,like_count,comments_count,media_type,media_product_type,permalink,timestamp"


def soft(fn, *a, **k):
    try:
        return fn(*a, **k), None
    except SystemExit as e:
        return None, str(e)


def first_line(cap, n=38):
    t = (cap or "").strip().splitlines()[0] if (cap or "").strip() else ""
    t = re.sub(r"\s+", " ", t)
    return (t[:n] + "…") if len(t) > n else t


def esc(s):
    return s.replace("|", "｜")


def discover(name, limit=40):
    f = f"business_discovery.username({name}){{username,followers_count,media_count,media.limit({limit}){{{MEDIA}}}}}"
    r = ig.call("GET", ig.USER, fields=f)
    return r["business_discovery"]


def main(path):
    names = [l.strip().lstrip("@") for l in open(path) if l.strip() and not l.startswith("#")]
    today = dt.datetime.now(dt.timezone(dt.timedelta(hours=9)))
    out = [f"# 伸びている投稿レポート（{today:%Y-%m-%d}）", ""]
    rows, errs = [], []
    for n in names:
        bd, err = soft(discover, n)
        if err:
            errs.append(f"- @{n}: 取得できませんでした（{err[:300]}）")
            continue
        media = bd.get("media", {}).get("data", [])
        likes = [m.get("like_count") for m in media if m.get("like_count") is not None]
        med = statistics.median(likes) if likes else 0
        for m in media:
            lk = m.get("like_count")
            rows.append(dict(acc=bd["username"], fol=bd.get("followers_count", 0), lk=lk, cm=m.get("comments_count", 0),
                             ratio=(lk / med) if (lk is not None and med) else 0,
                             reel=m.get("media_product_type") == "REELS", cap=first_line(m.get("caption")),
                             date=m.get("timestamp", "")[:10], url=m.get("permalink", "")))
    rows.sort(key=lambda r: r["ratio"], reverse=True)
    out += ["## 🔥 いつもより伸びた投稿 TOP15", "",
            "「伸び率」は、そのアカウントのふだん（直近投稿の中央値）の何倍いいねが付いたか。", "",
            "| 伸び率 | アカウント | 種類 | いいね | コメント | 日付 | 1行目 |", "|---:|---|---|---:|---:|---|---|"]
    for r in rows[:15]:
        out.append(f"| {r['ratio']:.1f}倍 | @{r['acc']} | {'リール' if r['reel'] else '投稿'} | {r['lk'] if r['lk'] is not None else '非公開'} | {r['cm']} | {r['date']} | [{esc(r['cap']) or '(本文なし)'}]({r['url']}) |")
    reels = [r for r in rows if r["reel"] and r["ratio"]]
    posts = [r for r in rows if not r["reel"] and r["ratio"]]
    if reels and posts:
        out += ["", f"- リールの伸び率の平均: **{statistics.mean(x['ratio'] for x in reels):.2f}倍** ／ 通常投稿: **{statistics.mean(x['ratio'] for x in posts):.2f}倍**"]
    if errs:
        out += ["", "### 取得できなかったアカウント", *errs]

    # 自分のアカウント
    out += ["", "## 📊 自分の投稿", ""]
    mine, err = soft(ig.call, "GET", f"{ig.USER}/media", fields=MEDIA + ",id", limit=20)
    if err:
        out.append("取得できませんでした。")
    else:
        out += ["| 日付 | 1行目 | いいね | コメント | 再生 | 保存 | シェア |", "|---|---|---:|---:|---:|---:|---:|"]
        no_ins = None
        for m in mine.get("data", []):
            ins = {}
            if not no_ins:
                r, e = soft(ig.call, "GET", f"{m['id']}/insights", metric="views,saved,shares")
                if e:
                    no_ins = e
                else:
                    ins = {d["name"]: d["values"][0]["value"] for d in r.get("data", [])}
            out.append(f"| {m.get('timestamp','')[:10]} | [{esc(first_line(m.get('caption'))) or '(本文なし)'}]({m.get('permalink','')}) | "
                       f"{m.get('like_count','-')} | {m.get('comments_count','-')} | {ins.get('views','-')} | {ins.get('saved','-')} | {ins.get('shares','-')} |")
        if no_ins:
            out += ["", f"※ 再生・保存・シェアが取れませんでした。{ig.INSIGHTS_HINT}", "",
                    f"<details><summary>APIの返事</summary>\n\n```\n{no_ins[:400]}\n```\n</details>"]
    print("\n".join(out))


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "research/accounts.txt")
