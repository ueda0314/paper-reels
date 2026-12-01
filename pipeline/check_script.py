"""台本の自動チェック。確認 Issue のチェックリストのうち、機械で確かめられるものを調べる。

usage: python3 -I pipeline/check_script.py <script.json> [--out report.md]

- エラー（✗）: 形式エラー / DOI が存在しない / 論文タイトルが合わない / 言い切り表現
- 注意（△）: 要旨にも裏どりの根拠にも無い数字 / 要旨も根拠も無い / 1行が長い / キャプションが長い
  （reviews/<slug>.evidence.json があれば、その原文の引用も数字の照合に使う）
- --offline では要旨を取らず、数字は裏どりの根拠だけで照合する
終了コード: エラーがあれば 1、注意だけなら 0。結果は Markdown で出力する。
"""
import json, os, re, sys, unicodedata, urllib.parse, urllib.request, html as H

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_video as mv  # noqa: E402

UA = "paper-reels-check/1.0"


def get_json(url):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.load(r)
    except Exception:
        return None


def crossref(doi):
    j = get_json("https://api.crossref.org/works/" + urllib.parse.quote(doi))
    return j and j.get("message")


def openalex_abstract(doi):
    j = get_json("https://api.openalex.org/works/doi:" + urllib.parse.quote(doi))
    inv = j and j.get("abstract_inverted_index")
    if not inv:
        return ""
    pos = sorted((p, w) for w, ps in inv.items() for p in ps)
    return " ".join(w for _, w in pos)


def norm(s):
    s = unicodedata.normalize("NFKD", H.unescape(re.sub(r"<[^>]+>", " ", s or "")))
    s = "".join(c for c in s if not unicodedata.combining(c)).lower()
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def title_ok(expected, actual):
    """出典カードの書名と Crossref の書名の単語がおおむね一致するか"""
    a, b = set(norm(expected).split()), set(norm(actual).split())
    if not a or not b:
        return False
    return len(a & b) / min(len(a), len(b)) >= 0.7


# 回の番号など、論文の数字ではないものは照合しない
SKIP = [r"第\s*\d+\s*話", r"#\s*\d+", r"\d+\s*回", r"\d{4}\s*年", r"\d+\s*年代", r"\d+\s*つ"]  # 「1つ」「2つ」は数え方
NUM = re.compile(r"\d+(?:[.,]\d+)?")


def numbers(text):
    t = re.sub("[\u2460-\u2473]", " ", text)  # ①② などの丸数字は番号なので照合しない
    t = unicodedata.normalize("NFKC", t)
    for p in SKIP:
        t = re.sub(p, " ", t)
    return [n.replace(",", "") for n in NUM.findall(t)]


def num_in_abstract(n, abstract):
    """0.35(秒) と 350(ms) のような単位違いも同じとみなす"""
    a = unicodedata.normalize("NFKC", abstract).replace(",", "")
    found = set(NUM.findall(a))
    try:
        v = float(n)
    except ValueError:
        return False
    cands = {n, f"{v:g}", f"{v*1000:g}", f"{v/1000:g}", f"{v*100:g}", f"{v*10:g}"}  # 「8割」＝80%
    words = {"1": "one", "2": "two|pair|both", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine", "10": "ten", "100": "hundred"}
    if n in words and re.search(r"\b(?:" + words[n] + r")\b", a, re.I):
        return True
    return bool(cands & found)


def check(sp, fetch=True, evidence=None):
    """evidence: 裏どり担当が残した根拠 [{"scene", "claim", "quote", "source"}]（要旨に無い数字の確認に使う）"""
    err, warn, ok = [], [], []
    quotes = " ".join(e.get("quote", "") for e in (evidence or []))
    err += [f"形式: {e}" for e in mv.validate(sp)]
    if err:
        return err, warn, ok
    c = sp["citation"]
    dois = [c["doi"]] + re.findall(r"doi:\s*(10\.\S+?)(?=<|\s|$)", c["text"])
    dois = list(dict.fromkeys(d.rstrip(".") for d in dois))
    titles = re.findall(r"<i>(.*?)</i>", c["text"])
    abstracts = ""
    for i, d in enumerate(dois):
        if not fetch:
            break
        m = crossref(d)
        if not m:
            err.append(f"DOI `{d}` が Crossref に見つからない")
            continue
        t = (m.get("title") or [""])[0]
        if i < len(titles) and not title_ok(titles[i], t):
            err.append(f"DOI `{d}` の論文名が出典カードと合わない（Crossref: {t[:80]}）")
        else:
            ok.append(f"DOI `{d}` は実在し、論文名も一致")
        ab = re.sub(r"<[^>]+>", " ", m.get("abstract") or "") or openalex_abstract(d)
        abstracts += " " + ab
    if fetch and not abstracts.strip() and not quotes.strip():
        warn.append("要旨が取得できず、裏どりの根拠もないので、数字の照合ができていません")

    missing = []
    for i, s in enumerate(sp["scenes"]):
        txt = " ".join([s.get("say", "")] + s.get("lines", []) + [s.get("label", "")] +
                       ([str(s["value"])] if "value" in s else []) +
                       [f"{b['value']}" for b in s.get("bars", [])])
        for n in dict.fromkeys(numbers(txt)):
            if (abstracts.strip() or quotes.strip() or not fetch) and not num_in_abstract(n, abstracts + " " + quotes):
                missing.append(f"{n}（場面{i+1}）")
        for ln in s.get("lines", []):
            if len(ln) > 12:
                warn.append(f"場面{i+1}: 1行が12文字を超えています「{ln}」")
    if missing:
        warn.append("要旨にも裏どりの根拠にも見当たらない数字: " + "、".join(missing))
    elif abstracts.strip() or quotes.strip():
        ok.append("数字はすべて要旨か裏どりの根拠（原文の引用）の中に見つかった")

    cap = mv.caption(sp)
    if len(cap) > 2200:
        warn.append(f"キャプションが {len(cap)} 文字（Instagram の上限は2200）")
    if len(sp.get("hashtags", [])) > 30:
        warn.append("ハッシュタグが30個を超えています")
    ok.append("言い切り表現なし・最初は hook・最後は出典")
    return err, warn, ok


def report(err, warn, ok):
    status = "✗ 要修正" if err else ("△ 要確認" if warn else "✓ 問題なし")
    lines = [f"## 🤖 自動チェック: {status}"]
    lines += [f"- ✗ {e}" for e in err] + [f"- △ {w}" for w in warn] + [f"- ✓ {o}" for o in ok]
    lines.append("\n_字幕の読み間違い・図の見え方は自動では確かめられないので、動画で確認してください。_")
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument("script")
    ap.add_argument("--out")
    ap.add_argument("--offline", action="store_true", help="DOI・要旨の照合をしない")
    a = ap.parse_args()
    sp = json.load(open(a.script))
    evp = os.path.join(os.path.dirname(os.path.abspath(a.script)), "reviews", sp.get("slug", "") + ".evidence.json")
    e, w, o = check(sp, fetch=not a.offline, evidence=json.load(open(evp)) if os.path.exists(evp) else None)
    md = report(e, w, o)
    if a.out:
        open(a.out, "w").write(md)
    print(md)
    sys.exit(1 if e else 0)
