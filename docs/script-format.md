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
