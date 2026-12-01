<!-- transcript: 136f5a4a1283 -->
### 読んだ資料
- https://api.crossref.org/works/10.1017/S0140525X00044903 （今回 WebFetch で取得。書誌情報と要旨。要旨のみで、本文は読めていない）
- https://personal.lse.ac.uk/ROBERT49/teaching/ph103/pdf/mele2011.pdf （Mele 2011。二次資料。本文を読めた。Libet 1985 のページを引いてまとめている）
- https://pubmed.ncbi.nlm.nih.gov/6640273/ （Libet ら 1983 の手首の動作を確かめるために取得を試みたが、中身が返ってこず読めなかった。根拠には使っていない）
- 前回の報告（prev/fw07_libet1985.fact.md）の出典を参考にしたが、引用はすべて今回の取得で確かめ直した。

### 主張ごとの照合
| 場面 | 台本の主張 | 判定 | 根拠（資料の原文の引用） | 資料 |
|---|---|---|---|---|
| 1 | 意志は行動を始めるためではなく、やめるためにある、という考えがある | ✓ | "The role of conscious will would be not to initiate a specific voluntary act" / "Subjects can in fact "veto" motor performance during a 100–200-ms period before a prearranged time to act." | Crossref（要旨） |
| 2 | 準備電位は、動こうと思うより先に始まる（第6話の復習） | ✓ | "the main negative RP shift begins at about—550 ms." / "W occurred at about—200 ms." | Crossref（要旨） |
| 3 | 好きなときに手首を動かす実験 | ✓（二次資料） | "In some of Libet's studies, subjects are regularly encouraged to flex their right wrists whenever they wish." | Mele 2011 |
| 3 | 点が回る時計を見て、動こうと思った瞬間の点の位置をあとで答えた | ✓ | "the subject's recall of the spatial clock position of a revolving spot" | Crossref（要旨） |
| 3 | 動こうと思ってから実際に動くまでに、まだ時間があることに注目した | ✓ | "the final decision to act could still be consciously controlled during the 150 ms or so remaining" | Crossref（要旨） |
| 4 | その差はおよそ0.2秒 | ✓ | "W occurred at about—200 ms." / "Reported time W, therefore, precedes the beginning of muscle motion by about 200 ms." | Crossref（要旨）/ Mele 2011 |
| 4 | 参加者が自分で報告した時刻をもとにした数字 | ✓ | "the subject's recall of the spatial clock position of a revolving spot" / "Reported time W" | Crossref（要旨）/ Mele 2011 |
| 4 | このすきまで意識は待ったをかけられるのでは、と考えた | ✓ | "the final decision to act could still be consciously controlled during the 150 ms or so remaining" | Crossref（要旨） |
| 5 | 図: 準備電位 -0.55秒 → 動こうと思う -0.2秒 → 動く 0秒 | ✓ | "With spontaneous acts involving no preplanning, the main negative RP shift begins at about—550 ms." / "W occurred at about—200 ms." / 基準点は筋肉の動き始め: "precedes the beginning of muscle motion by about 200 ms." | Crossref（要旨）/ Mele 2011 |
| 5 | このすきまが意識の出番だ、という考え | ✓ | "The role of conscious will would be not to initiate a specific voluntary act" / "could still be consciously controlled" | Crossref（要旨） |
| 6 | 始まりかけた動きを意識が拒否権で止める、とリベットは考えた（拒否権仮説） | ✓ | "Subjects can in fact "veto" motor performance during a 100–200-ms period before a prearranged time to act." | Crossref（要旨） |
| 6 | まだ確かめられた考えではない（言い過ぎていないか） | ✓ | 要旨は "could still be consciously controlled" と可能性として述べ、veto の実験も "before a prearranged time to act"（あらかじめ決めた時刻の動作）に限られる。台本は論文より強く言っていない | Crossref（要旨） |
| 7 | 次回予告（準備電位が「決めたこと」を表すかを問う） | ✓（論文についての主張ではない） | 予告のみで、本論文についての事実の主張はない | — |
| 8 | Libet B. (1985). Behavioral and Brain Sciences 8, 529–539. doi:10.1017/S0140525X00044903、題名 | ✓ | Crossref の書誌: "Unconscious cerebral initiative and the role of conscious will in voluntary action", Benjamin Libet, Behavioral and Brain Sciences, Volume 8, Issue 4, Pages 529–539, 1985 | Crossref |
| 8 | 注記「自由意志の研究には今も反論や別の解釈があります」 | ✓（一般的な注記） | Mele 2011 自体が Libet の解釈への反論を述べる論文で、W の時刻を -150 ms に補正する話も紹介している（"corrects time W to -150 ms, citing Libet 1985, 531 and 534" の要約） | Mele 2011 |

補足（✗ ではない）: Libet は報告時刻の誤差を考えて W を約 -150 ms に補正している（Mele 2011 が Libet 1985, pp. 531, 534 を引いて紹介）。台本は「およそ0.2秒」「参加者が自分で報告した時刻をもとにした数字」と明記しているので、要旨の "W occurred at about—200 ms." と食い違わない。

### 直すべき所
なし。
（任意の改善: 場面3の「手首」の根拠は二次資料 Mele 2011 のみ。Crossref の要旨には動作の種類が書かれていない。資料と食い違ってはいない。）

### 数字の根拠
```json
[
 {"scene": 4, "claim": "動こうと思ってから動くまでの差はおよそ0.2秒（200 ms、自己報告の時刻）", "quote": "W occurred at about—200 ms.", "source": "https://api.crossref.org/works/10.1017/S0140525X00044903"},
 {"scene": 4, "claim": "0.2秒は筋肉の動き始めより前の、報告された時刻", "quote": "Reported time W, therefore, precedes the beginning of muscle motion by about 200 ms.", "source": "https://personal.lse.ac.uk/ROBERT49/teaching/ph103/pdf/mele2011.pdf"},
 {"scene": 5, "claim": "準備電位は -0.55秒に始まる", "quote": "With spontaneous acts involving no preplanning, the main negative RP shift begins at about—550 ms.", "source": "https://api.crossref.org/works/10.1017/S0140525X00044903"},
 {"scene": 5, "claim": "動こうと思うのは -0.2秒", "quote": "W occurred at about—200 ms.", "source": "https://api.crossref.org/works/10.1017/S0140525X00044903"},
 {"scene": 5, "claim": "動く = 0秒（筋肉が動き始めた時点が基準）", "quote": "Reported time W, therefore, precedes the beginning of muscle motion by about 200 ms.", "source": "https://personal.lse.ac.uk/ROBERT49/teaching/ph103/pdf/mele2011.pdf"},
 {"scene": 8, "claim": "Behavioral and Brain Sciences 8巻 529–539ページ", "quote": "Volume: 8, Issue: 4, Pages: 529–539", "source": "https://api.crossref.org/works/10.1017/S0140525X00044903"}
]
```

VERDICT: PASS
