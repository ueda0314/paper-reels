"""確認用 Issue の本文を作る。 usage: python3 -I pipeline/review_issue.py <script.json> <release tag>"""
import json, os, sys

sp = json.load(open(sys.argv[1]))
tag = sys.argv[2]
repo = os.environ.get("GITHUB_REPOSITORY", "ueda0314/paper-reels")
slug = sp["slug"]
base = f"https://github.com/{repo}/releases/download/{tag}"
caption = open(f"out/{slug}.caption.txt").read().strip()
chk = f"out/{slug}.check.md"
check = open(chk).read().strip() + "\n" if os.path.exists(chk) else ""
vw = f"out/{slug}.viewer.md"
if os.path.exists(vw):
    v = open(vw).read().strip().split("\n", 1)
    check += f"\n<details><summary>{v[0].replace('## ', '')}</summary>\n\n{v[1] if len(v) > 1 else ''}\n</details>\n"
say = "\n".join(f"{i+1}. {s['say']}" for i, s in enumerate(sp["scenes"]))
print(f"""<!-- reel: slug={slug} tag={tag} -->
## 🎬 動画
**[▶ 動画を見る（{slug}.mp4）]({base}/{slug}.mp4)**

{check}
## ✅ チェックリスト
- [ ] 数字・対象者（人数、年齢など）が論文の要旨と合っている
- [ ] 「必ず」「治る」などの言い切りがない
- [ ] 出典と注意書きが最後に出ている
- [ ] 字幕・読み上げに誤りがない

## 📝 キャプション
```
{caption}
```

<details><summary>ナレーション全文</summary>

{say}
</details>

---
**このIssueにコメントしてください**
- `/approve` … Instagramにリールとして投稿します
- `/reject` … 投稿せずに閉じます
""")
