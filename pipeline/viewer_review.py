"""別のAIが「予備知識のない1人の視聴者」として台本を見て、感想と直したほうがいい所を書く。

usage: python3 -I pipeline/viewer_review.py <script.json> [--out review.md]

- 視聴者役には、動画で見えるもの・聞こえるもの（画面の文字・図の説明・ナレーション・出典カード）だけを渡す。
  台本の意図や論文の中身、ほかの回の内容は渡さない。
- 環境変数 ANTHROPIC_API_KEY が無いときは何もせず、その旨だけ書いて終わる（動画づくりは止めない）。
- 出力の1行目は「## 👀 視聴者チェック: ★n/5 …」。
"""
import json, os, re, sys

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
    text = "".join(b.text for b in resp.content if b.type == "text").strip()
    m = re.search(r"SCORE:\s*([1-5])", text)
    score = int(m.group(1)) if m else None
    text = re.sub(r"\n?SCORE:\s*[1-5]\s*$", "", text).strip()
    return score, text


def report(score, body):
    if score is None:
        head = "## 👀 視聴者チェック: （評価なし）"
    else:
        head = f"## 👀 視聴者チェック: {'★' * score}{'☆' * (5 - score)} {score}/5" + ("" if score >= 4 else " 要見直し")
    note = "_予備知識のない視聴者役のAI（台本の意図や論文は見せていない）が、画面とナレーションだけを見て書いた感想です。_"
    return f"{head}\n{note}\n\n{body}\n"


if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument("script")
    ap.add_argument("--out")
    ap.add_argument("--print-transcript", action="store_true", help="視聴者役に渡す内容だけを表示する")
    a = ap.parse_args()
    sp = json.load(open(a.script))
    if a.print_transcript:
        print(transcript(sp))
        sys.exit(0)
    if not os.environ.get("ANTHROPIC_API_KEY"):
        md = report(None, "ANTHROPIC_API_KEY が設定されていないので、視聴者チェックは行っていません（Settings → Secrets に追加すると動きます）。")
    else:
        try:
            md = report(*review(sp))
        except Exception as ex:  # API の失敗で動画づくりは止めない
            md = report(None, f"視聴者チェックに失敗しました: {type(ex).__name__}: {ex}")
    if a.out:
        open(a.out, "w").write(md)
    print(md)
