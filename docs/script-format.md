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

## 視聴者チェック（AI）

動画を作る前に、予備知識のない視聴者役の AI（Claude）が台本を読み、
「ひとことで言うと何の話か」「わからなかった言葉」「想像しにくかった所」「退屈な所」「言い過ぎ」「直すならここ」と
★1〜5の評価を確認 Issue に書きます。視聴者役には画面の文字・図の説明・ナレーションだけを渡し、論文や台本の意図は見せません。
リポジトリの Secrets に `ANTHROPIC_API_KEY` があるときだけ動きます（無ければスキップ）。
`python3 -I pipeline/viewer_review.py <台本> --print-transcript` で、視聴者役に渡す内容を確認できます。

すべての場面に `say`（ナレーション。字幕にもなる）が必要です。
文字は1行に収まるよう自動で小さくなりますが、**1行12文字以内**が読みやすさの目安です。

## 健康ネタのルール（自動チェックあり）

- 「必ず治る」「効きます」「確実に」などの**言い切りは使わない**（使うと Actions がエラーで止まる）
- 「〜という研究結果がある」「〜かもしれません」と書く
- 数字は**論文の要旨（アブストラクト）にあるものだけ**。対象者（年齢・人数）を必ず言う
- 観察研究なら「因果関係を示すものではない」、医療行為に関わるなら「医師に相談を」を `note` に入れる
- 商品・サプリの宣伝と結びつけない
- 図表の転載はしない（CC BY の論文でも、まずは自作の図解で）
