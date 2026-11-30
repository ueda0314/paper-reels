<!-- transcript: d2936400197d -->
### 読んだ資料
- https://api.crossref.org/works/10.1007/BF00412364 — 書誌情報のみ（題名・著者・誌名・巻号・ページ・年）。前回の確認で読んだもの。要旨は含まれていない。今回は読み直していない。
- https://worldneurologyonline.com/article/experiments-readiness-action-50th-anniversary-bereitschaftspotential/ — Deecke 本人が書いた50周年の回顧記事。本文を今回読み直した。
- https://garfield.library.upenn.edu/classics1990/A1990CH17900001.pdf — Citation Classic の解説（著者自身の解説）。本文は前回の確認で読んだもの。引用はそのときのものを使った。
- https://en.wikipedia.org/wiki/Bereitschaftspotential — 本文を今回読み直した。BPが小さいこと、平均しないと見えないこと、電極、その後の議論を確かめた。
- https://en.wikipedia.org/wiki/Event-related_potential — 本文を今回新しく読んだ。平均化のしくみ（雑音が打ち消し合うこと）と頭皮の電極を確かめた。
- 原論文（ドイツ語）の本文と要旨は読めていない。方法と結果は、上の著者本人による回顧記事・解説と、百科事典の記事で確かめた。

### 主張ごとの照合
| 場面 | 台本の主張 | 判定 | 根拠（資料の原文の引用） | 資料 |
|---|---|---|---|---|
| 3 | 1965年の研究 | ✓ | "It was published in the first 1965 issue of "Pflügers Archiv"" | worldneurologyonline |
| 3 | ドイツで行われた | ✓ | "Original experimental setup (A) and first results (B) in Freiburg, Germany" | worldneurologyonline |
| 3 | コーンフーバーとデーケの研究 | ✓ | 著者: Hans H. Kornhuber, Lüder Deecke | Crossref |
| 3 | 人が自分のタイミングで指を動かした | ✓ | "rapid flexions of the forefinger" / "at irregular intervals" / "of their own accord" / "The movements we analyzed were therefore entirely self-initiated without external simuli." | worldneurologyonline |
| 3 | そのときの脳波を、頭につけた電極で記録した | ✓ | "The EEG was recorded using a Schwarzer-EEG Type E 502"、図の説明では "versus the nose" の単極導出で "precentral region" から記録 / "A method for recording brain electrical activity prior to voluntary movement in man by noninvasive means" / 脳波は "using electrodes placed on the scalp" で記録するもの | worldneurologyonline / garfield / Wikipedia ERP |
| 4 | 1回分の脳波は雑音だらけで、何も見えない | ✓ | "The BP is ten to hundred times smaller than the α-rhythm of the EEG" / "only by averaging, relating the electrical potentials to the onset of the movement it becomes apparent" / "is not usually visible in the EEG recording of a single trial" | Wikipedia BP / Wikipedia ERP |
| 4 | 何百回分もの記録を重ねて平均した | ✓ | "average of 512 movements" / "average from 400 movements" / "Brain potentials in the EEG are the result of averaging." | worldneurologyonline |
| 4 | 平均すると雑音は打ち消し合い、毎回に共通する形だけが浮かび上がる | ✓（平均化そのもののしくみ。この論文だけの主張ではない） | "causing random brain activity to be averaged out and the relevant waveform to remain" / 平均は "the averaging process must be triggered by the movement or action itself" | Wikipedia ERP / worldneurologyonline |
| 5・6 | 実際に動くより前から、ゆっくり変化していく（上がっていく）信号が見つかった | ✓ | "a negative electrical cortical potential consistently preceded human voluntary movement" / "started already 1½ to 1¼ seconds prior to the movement or action" / "a slowly increasing ramp-up of negativity was recorded" | worldneurologyonline |
| 5 | 動く準備をしているように見えたので、準備電位と名づけられた | ✓ | "named it the Bereitschaftspotential (BP) or readiness potential." / "The BP is the electrophysiological sign of planning, preparation, and initiation of volitional acts." | worldneurologyonline / garfield |
| 6 | 図：平らな線がだんだん上がり、「動いた！」の縦線に達する | ✓ | "a slowly increasing ramp-up of negativity" / "Negativity culminated at movement onset"（前回の確認で引用したもの） | worldneurologyonline |
| 9 | 出典: Kornhuber & Deecke (1965)、題名、Pflügers Archiv 284, 1–17、doi:10.1007/BF00412364 | ✓ | Volume 284, Issue 1, Pages 1–17, 1965, "Hirnpotentialänderungen bei Willkürbewegungen und passiven Bewegungen des Menschen: Bereitschaftspotential und reafferente Potentiale" | Crossref |
| 9 | 自由意志の研究には今も反論や別の解釈がある | ✓ | "These studies have provoked widespread debate." | Wikipedia BP |

（照合の対象外にしたもの: 場面1・7・8は問いかけと次回の予告で、場面2は前の話の振り返り。どれもこの論文についての事実の主張ではない。図の「上がる」は、陰性の電位を上向きに描いたもので、資料の "ramp-up of negativity" と合っている。場面4の平均化の説明は脳波の平均化一般のしくみで、論文より強いことは言っていない。）

### 直すべき所
なし。任意の補足として、「上がる」の正体は陰性（マイナス）方向への電位の変化だと、注記で添えてもよい。

### 数字の根拠
```json
[{"scene": 4, "claim": "何百回分もの記録を重ねて平均した", "quote": "average of 512 movements ... average from 400 movements", "source": "https://worldneurologyonline.com/article/experiments-readiness-action-50th-anniversary-bereitschaftspotential/"}]
```

VERDICT: PASS
