<!-- transcript: 4f49a05ea4c9 -->
### 読んだ資料
- https://link.springer.com/doi/10.1007/s002210050722 （Springer の論文ページ。要旨のみ。本文は読めていない）
- https://api.crossref.org/works/10.1007/s002210050722 （書誌情報のみ）
- https://api.openalex.org/works/doi:10.1007/s002210050722 （書誌情報のみ。abstract_inverted_index は null）
- https://courses.cs.tau.ac.il/~hezy/Vision%20Seminar/haggard%20free%20will.pdf （Haggard & Libet 2001, J. Consciousness Studies 8(11) の本文。1999年論文をハガード本人が要約し、リベットが反論している文献。2次資料として本文を読めた）

### 主張ごとの照合
| 場面 | 台本の主張 | 判定 | 根拠（資料の原文の引用） | 資料 |
|---|---|---|---|---|
| 1, 9 | 1999年、ハガードとアイマーの論文（Exp Brain Res 126, 128–133） | ✓ | Crossref: "On the relation between brain potentials and the awareness of voluntary movements", P. Haggard, Martin Eimer, Experimental Brain Research 126(1), 128-133, published 1999-04-15 | Crossref / OpenAlex |
| 1 | リベットが測った脳波が「決めた合図」だったのかに疑問を投げた | ✓ | "ruling out the RP as a cause of our awareness of movement intiation." | Springer 要旨 |
| 2 | （背景）リベット実験では準備電位が動こうと思うより先に始まっていた | ✓ | "This is around 350 ms after the onset of type II RPs, and around 500 ms after the onset of type I RPs." | Haggard & Libet 2001 |
| 2 | 思った時刻は時計を見て自分で報告する | ✓ | "Libet and colleagues asked subjects to fixate a small clock hand, which rotated once every 2.56 s." / "Subjects then reported the position of the clock at which they first became aware of the will to move." | Haggard & Libet 2001 |
| 3 | リベットの方法をくり返した | ✓ | "We investigated the relation between neural events and the perceived time of voluntary actions ... using the method of Libet." | Springer 要旨 |
| 3, 4 | どちらの手を動かすかもその場で自由に選ぶ | ✓ | "a free movement condition, in which subjects chose whether to respond with the left or the right index finger on each trial." | Springer 要旨 |
| 5 | 全体的な準備の脳波（RP）と、左右の手に特有の脳波（LRP）を分けて調べた | ✓ | "We next calculated both the readiness potential (RP) and lateralised readiness potential (LRP) for trials with early and late times of awareness." / LRP: "an increasing shift towards the hemisphere contralateral to the hand that will make the forthcoming action." | Springer 要旨 / Haggard & Libet 2001 |
| 6 | 何十回もくり返して比べた | ✓ | "in a series of 40 trials they did 20 with the left hand and 20 with the right." | Haggard & Libet 2001（リベットの記述） |
| 6 | 思うのが早かった回ほど、どちらの手かの脳波も早く出た | ✓ | "the LRP occurred significantly earlier on trials with early awareness than on trials with late awareness" ／ "we classified each subject's trials according to whether the W judgement was early or late relative to that subject's median W value." | Springer 要旨 / Haggard & Libet 2001 |
| 6 | 全体の準備の脳波（RP）は思った時刻とそろって動いていなかった | ✓ | "The RP tended to occur later on trials with early awareness of movement initiation than on trials with late awareness" / "we found RP onset did not covary with W judgements." | Springer 要旨 / Haggard & Libet 2001 |
| 7 | 一緒に動いたのはどっちの手かの方だけ → 準備電位＝決定とは言い切れない | ✓ | "ruling out the RP as a cause of our awareness of movement intiation." / "suggesting that the processes underlying the LRP may cause our awareness of movement initiation." / "we concluded that conscious intentions were related to specific rather than general preparation for action." | Springer 要旨 / Haggard & Libet 2001 |

補足（判定は変えない）:
- 場面6「早かった回ほど」: 実際は中央値で「早い回／遅い回」の2群に分けた比較で、連続的な相関を調べたわけではない。「早かった回のほうが」とするとより正確。
- 場面7の「言い切れない」は、論文の "ruling out" より弱い言い方なので、言い過ぎではない。
- リベットはこの RP 解析に反論している（Haggard & Libet 2001）。出典カードの「反論や別の解釈があります」の注記で触れられている。

### 直すべき所
なし（任意: 場面6「早かった回ほど」→「早かった回のほうが」）

### 数字の根拠
```json
[{"scene": 2, "claim": "準備電位が動こうと思うより先に始まる（リベット実験）", "quote": "This is around 350 ms after the onset of type II RPs, and around 500 ms after the onset of type I RPs.", "source": "https://courses.cs.tau.ac.il/~hezy/Vision%20Seminar/haggard%20free%20will.pdf"}, {"scene": 6, "claim": "何十回もくり返して比べた", "quote": "in a series of 40 trials they did 20 with the left hand and 20 with the right.", "source": "https://courses.cs.tau.ac.il/~hezy/Vision%20Seminar/haggard%20free%20will.pdf"}, {"scene": 9, "claim": "Experimental Brain Research 126, 128–133 (1999)", "quote": "Experimental Brain Research, Volume 126, Issue 1, Pages 128-133, published 1999-04-15", "source": "https://api.crossref.org/works/10.1007/s002210050722"}]
```

VERDICT: PASS
