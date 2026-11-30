<!-- transcript: 60cb592a4de6 -->
### 読んだ資料
- https://link.springer.com/doi/10.1007/s002210050722 （Springer の論文ページ。要旨のみ。本文は読めていない。前回の照合で取得した原文の引用を再利用）
- https://api.crossref.org/works/10.1007/s002210050722 （書誌情報のみ。前回取得分を再利用）
- https://courses.cs.tau.ac.il/~hezy/Vision%20Seminar/haggard%20free%20will.pdf （Haggard & Libet 2001, J. Consciousness Studies 8(11) の本文。1999年論文をハガード本人が要約し、リベットが反論している2次資料。前回取得分の引用を再利用。今回の再取得はプロキシに拒否され（HTTP 403）、読めなかった）
- 今回の新しい web 取得は上記1回の試行のみ（失敗）。今回の台本で変わった言い回し（場面4「その場で」、場面5「動かす手が決まると、その手と反対側の脳で強くなる」、場面6「毎回少しずつ違います」、場面7「決めた時刻と一緒に動くはず」）は、前回すでに得ている原文の引用で判定した。

### 主張ごとの照合
| 場面 | 台本の主張 | 判定 | 根拠（資料の原文の引用） | 資料 |
|---|---|---|---|---|
| 1, 9 | 1999年、ハガードとアイマーの論文（Exp Brain Res 126, 128–133, doi:10.1007/s002210050722） | ✓ | "On the relation between brain potentials and the awareness of voluntary movements", P. Haggard, Martin Eimer, Experimental Brain Research 126(1), 128-133, published 1999-04-15 | Crossref |
| 1 | リベットが測っていた脳波（準備電位）が本当に「決めた合図」だったのか、疑問を投げた | ✓ | "ruling out the RP as a cause of our awareness of movement intiation." | Springer 要旨 |
| 2 | （第6話の復習）準備電位が、動こうと思うより先に始まっていた | ✓ | "This is around 350 ms after the onset of type II RPs, and around 500 ms after the onset of type I RPs." | Haggard & Libet 2001 |
| 2 | 思った時刻は時計を見て自分で報告する | ✓ | "Libet and colleagues asked subjects to fixate a small clock hand, which rotated once every 2.56 s." / "Subjects then reported the position of the clock at which they first became aware of the will to move." | Haggard & Libet 2001 |
| 3 | ハガードとアイマーがリベットの実験（方法）をくり返した | ✓ | "We investigated the relation between neural events and the perceived time of voluntary actions ... using the method of Libet." | Springer 要旨 |
| 3, 4 | どちらの手を動かすかも、その場で（毎回）自由に選ぶ | ✓ | "a free movement condition, in which subjects chose whether to respond with the left or the right index finger on each trial." | Springer 要旨 |
| 5 | 全体の準備の脳波（準備電位, RP）と、右か左かの準備の脳波（LRP）の2つを分けて調べた | ✓ | "We next calculated both the readiness potential (RP) and lateralised readiness potential (LRP) for trials with early and late times of awareness." | Springer 要旨 |
| 5 | 2つめの脳波は、動かす手が決まると、その手と反対側の脳で強くなる | ✓ | "an increasing shift towards the hemisphere contralateral to the hand that will make the forthcoming action." | Haggard & Libet 2001 |
| 6 | 思った時刻は毎回少しずつ違い、早かった回と遅かった回を比べた | ✓ | "we classified each subject's trials according to whether the W judgement was early or late relative to that subject's median W value." / "for trials with early and late times of awareness" | Haggard & Libet 2001 / Springer 要旨 |
| 6 | 右か左かの脳波（LRP）は、思った時刻に合わせて一緒にずれた | ✓ | "the LRP occurred significantly earlier on trials with early awareness than on trials with late awareness" | Springer 要旨 |
| 6 | 準備電位（RP）は一緒にずれなかった | ✓ | "The RP tended to occur later on trials with early awareness of movement initiation than on trials with late awareness" / "we found RP onset did not covary with W judgements." | Springer 要旨 / Haggard & Libet 2001 |
| 7 | 準備電位が「決めた」合図なら決めた時刻と一緒に動くはず → 一緒に動いたのはどっちの手かの方だけ → 準備電位＝決定とは言い切れない | ✓ | "ruling out the RP as a cause of our awareness of movement intiation." / "suggesting that the processes underlying the LRP may cause our awareness of movement initiation." | Springer 要旨 |
| 7 | これで意識が先と決まったわけでもなく、議論は続く | ✓ | Haggard: "we concluded that conscious intentions were related to specific rather than general preparation for action." ＋ 同論文中でリベットがこの解析に反論している（2001年の対談形式の論文そのものが議論の継続を示す） | Haggard & Libet 2001 |

補足（判定は変えない）:
- 場面7の「言い切れない」は論文の "ruling out" より弱い言い方で、言い過ぎではない。「一緒に動くはず」という推論は、要旨が「RP が意識の原因である」可能性を、早い回・遅い回で RP が一緒にずれないことから否定している論理と一致する。
- 場面6「毎回少しずつ違います」は、試行ごとの W 判断を被験者の中央値で早い・遅いに分けた手続きから読み取れる（ばらつきがなければ分けられない）。
- 場面8（心理学編の予告）は本論文についての主張ではないため照合対象外。

### 直すべき所
なし

### 数字の根拠
```json
[{"scene": 9, "claim": "Experimental Brain Research 126, 128–133 (1999), doi:10.1007/s002210050722", "quote": "Experimental Brain Research, Volume 126, Issue 1, Pages 128-133, published 1999-04-15", "source": "https://api.crossref.org/works/10.1007/s002210050722"}]
```

VERDICT: PASS
