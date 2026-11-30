<!-- transcript: bc95d3c3fb4c -->
### 読んだ資料
- https://api.crossref.org/works/10.1073/pnas.1210467109 （書誌情報と要旨）
- https://pmc.ncbi.nlm.nih.gov/articles/PMC3479453 （PMC 全文。要旨・序論・考察を読んだ）

### 主張ごとの照合
| 場面 | 台本の主張 | 判定 | 根拠（資料の原文の引用） | 資料 |
|---|---|---|---|---|
| 1 | リベット実験の見え方を大きく変えた論文 | ✓ | "Here we present a different interpretation of the premovement buildup." / "According to our model, this conclusion is unfounded." | PMC |
| 2 | 自発的な動きの前に、ゆっくり上がる脳波（準備電位）が出る | ✓ | "A gradual buildup of neuronal activity known as the “readiness potential” reliably precedes voluntary self-initiated movements" | PMC |
| 2 | 動かそうと思うより前から出て、脳が先に決めている証拠とされてきた | ✓ | "suggested that the objective neural events in the brain that cause movement precede the urge to move by 300 ms or more." / "Such demonstrations have had an unrivaled influence on the prevailing view that movement is initiated preconsciously" | PMC |
| 2 | 前回（第15話）は「動かないと決めても出る」という反論を紹介した | 対象外 | 前話の内容の振り返りで、本論文についての主張ではないため照合の対象外 | — |
| 3 | 著者はシュルガーら | ✓ | Authors: Aaron Schurger, Jacobo D. Sitt, Stanislas Dehaene | Crossref |
| 3 | 脳の活動はいつも小さくランダムにゆらいでいる、というモデル | ✓ | "a decision threshold applied to autocorrelated noise—in this case the output of a leaky stochastic accumulator" / "spontaneous subthreshold fluctuations in neuronal activity" | PMC |
| 3–4 | ゆらぎが積み重なって、しきい値を超えたときに動きが起きる | ✓ | "the precise moment at which the decision threshold is crossed leading to movement is largely determined by spontaneous subthreshold fluctuations in neuronal activity." / "We used a leaky stochastic accumulator to model the neural decision of “when” to move" | PMC |
| 5 | 動いた瞬間からさかのぼって平均すると、ゆっくり上がる準備電位のように見える | ✓ | "Time locking to movement onset ensures that these fluctuations appear in the average as a gradual exponential-looking increase in neuronal activity." / "A backward selection bias (only epochs ending with an actual movement are subject to analysis) ensures that the spontaneous fluctuations that contributed to the threshold crossing are recovered in the average" | PMC |
| 6 | 準備電位は、脳が先に決めていた証拠とは限らない（有力な一つの説明であって証明ではない） | ✓ | "although our study demonstrates that the readiness potential *could* reflect non–goal-directed (spontaneous) neural activity ... it does not prove that this possibility is in fact the case." | PMC |
| 6 | 自由意志がある、と証明されたわけではない | ✓ | 同上 "it does not prove that this possibility is in fact the case."（論文は自由意志の存在を主張していない。言及は "and even its relevance to “free will”" のみ） | PMC |
| 8 | Schurger, Sitt, Dehaene (2012). PNAS 109(42), E2904–E2913. doi:10.1073/pnas.1210467109 | ✓ | "Proc Natl Acad Sci U S A. 2012 Aug 6;109(42):E2904–E2913. doi: 10.1073/pnas.1210467109" | PMC / Crossref |

論文より強い言い方は見当たらない。場面6は「とは限らない」「証明されたわけでもない」と控えめで、論文の "could" / "does not prove" と合っている。

### 直すべき所
なし（場面2の第15話の振り返りは、本論文の照合の対象外）。

### 数字の根拠
```json
[{"scene": 8, "claim": "PNAS 109(42), E2904–E2913, 2012年", "quote": "Proc Natl Acad Sci U S A. 2012 Aug 6;109(42):E2904–E2913. doi: 10.1073/pnas.1210467109", "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3479453"}]
```

VERDICT: PASS
