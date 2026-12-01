"""台本の関門。全部合格した台本だけを動画にする。

usage: python3 -I pipeline/gate.py <script.json>... [--offline] [--out gate.md]

合格の条件（1つでも欠けたら不合格。終了コード 1）:
1. 自動チェック（check_script.py）で ✗ も △ もない。要旨に無い数字は、裏どりの根拠（原文の引用）にあること
2. 裏どり担当AI（reviews/<slug>.fact.md）が VERDICT: PASS。今の台本に対しての結果であること
3. 視聴者役AI 2人（reviews/<slug>.md と reviews/<slug>.v2.md）がどちらも ★3以上。今の台本に対しての結果であること
"""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import check_script  # noqa: E402
import viewer_review as vr  # noqa: E402

MIN_SCORE = 3


def gate(path, fetch=True):
    """(合格か, 不合格の理由のリスト)"""
    sp = json.load(open(path))
    why = []
    evp = vr.evidence_path(path, sp)
    ev = json.load(open(evp)) if os.path.exists(evp) else None
    err, warn, _ = check_script.check(sp, fetch=fetch, evidence=ev)
    why += [f"自動チェック ✗ {e}" for e in err] + [f"自動チェック △ {w}" for w in warn]
    if err:  # 形式エラーなら以降は見ない
        return False, why
    r = vr.load(path, sp, "fact")
    if not r:
        why.append("裏どりをしていない")
    elif not r[2]:
        why.append("裏どりのあとで台本が変わった（もう一度裏どりが必要）")
    elif r[0] != "PASS":
        why.append("裏どりで確認できない主張がある（VERDICT: FAIL）")
    for kind, name in (("viewer", "視聴者A"), ("viewer2", "視聴者B")):
        r = vr.load(path, sp, kind)
        if not r:
            why.append(f"{name}のチェックをしていない")
        elif not r[2]:
            why.append(f"{name}のチェックのあとで台本が変わった（もう一度チェックが必要）")
        elif not r[0] or r[0] < MIN_SCORE:
            why.append(f"{name}の評価が ★{r[0] or '?'}（★{MIN_SCORE}以上が必要）")
    return not why, why


if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument("scripts", nargs="+")
    ap.add_argument("--offline", action="store_true", help="要旨を取らず、裏どりの根拠だけで数字を照合する")
    ap.add_argument("--out")
    a = ap.parse_args()
    lines, bad = [], 0
    for f in a.scripts:
        ok, why = gate(f, fetch=not a.offline)
        slug = os.path.basename(f)[:-5]
        if ok:
            lines.append(f"- ✓ `{slug}`")
        else:
            bad += 1
            lines.append(f"- ✗ `{slug}`\n" + "\n".join(f"  - {w}" for w in why))
    head = f"## 🚧 台本の関門: {len(a.scripts) - bad}/{len(a.scripts)} 本が合格" + ("" if not bad else "（不合格の台本があるので動画にしません）")
    md = head + "\n\n" + "\n".join(lines) + "\n"
    if a.out:
        open(a.out, "w").write(md)
    print(md)
    sys.exit(1 if bad else 0)
