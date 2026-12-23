"""Notion の「動画管理」表と GitHub の【確認】Issue をつなぐ（標準ライブラリと gh CLI だけ。AI は使わない）。

  python3 -I pipeline/notion_sync.py status   # Notion の操作を実行し、状況（確認待ち・投稿待ち・投稿済みなど）を書き込む
  python3 -I pipeline/notion_sync.py all      # status に加えて、Instagram / YouTube / Threads の成績も書き込む

Notion → GitHub（オーナーが Notion で選んだものだけ）:
  - 「操作」= 投稿待ちに入れる … 確認待ちの Issue を投稿待ちキューに入れる（/approve と同じ）
  - 「操作」= 見送る、または「ステータス」を見送りにする … Issue を見送りにして閉じる（/reject と同じ）
  投稿済みの動画は動かさない（同じ動画の出し直しは届きにくくなるため。必要なら Issue で /queue）。
GitHub → Notion: ステータス・投稿日・リンク・成績。炎上リスクやメモの欄には触らない。
行は「管理名」（= Issue の slug）で結びつける。表に無い動画は新しい行を作る。

リポジトリは公開なので、Issue のコメントは bot とオーナーが書いたものだけを読む。
環境変数: NOTION_TOKEN（必須。無ければ何もしない）, GH_TOKEN, GITHUB_REPOSITORY,
          成績用に IG_* / YT_* / THREADS_*（無い SNS は飛ばす）
"""
import datetime as dt
import json
import os
import re
import statistics
import subprocess
import sys
import time
import urllib.error
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import reel_queue as rq  # noqa: E402

TOKEN = os.environ.get("NOTION_TOKEN", "").strip()
SOURCE = os.environ.get("NOTION_DATA_SOURCE", "").strip() or "43e64539-b68b-816a-83aa-000bf05efceb"
META = re.compile(r"<!-- reel: slug=([a-z0-9_-]+) tag=([A-Za-z0-9._-]+) -->")
LINKS = {
    "Instagram": re.compile(r"https://www\.instagram\.com/reel/[\w-]+/?"),
    "YouTube": re.compile(r"https://youtube\.com/shorts/[\w-]+"),
    "Threads": re.compile(r"https://www\.threads\.com/@[\w.]+/post/[\w-]+"),
}
GENRES = (("exp_", "実験"), ("rakugo_", "落語"), ("quiz_", "クイズ"), ("cm_", "販促"), ("story_", "ストーリー"))
REVIEW_DAYS = 7   # 投稿からこの日数がたってから比べる
REVIEW_MIN = 5    # 同じジャンルの動画がこの本数たまるまでは判定しない


# ---- Notion ----
def notion(method, path, body=None):
    req = urllib.request.Request(
        f"https://api.notion.com/v1/{path}", method=method,
        data=None if body is None else json.dumps(body).encode(),
        headers={"Authorization": f"Bearer {TOKEN}", "Notion-Version": "2025-09-03",
                 "Content-Type": "application/json"})
    for i in range(4):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.loads(r.read())
        except urllib.error.HTTPError as e:
            if e.code in (429, 502, 503, 504) and i < 3:
                time.sleep(float(e.headers.get("Retry-After") or 2 ** i))
                continue
            raise SystemExit(f"Notion API error {e.code} on {method} {path}: "
                             f"{e.read().decode(errors='replace').replace(TOKEN, '***')[:400]}")


def plain(prop):
    """Notion のプロパティ → ふつうの値"""
    t = (prop or {}).get("type")
    v = (prop or {}).get(t)
    if t in ("title", "rich_text"):
        return "".join(x.get("plain_text", "") for x in v or [])
    if t == "select":
        return (v or {}).get("name", "")
    if t == "date":
        return (v or {}).get("start", "")
    return v  # number / url / checkbox


def rows():
    out, cursor = [], None
    while True:
        body = {"page_size": 100}
        if cursor:
            body["start_cursor"] = cursor
        r = notion("POST", f"data_sources/{SOURCE}/query", body)
        out += [{"id": p["id"], **{k: plain(v) for k, v in p["properties"].items()}} for p in r["results"]]
        if not r.get("has_more"):
            return out
        cursor = r["next_cursor"]


TYPES = {"タイトル": "title", "管理名": "text", "操作の結果": "text",
         "ステータス": "select", "ジャンル": "select", "操作": "select",
         "投稿日": "date", "成績の更新日": "date", "見直し候補": "checkbox",
         "Instagram": "url", "YouTube": "url", "Threads": "url", "動画": "url", "確認Issue": "url"}


def encode(name, value):
    t = TYPES.get(name, "number")
    if t in ("title", "text"):
        return {"title" if t == "title" else "rich_text": [{"text": {"content": str(value)[:1900]}}] if value else []}
    if t == "select":
        return {"select": {"name": value} if value else None}
    if t == "date":
        return {"date": {"start": value} if value else None}
    return {t: value}


def save(row, new):
    """変わった項目だけを書く。row が None なら新しい行を作る"""
    if row is None:
        props = {k: encode(k, v) for k, v in new.items() if v not in (None, "")}
        notion("POST", "pages", {"parent": {"type": "data_source_id", "data_source_id": SOURCE}, "properties": props})
        print("追加:", new.get("管理名"))
        return
    diff = {k: v for k, v in new.items() if (row.get(k) or "") != (v or "") or (v == 0 and row.get(k) is None)}
    if not diff:
        return
    notion("PATCH", f"pages/{row['id']}", {"properties": {k: encode(k, v) for k, v in diff.items()}})
    row.update(diff)
    print("更新:", row.get("管理名"), "/", "、".join(diff))


# ---- GitHub ----
def gh(*args):
    subprocess.run(["gh", *args], check=True, stdout=subprocess.DEVNULL)


def trusted(c):
    return c.get("author_association") == "OWNER" or (c.get("user") or {}).get("login") == "github-actions[bot]"


def reels():
    """slug → いちばん新しい【確認】Issue の情報"""
    out = {}
    for label in ("review", "queued", "posted", "rejected"):
        page = 1
        while True:
            batch = rq.api(f"repos/{rq.REPO}/issues?state=all&labels={label}&per_page=100&page={page}")
            for i in batch:
                m = META.search(i.get("body") or "")
                if "pull_request" in i or not m or not trusted(i):
                    continue
                if m[1] in out and out[m[1]]["number"] >= i["number"]:
                    continue
                out[m[1]] = {"slug": m[1], "tag": m[2], "number": i["number"], "url": i["html_url"],
                             "labels": {x["name"] for x in i["labels"]}, "body": i["body"]}
            if len(batch) < 100:
                break
            page += 1
    return out


def state(labels):
    for label, name in (("queued", "投稿待ち"), ("posted", "投稿済み"), ("rejected", "見送り"), ("review", "確認待ち")):
        if label in labels:
            return name
    return ""


def read_posts(reel):
    """完了コメントから、投稿日と各 SNS のリンク（同じ SNS で複数あれば最後のもの）を読む"""
    links, date, threads = {}, "", []
    for c in rq.comments(reel["number"]):
        body = c.get("body") or ""
        if not trusted(c):
            continue
        for name, pat in LINKS.items():
            found = pat.findall(body)
            if found:
                links[name] = found[-1]
                if name == "Threads":
                    threads += found
                if name == "Instagram":
                    date = dt.datetime.fromisoformat(c["created_at"].replace("Z", "+00:00")).astimezone(rq.JST).date().isoformat()
    return links, date, list(dict.fromkeys(threads))


def enqueue(n):
    gh("label", "create", "queued", "--color", "5319E7", "--description", "予約投稿の待ち行列", "--force")
    gh("issue", "edit", str(n), "--remove-label", "review", "--add-label", "queued")
    gh("issue", "comment", str(n), "--body",
       "📅 Notion での操作により、投稿待ちキューに入れました。毎日 19:30〜21:00 に1本ずつ投稿します。 <!-- queued -->")


def reject(n):
    gh("label", "create", "rejected", "--color", "CCCCCC", "--force")
    gh("issue", "edit", str(n), "--remove-label", "review", "--remove-label", "queued", "--add-label", "rejected")
    gh("issue", "close", str(n), "--comment", "Notion での操作により、見送りました（投稿していません）。")


def operate(row, reel):
    """オーナーが Notion で選んだ操作を実行し、結果の文を返す（操作が無ければ空）"""
    op, now = row.get("操作"), state(reel["labels"]) if reel else ""
    if not op and row.get("ステータス") == "見送り" and now in ("確認待ち", "投稿待ち"):
        op = "見送る"
    if not op:
        return ""
    if not reel:
        if op == "見送る":
            return "見送りにしました"  # まだ Issue が無いネタは、表のステータスを変えるだけ
        return "確認用の動画がまだないので、投稿待ちに入れていません"
    if op == "投稿待ちに入れる":
        if now == "投稿待ち":
            return "もう投稿待ちに入っています"
        if now != "確認待ち":
            return f"{now}の動画なので、投稿待ちに入れていません"
        enqueue(reel["number"])
        reel["labels"] = reel["labels"] - {"review"} | {"queued"}
        return "投稿待ちに入れました"
    if op == "見送る":
        if now not in ("確認待ち", "投稿待ち"):
            return f"{now}の動画なので、変えていません"
        reject(reel["number"])
        reel["labels"] = reel["labels"] - {"review", "queued"} | {"rejected"}
        return "見送りにしました"
    return f"知らない操作です: {op}"


def title_of(reel):
    m = re.search(r"```\n(.+)", reel["body"])
    return (re.split(r"[。！？]", m[1])[0][:40] if m else "") or reel["slug"]


def sync_status(table):
    found = reels()
    by_slug = {r["管理名"]: r for r in table if r.get("管理名")}
    stamp = rq.now().strftime("%m/%d %H:%M")
    for row in table:
        reel = found.get(row.get("管理名") or "")
        msg = operate(row, reel)
        if msg:
            new = {"操作": "", "操作の結果": f"{msg}（{stamp}）"}
            if reel:
                new["ステータス"] = state(reel["labels"])
            elif row.get("操作") == "見送る":
                new["ステータス"] = "見送り"
            save(row, new)
    posts = {}
    for slug, reel in found.items():
        row, now = by_slug.get(slug), state(reel["labels"])
        if row is None and now == "見送り":
            continue  # 前に見送った古い Issue は表に足さない
        new = {"管理名": slug, "Issue番号": reel["number"], "確認Issue": reel["url"], "ステータス": now,
               "動画": f"https://github.com/{rq.REPO}/releases/download/{reel['tag']}/{slug}.mp4"}
        if row and row.get("ステータス") == "保留" and now == "確認待ち":
            new.pop("ステータス")  # オーナーが保留にしたものは、確認待ちのあいだ保留のままにする
        if "posted" in reel["labels"]:
            links, date, threads = read_posts(reel)
            new.update(links)
            if date:
                new["投稿日"] = date
            posts[slug] = {"links": links, "threads": threads}
        if row is None:
            new["タイトル"] = title_of(reel)
            new["ジャンル"] = next((g for p, g in GENRES if slug.startswith(p)), "その他")
        save(row, new)
    return posts


# ---- 成績 ----
def soft(what, fn):
    """1つの SNS の失敗で全体を止めない"""
    try:
        return fn()
    except (SystemExit, Exception) as e:  # noqa: BLE001  既存の小さなクライアントは SystemExit を投げる
        print(f"{what}: 取れませんでした（{str(e)[:300]}）")
        return None


def key(url):
    return (url or "").rstrip("/").rsplit("/", 1)[-1]


def instagram(posts):
    import ig
    if not (ig.TOKEN and ig.USER):
        return {}
    media, after = {}, None
    while True:
        p = {"fields": "id,permalink,like_count,comments_count", "limit": 100}
        if after:
            p["after"] = after
        r = ig.call("GET", f"{ig.USER}/media", **p)
        media.update({key(m.get("permalink")): m for m in r.get("data", [])})
        after = r.get("paging", {}).get("cursors", {}).get("after") if r.get("paging", {}).get("next") else None
        if not after:
            break
    names = {"views": "再生 Instagram", "saved": "保存", "shares": "シェア",
             "ig_reels_avg_watch_time": "平均視聴秒", "reels_skip_rate": "3秒で離れた割合"}
    out, allowed = {}, True
    for slug, post in posts.items():
        m = media.get(key(post["links"].get("Instagram")))
        if not m:
            continue
        s = out[slug] = {"いいね": m.get("like_count"), "コメント": m.get("comments_count")}
        for metrics in (("views", "saved", "shares"), ("ig_reels_avg_watch_time",), ("reels_skip_rate",)):
            if not allowed:
                break
            try:
                r = ig.call("GET", f"{m['id']}/insights", metric=",".join(metrics))
            except SystemExit as e:
                if re.search(r'"code":\s*(10|200)\b', str(e)):
                    allowed = False
                    print("Instagram: 再生などを見る権限がありません（instagram_manage_insights を付けてトークンを作り直す）")
                continue
            for d in r.get("data", []):
                v = (d.get("values") or [{}])[0].get("value", (d.get("total_value") or {}).get("value"))
                if v is None:
                    continue
                if d["name"] == "ig_reels_avg_watch_time":
                    v = round(v / 1000, 1)  # API はミリ秒で返す → 秒
                elif d["name"] == "reels_skip_rate":
                    v = round(v * 100 if 0 < v <= 1 else v, 1)  # 割合（0〜1）で返っても % にそろえる
                s[names[d["name"]]] = v
    return out


def youtube(posts):
    import yt
    if not yt.REFRESH:
        return {}
    ids = {key(p["links"]["YouTube"]): slug for slug, p in posts.items() if p["links"].get("YouTube")}
    out, todo = {}, list(ids)
    for i in range(0, len(todo), 50):
        for v in yt.api("GET", "videos", part="statistics", id=",".join(todo[i:i + 50])).get("items", []):
            if "viewCount" in v.get("statistics", {}):
                out[ids[v["id"]]] = {"再生 YouTube": int(v["statistics"]["viewCount"])}
    return out


def threads_views(posts):
    import threads as th
    if not th.TOKEN:
        return {}
    want = {key(u): slug for slug, p in posts.items() for u in p["threads"]}
    out, after = {}, None
    for _ in range(10):
        p = {"fields": "id,permalink", "limit": 100}
        if after:
            p["after"] = after
        r = th.call("GET", f"{th.USER}/threads", **p)
        for t in r.get("data", []):
            slug = want.get(key(t.get("permalink")))
            if not slug:
                continue
            for d in th.call("GET", f"{t['id']}/insights", metric="views").get("data", []):
                n = (d.get("values") or [{}])[0].get("value", 0) or 0
                out.setdefault(slug, {"表示 Threads": 0})["表示 Threads"] += n  # 同じ動画の投稿を合計
        after = r.get("paging", {}).get("cursors", {}).get("after")
        if not after or not r.get("data"):
            break
    return out


def weak(table, today):
    """見直し候補の管理名。再生数が同じジャンルの中央値の半分以下（7日たった動画だけで比べる）"""
    groups = {}
    for r in table:
        if r.get("ステータス") == "投稿済み" and r.get("投稿日") and r.get("再生 Instagram") is not None:
            if (today - dt.date.fromisoformat(r["投稿日"][:10])).days >= REVIEW_DAYS:
                groups.setdefault(r.get("ジャンル"), []).append(r)
    out = set()
    for g in groups.values():
        if len(g) >= REVIEW_MIN:
            mid = statistics.median(r["再生 Instagram"] for r in g)
            out |= {r["管理名"] for r in g if r["再生 Instagram"] <= mid / 2}
    return out


def sync_stats(posts):
    stats = {}
    for name, fn in (("Instagram", instagram), ("YouTube", youtube), ("Threads", threads_views)):
        for slug, s in (soft(name, lambda: fn(posts)) or {}).items():
            stats.setdefault(slug, {}).update({k: v for k, v in s.items() if v is not None})
    table = rows()
    today = rq.now().date()
    for r in table:
        r.update({"_new": stats.get(r.get("管理名") or "", {})})
    low = weak([{**r, **r["_new"]} for r in table], today)
    for r in table:
        new = r.pop("_new")
        if new:
            new["成績の更新日"] = today.isoformat()
        if r.get("ステータス") == "投稿済み" and r.get("管理名"):
            new["見直し候補"] = r["管理名"] in low
        if new:
            save(r, new)


def main(mode):
    if not TOKEN:
        print("NOTION_TOKEN が Secrets に無いので、Notion には何もしません")
        return
    posts = sync_status(rows())
    if mode == "all":
        sync_stats(posts)
    print("Notion: 完了")


if __name__ == "__main__":
    if len(sys.argv) != 2 or sys.argv[1] not in ("status", "all"):
        raise SystemExit(__doc__)
    main(sys.argv[1])
