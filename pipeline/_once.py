import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import notion_sync as n
U = "https://github.com/ueda0314/paper-reels/actions/workflows/notion-sync.yml"
d = [{"text": {"content": "🔄 今すぐ更新する", "link": {"url": U}}, "annotations": {"bold": True, "color": "blue_background"}},
     {"text": {"content": "  開いたページで「Run workflow」を2回押すと、2分ほどで反映\n1行が1本の動画（またはネタ）。成績と状況はGitHubが1日1回書き込む。「操作」を選ぶと投稿待ちに入れたり見送ったりできる。"}}]
r = n.notion("PATCH", "databases/43e64539-b68b-8105-a947-c348d29246bb", {"description": d})
print("RESULT", [(x["plain_text"][:20], x.get("href")) for x in r["description"]])
