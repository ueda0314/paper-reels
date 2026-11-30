"""台本を、動画にする前に AI に見てもらう（視聴者チェック2人＋裏どり）。結果は reviews/ に保存してリポジトリに入れる。

usage: python3 -I pipeline/viewer_review.py <script.json> [--out review.md]

- viewer / viewer2: 予備知識のない視聴者役（別々のエージェント）。★1〜5。
- fact: 裏どり担当。論文の要旨・本文を読んで、台本の主張を1つずつ照合する。VERDICT: PASS / FAIL。
  数字の根拠は reviews/<slug>.evidence.json（[{"scene", "claim", "quote", "source"}]）に残す。
- 動画にしてよいかは pipeline/gate.py が判定する（全部そろって、全部合格のときだけ）。

- 視聴者役には、動画で見えるもの・聞こえるもの（画面の文字・図の説明・ナレーション・出典カード）だけを渡す。
  台本の意図や論文の中身、ほかの回の内容は渡さない。
- 費用をかけないため、ふだんは台本を作ったときに Claude Code のセッションで「何も知らない視聴者役のエージェント」を
  立ち上げてチェックし、結果を <台本のフォルダ>/reviews/<slug>.md に保存してリポジトリに入れる（API料金なし）。
    1) python3 -I pipeline/viewer_review.py <台本> --print-transcript             … 渡す内容
    2) python3 -I pipeline/viewer_review.py <台本> --print-role [--kind fact]     … 役への指示
    3) python3 -I pipeline/viewer_review.py <台本> --save <結果.md> --kind viewer|viewer2|fact … reviews/ に保存（台本の指紋つき）
  Actions ではこの保存済みの感想を確認 Issue に載せる。台本がその後で変わっていたら「再チェックが必要」と出す。
- 保存済みの感想が無く、環境変数 ANTHROPIC_API_KEY があるときだけ API で視聴者チェックをする（従量課金）。
  どちらも無ければスキップする（動画づくりは止めない）。
- 出力の1行目は「## 👀 視聴者チェック: ★n/5 …」。
"""
import hashlib, json, os, re, sys

MODEL = "claude-opus-5-5"

SYSTEM = """あなたは、Instagram のリールを何となく流し見している、ごく普通の視聴者です。
大学で哲学や脳科学を学んだことはなく、論文も読んだことがありません。この動画のシリーズを見るのも初めてです。
これから、1本の縦型ショート動画（約1分）で「画面に出る文字」「図解アニメーションの説明」「ナレーション」を、出てくる順番に読みます。
その動画を見た1人の視聴者として、正直な感想を日本語で書いてください。気を遣ったお世辞はいりません。

次の見出しで、それぞれ短く書いてください。
### ひとことで言うと
この動画が何を言っていたか、自分の言葉で1〜2文で。（ここが元の意図とずれていれば、伝わっていないということです）
### わからなかった言葉・説明
### 実験や状況が想像しにくかった所
### 退屈・長いと感じた所
### 言い過ぎ・誤解しそうな所
「科学的に証明された」と受け取りそうな言い方や、断定しすぎに聞こえた所。
### 次の動画も見たい？
### 直すならここ（最大3つ）
具体的に、どの場面のどの言葉をどう変えるとよいか。

最後の行に、評価を必ずこの形式で書いてください（数字は1〜5の整数。5が「とても分かりやすく、続きも見たい」）:
SCORE: n"""

FACT = """あなたは、科学系ショート動画の裏どり担当です。これから渡す動画の台本（画面の文字・図・ナレーション・出典カード）を、
出典の論文と照らし合わせて、事実として言っていることを1つずつ確かめてください。

- 必ず実際に資料を読んで確かめること。DOI のページ、出版社のページ、PubMed、Crossref、OpenAlex、Semantic Scholar などで
  要旨（できれば本文）を探して読む。読めなかった資料を「読んだ」ことにしない。記憶だけで ✓ にしない。
- 台本の中の、論文についての主張（年、誰が、何をした、どんな結果、数字、解釈）を全部拾う。言い回しの好みは見ない。
- 判定は ✓（資料の記述で確認できた）／ ✗（資料と食い違う）／ ?（読めた資料では確かめられなかった）。
- ✓ には、根拠として資料の原文をそのまま短く引用する（英語なら英語のまま）。
- 論文の主張を、論文より強く言っていないか（「わかった」「証明」など）も見る。

次の見出しで、日本語で書いてください。
### 読んだ資料
URL と、要旨だけか本文も読めたか。
### 主張ごとの照合
| 場面 | 台本の主張 | 判定 | 根拠（資料の原文の引用） | 資料 |
### 直すべき所
✗ と ? の主張を、どう直せば資料どおりになるか。なければ「なし」。
### 数字の根拠
台本に出てくる数字（年号・話数以外）について、次の形の JSON を1つだけ書く。
```json
[{"scene": 6, "claim": "準備電位は約0.35秒先", "quote": "資料の原文", "source": "URL"}]
```

最後の行に、すべての主張が ✓ のときだけ「VERDICT: PASS」、1つでも ✗ か ? があれば「VERDICT: FAIL」と書いてください。"""

KINDS = {"viewer": ".md", "viewer2": ".v2.md", "fact": ".fact.md"}

DESCRIBE = {
    "dominoes": lambda s: "ドミノが次々に倒れていくアニメーション（ラベル: " + " → ".join(s.get("labels", [])) + "）",
    "fork": lambda s: f"分かれ道の図。左「{s.get('left','')}」、右「{s.get('right','')}」。玉が{'左' if s.get('chosen')=='left' else '右'}の道へ進む" + ("。片方の道に×印" if s.get("blocked") else ""),
    "thought": lambda s: "人物と吹き出し（" + "／".join(s.get("bubbles", [])) + "）",
    "persons": lambda s: f"2人の人物（{'・'.join(s.get('labels', []))}）" + (f"と真ん中に{s['center']}" if s.get("center") else "") + "。吹き出し: " + "／".join(b for b in s.get("bubbles", []) if b),
    "eeg": lambda s: ("脳波のグラフ。ランダムにゆらぐ線が積み重なって、点線のしきい値を超えたところで「動いた」" if s.get("mode") == "noise"
                      else "脳波のグラフ。線が平らな所から、だんだん上がっていき、縦線「" + s.get("mark", "動いた！") + "」に達する")
                     + ("。線は2本（" + "・".join(t.get("label", "") for t in s.get("traces", [])) + "）" if s.get("traces") else "")
                     + (f"。途中に赤い点線「{s['intent'].get('label','')}」" if s.get("intent") else ""),
    "timeline": lambda s: "時間軸に出来事が順に現れる図: " + " → ".join(
        e["label"] + (f"（{e['t']:g}{s.get('unit','秒')}）" if s.get("ticks", True) else "") for e in s["events"])
                          + (f"。区間に「{s.get('span_label','')}」" if s.get("span") else ""),
    "clock": lambda s: "時計の文字盤の上を、赤い点がぐるぐる速く回るアニメーション",
    "brain": lambda s: f"横から見た脳のイラスト。一部が光っている（「{s.get('label','')}」）" + {"fmri": "。fMRI の枠", "electrode": "。電極が刺さっている",
                                                                                         "stim": "。稲妻マーク（電気刺激）", "eeg": "。頭に電極"}.get(s.get("tool"), ""),
    "choice": lambda s: "2つのボタン（" + "・".join(s.get("options", [])) + "）。指が片方を押す" + ("。上に脳のマークと「予測」" if s.get("predict") else ""),
}


def transcript(sp):
    c = sp["citation"]
    out = [f"シリーズ名（画面上部）: {sp.get('series', '')}"]
    for i, s in enumerate(sp["scenes"], 1):
        t = s["type"]
        screen = []
        for k in ("kicker", "label"):
            if s.get(k):
                screen.append(s[k])
        if s.get("lines"):
            screen.append(" / ".join(s["lines"]))
        if t == "stat":
            screen.append(f"大きな数字 {s['value']}{s.get('suffix', '')}")
        if t == "compare":
            screen.append("棒グラフ: " + "、".join(f"{b['label']} {b['value']}{s.get('unit', '')}" for b in s["bars"]))
        if t == "myth":
            screen.append(f"スタンプ「{s.get('stamp', '本当？')}」")
        if t == "visual":
            screen.append("【図】" + DESCRIBE.get(s["kind"], lambda _: s["kind"])(s))
            if s.get("caption"):
                screen.append(s["caption"])
        if t == "cite":
            plain = re.sub(r"<[^>]+>", " ", c["text"])
            screen.append("出典カード: " + re.sub(r"\s+", " ", plain) + " " + c.get("note", ""))
        say = s["say"] + (c["say"] + s.get("after", "") if t == "cite" else "")
        out.append(f"場面{i}\n  画面: {' ｜ '.join(screen)}\n  ナレーション: {say}")
    return "\n".join(out)


def fingerprint(sp):
    return hashlib.sha256(transcript(sp).encode()).hexdigest()[:12]


def saved_path(script_path, sp, kind="viewer"):
    return os.path.join(os.path.dirname(os.path.abspath(script_path)), "reviews", sp["slug"] + KINDS[kind])


def evidence_path(script_path, sp):
    return os.path.join(os.path.dirname(os.path.abspath(script_path)), "reviews", sp["slug"] + ".evidence.json")


def parse(text):
    m = re.search(r"SCORE:\s*([1-5])", text)
    score = int(m.group(1)) if m else None
    return score, re.sub(r"\n?SCORE:\s*[1-5]\s*$", "", text.strip()).strip()


def parse_fact(text):
    m = re.search(r"VERDICT:\s*(PASS|FAIL)", text)
    return (m.group(1) if m else None), re.sub(r"\n?VERDICT:\s*(PASS|FAIL)\s*$", "", text.strip()).strip()


def load(script_path, sp, kind):
    """保存済みの結果を読む。(結果, 本文, 台本と指紋が合っているか)。無ければ None"""
    path = saved_path(script_path, sp, kind)
    if not os.path.exists(path):
        return None
    raw = open(path).read()
    m = re.match(r"<!-- transcript: (\w+) -->\n", raw)
    body = raw[m.end():] if m else raw
    res, body = (parse_fact if kind == "fact" else parse)(body)
    return res, body, bool(m) and m.group(1) == fingerprint(sp)


def evidence_from(text):
    m = re.search(r"```json\s*(\[.*?\])\s*```", text, re.S)
    return json.loads(m.group(1)) if m else None


def review(sp):
    import anthropic

    client = anthropic.Anthropic()
    resp = client.beta.messages.create(
        model=MODEL,
        max_tokens=16000,
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",
        output_config={"effort": "medium"},
        system=SYSTEM,
        messages=[{"role": "user", "content": "この動画を見ました。\n\n" + transcript(sp)}],
    )
    if resp.stop_reason == "refusal":
        return None, "（視聴者チェックはモデルに断られました。手で確認してください）"
    return parse("".join(b.text for b in resp.content if b.type == "text"))


def report(score, body):
    if score is None:
        head = "## 👀 視聴者チェック: （評価なし）"
    else:
        head = f"## 👀 視聴者チェック: {'★' * score}{'☆' * (5 - score)} {score}/5" + ("" if score >= 4 else " 要見直し")
    note = "_予備知識のない視聴者役のAI（台本の意図や論文は見せていない）が、画面とナレーションだけを見て書いた感想です。_"
    return f"{head}\n{note}\n\n{body}\n"


def combined(script_path, sp):
    """確認 Issue 用: 視聴者2人と裏どりの結果をまとめる"""
    parts, heads = [], []
    for kind, name in (("viewer", "視聴者A"), ("viewer2", "視聴者B")):
        r = load(script_path, sp, kind)
        if not r:
            heads.append(f"{name} 未チェック")
            continue
        score, body, fresh = r
        heads.append(f"{name} " + (f"{'★' * score}{'☆' * (5 - score)}" if score else "評価なし") + ("" if fresh else "（台本変更後は未チェック）"))
        parts.append(f"### {name}\n" + ("" if fresh else "⚠️ この感想のあとで台本が変わっています。\n\n") + body)
    r = load(script_path, sp, "fact")
    if not r:
        heads.append("裏どり 未チェック")
    else:
        verdict, body, fresh = r
        heads.append("裏どり " + {"PASS": "✓", "FAIL": "✗"}.get(verdict, "判定なし") + ("" if fresh else "（台本変更後は未チェック）"))
        parts.append("### 🔎 裏どり\n" + ("" if fresh else "⚠️ この裏どりのあとで台本が変わっています。\n\n") + body)
    note = "_予備知識のない視聴者役のAI 2人（台本の意図や論文は見せていない）の感想と、論文を読んだ裏どり担当AIの照合結果です。_"
    return f"## 👀 視聴者チェック: {' / '.join(heads)}\n{note}\n\n" + "\n\n".join(parts) + "\n"


if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument("script")
    ap.add_argument("--out")
    ap.add_argument("--print-transcript", action="store_true", help="AI に渡す内容だけを表示する")
    ap.add_argument("--print-role", action="store_true", help="役への指示を表示する")
    ap.add_argument("--kind", choices=list(KINDS), default="viewer")
    ap.add_argument("--save", metavar="RESULT_MD", help="結果を reviews/ に保存する")
    a = ap.parse_args()
    sp = json.load(open(a.script))
    if a.print_transcript or a.print_role:
        print(transcript(sp) if a.print_transcript else (FACT if a.kind == "fact" else SYSTEM))
        sys.exit(0)
    if a.save:
        text = open(a.save).read().strip()
        path = saved_path(a.script, sp, a.kind)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        open(path, "w").write(f"<!-- transcript: {fingerprint(sp)} -->\n" + text + "\n")
        print("saved", path)
        if a.kind == "fact":
            ev = evidence_from(text)
            if ev is not None:
                json.dump(ev, open(evidence_path(a.script, sp), "w"), ensure_ascii=False, indent=1)
                print("saved", evidence_path(a.script, sp))
        sys.exit(0)
    if load(a.script, sp, "viewer") or load(a.script, sp, "viewer2") or load(a.script, sp, "fact"):
        md = combined(a.script, sp)
    elif not os.environ.get("ANTHROPIC_API_KEY"):
        md = report(None, "まだ視聴者チェックをしていません（reviews/ に結果がありません）。")
    else:
        try:
            md = report(*review(sp))
        except Exception as ex:  # API の失敗で動画づくりは止めない
            md = report(None, f"視聴者チェックに失敗しました: {type(ex).__name__}: {ex}")
    if a.out:
        open(a.out, "w").write(md)
    print(md)
