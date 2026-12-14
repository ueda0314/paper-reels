# 台本の書き方

1本 = 1つの JSON ファイル（`scripts/queue/<slug>.json`）。例は `scripts/queue/peanut.json`。

```jsonc
{
  "slug": "peanut",                       // ファイル名と同じ英数字
  "series": "健康の常識、くつがえった論文",   // 画面上部の小さな文字
  "caption": "Instagram の本文1行目",
  "hashtags": ["論文", "健康"],
  "citation": {
    "text": "著者 et al. (年).<br><i>タイトル</i><br>雑誌 巻, ページ.<br>doi:…",  // 出典画面の表示
    "doi": "10.1056/NEJMoa1414850",       // 必須。キャプションに doi.org リンクが入る
    "say": "出典は、〜です。",               // 出典画面で読み上げる文
    "note": "※注意書き（医師に相談を、観察研究です など）"
  },
  "scenes": [ … ]                           // 下の場面を並べる。最初は hook、最後は cite
}
```

## 場面の種類

| type | 用途 | 項目 |
|---|---|---|
| `hook` | 最初のつかみ（サムネにもなる） | `kicker`, `lines`(1〜2行), `hl`(強調する行番号) |
| `myth` | かつての常識 + 「本当？」スタンプ | `label`, `lines`, `stamp`(省略時「本当？」) |
| `point` | 要点を2〜3行で | `kicker`, `lines`, `hl` |
| `stat` | 大きな数字がカウントアップ | `kicker`, `value`, `suffix`, `label` |
| `compare` | 2本の棒グラフで比較 | `kicker`, `unit`, `bars`[{label,value,color}], `foot` |
| `visual` | 実験や考え方の図解アニメーション | `kind`（下の表）, `kicker`, `caption`(図の下の1行), 各 kind の項目 |
| `cite` | 出典カード | `say`（citation.say の前に読む）, `after`（citation.say の後に読む。「続きは次の動画で」など） |

## 図解アニメーション（`visual`）の kind

| kind | 図 | 項目（例） |
|---|---|---|
| `dominoes` | ドミノ倒し（因果の連鎖） | `labels: ["過去","法則","今の行動"]`, `n` |
| `fork` | 分かれ道 | `left`, `right`, `chosen: "left"/"right"`, `blocked` |
| `thought` | 人物と吹き出し | `bubbles: ["食べたい","食べたくない"]`, `hl`(黄色にする吹き出し) |
| `persons` | 2人の人物と真ん中の物 | `labels`, `center: "マウス"`, `bubbles` |
| `eeg` | 脳波（準備電位） | `mode: "rp"/"noise"`, `mark`, `intent: {at, label}`, `traces: [{label}]`, `threshold` |
| `timeline` | 時間軸の出来事 | `events: [{t, label, color}]`, `unit: "秒"/"年"`, `ticks: false`, `span: [a,b]`, `span_label` |
| `clock` | リベットの時計 | `note` |
| `brain` | 脳と光る場所 | `region: presma/sma/premotor/parietal/motor/front/whole`, `tool: fmri/electrode/stim/eeg`, `label` |
| `choice` | 2つのボタンから選ぶ | `options`, `pick`, `predict: true`, `note` |

## 台本の関門（動画にする前に必ず通す）

台本は、次の3つが**全部合格したときだけ**動画になります（`pipeline/gate.py`）。1つでも欠けると、PR のチェック（gate）が赤くなり、
main に入っても render / series-batch は動画を作らずに止まります。

| | 合格の条件 | 保存先 |
|---|---|---|
| 🤖 自動チェック | ✗ も △ もない。要旨に無い数字は、裏どりの根拠（原文の引用）にあること | — |
| 🔎 裏どり | 論文の要旨・本文を読んだ AI が、台本の主張を1つずつ照合して全部 ✓（`VERDICT: PASS`） | `reviews/<slug>.fact.md`、数字の根拠 `reviews/<slug>.evidence.json` |
| 👀 視聴者 2人 | 予備知識のない視聴者役の AI 2人（別々に立ち上げる）が、どちらも ★3以上 | `reviews/<slug>.md`、`reviews/<slug>.v2.md` |

どの結果にも台本の指紋が付いていて、あとで台本を変えると「もう一度チェックが必要」になり不合格に戻ります。
落ちた回は台本を直して、3つとも通るまでチェックし直します。

```bash
python3 -I pipeline/gate.py scripts/series/free-will/*.json            # 判定（--offline で要旨を取らずに）
python3 -I pipeline/viewer_review.py <台本> --print-transcript           # AI に渡す内容
python3 -I pipeline/viewer_review.py <台本> --print-role [--kind fact]   # 視聴者役 / 裏どり役への指示
python3 -I pipeline/viewer_review.py <台本> --save <結果.md> --kind viewer|viewer2|fact
```

## 裏どりの分担（調べものは軽いモデル、最終チェックは今のモデル）

トークンを節約するため、裏どりは2段に分けます。質は落とさず、**合格（`VERDICT: PASS`）を決めるのは今のモデル（メイン）だけ**です。

**1. 調べもの → 軽いモデルのサブエージェント**（Agent ツールに `model` を指定して立ち上げる）

| 作業 | モデル |
|---|---|
| 論文の DOI・URL・PDF の場所を探す、ページを取ってくる | `haiku` |
| 要旨・本文を読み、台本の主張を1つずつ照合して表と引用を作る（`--print-role --kind fact` の指示をそのまま渡す） | `sonnet` |

- サブエージェントには `--print-role --kind fact` の指示と `--print-transcript` の内容を渡し、返事は指示どおりの見出し（読んだ資料／主張ごとの照合／直すべき所／数字の根拠 JSON／VERDICT）で受け取る。
- **根拠は資料の原文の引用と、その場所（URL、ページ、表・図の番号）を必ず付けさせる。** 引用のない ✓ は受け取らない。
- 長い本文はサブエージェントの中で読ませ、メインには表と引用だけを返させる（メインで論文を丸ごと読まない）。

**2. 最終チェック → 今のモデル（メイン）**

- サブエージェントの表を1行ずつ見て、引用が本当にその主張を支えているかを確かめる。特に `docs/knowhow.md` 4章のルール（数字の条件・単位、因果の言い切り、論文より強い言い方）で見る。
- ✗・? の主張、引用があいまいな主張、数字の条件が台本と食い違いそうな主張は、**メインが自分で資料を開いて確かめ直す**（ここだけはメインで読む）。
- 全部 ✓ だと判断できたときだけ、メインが `--save <結果.md> --kind fact` で保存する。サブエージェントの「PASS」をそのまま保存しない。
- 台本を直したあとの再チェックも同じ分担で行う。

## 視聴者チェック（AI）の中身

台本を作ったら、予備知識のない視聴者役の AI に台本を見せて感想をもらいます。
視聴者役には画面の文字・図の説明・ナレーション・出典カードだけを渡し、論文や台本の意図、ほかの回は見せません。
「ひとことで言うと何の話か」「わからなかった言葉」「想像しにくかった所」「退屈な所」「言い過ぎ」「直すならここ」と ★1〜5 を書いてもらい、
確認 Issue に表示します（★3以下は「要見直し」）。

**費用をかけないやり方（ふだんはこちら）**: Claude Code のセッションで、何も知らない状態のエージェントを1話ごとに立ち上げてチェックし、
結果を `<台本のフォルダ>/reviews/<slug>.md` に保存してリポジトリに入れます。API 料金はかかりません。

```bash
python3 -I pipeline/viewer_review.py <台本> --print-role         # 視聴者役への指示
python3 -I pipeline/viewer_review.py <台本> --print-transcript   # 視聴者役に渡す内容
python3 -I pipeline/viewer_review.py <台本> --save <感想.md>      # reviews/ に保存（台本の指紋つき）
```

保存したあとで台本を変えると、確認 Issue に「再チェックが必要」と出ます。
（Secrets に `ANTHROPIC_API_KEY` を入れると、保存済みの感想が無い回だけ API でチェックします。従量課金なので、ふだんは入れません）
