"""シリーズ一括確認 Issue の本文を作る。 usage: python3 -I pipeline/batch_issue.py <series dir> <release tag>
out/<slug>.check.md（自動チェック結果）があれば表に載せる。"""
import glob, json, os, sys

d, tag = sys.argv[1], sys.argv[2]
name = os.path.basename(d.rstrip("/"))
repo = os.environ.get("GITHUB_REPOSITORY", "ueda0314/paper-reels")
base = f"https://github.com/{repo}/releases/download/{tag}"
files = sorted(glob.glob(os.path.join(d, "*.json")))
slugs, rows, details = [], [], []
for i, f in enumerate(files, 1):
    sp = json.load(open(f))
    slug = sp["slug"]
    slugs.append(slug)
    chk = f"out/{slug}.check.md"
    rep = open(chk).read().strip() if os.path.exists(chk) else "## 🤖 自動チェック: （結果なし）"
    status = rep.splitlines()[0].replace("## 🤖 自動チェック: ", "")
    title = "".join(sp["scenes"][0].get("lines", []))
    rows.append(f"| {i} | [{title}]({base}/{slug}.mp4) | {status} |")
    details.append(f"<details><summary>第{i}話 {slug} — {status}</summary>\n\n" + rep.replace("## ", "#### ") + "\n</details>")

print(f"""<!-- series: name={name} tag={tag} slugs={",".join(slugs)} -->
## 🎬 全{len(slugs)}話（クリックで動画）

| 話 | 動画 | 自動チェック |
|---|---|---|
""" + "\n".join(rows) + """

## 🤖 自動チェックの詳細
""" + "\n".join(details) + """

---
**このIssueにコメントしてください**
- `/approve` … **今すぐ第1話を投稿し、そのあと毎日18:00（日本時間）に1話ずつ**自動投稿します
- `/reject` … 投稿せずに閉じます。投稿が始まった後なら、そこで止まります
- 直したい回があるときは、台本を直して main に入れると、一括確認が作り直されます（このIssueは /reject で閉じてください）
""")
