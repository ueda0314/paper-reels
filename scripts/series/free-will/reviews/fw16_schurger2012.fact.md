<!-- transcript: 4e66ee09b5f0 -->
### 読んだ資料
- https://pmc.ncbi.nlm.nih.gov/articles/PMC3479453 （PMC 全文。今回は WebFetch で2回読み、要旨・結果・方法から、平均の取り方、実際の脳波データとの比較、課題の動作を確かめた）
- https://api.crossref.org/works/10.1073/pnas.1210467109 （書誌情報と要旨。前回のチェックで読んだ資料。変わっていない書誌の項目だけ、その引用を使った）
- 注: curl での PMC と Europe PMC への直接アクセスはプロキシに断られた（403）。本文は WebFetch で読めた。

### 主張ごとの照合
| 場面 | 台本の主張 | 判定 | 根拠（資料の原文の引用） | 資料 |
|---|---|---|---|---|
| 1 | リベット実験の見え方を大きく変えた論文 | ✓ | "Here we present a different interpretation of the premovement buildup." / "According to our model, this conclusion is unfounded." | PMC |
| 2 | 人が好きなタイミングで指を動かすと、その前からゆっくり上がる脳波（準備電位）が出る | ✓ | "A gradual buildup of neuronal activity known as the “readiness potential” reliably precedes voluntary self-initiated movements" / 課題: "a button press made with the thumb of the dominant hand" / "make one single abrupt flexion of the thumb at an unspecified time" | PMC |
| 2 | 準備電位は、何十回分もの記録を動いた瞬間でそろえて平均したもの | ✓ | "the RP appears in the average over many data epochs time locked to movement onset" / "in the average time locked to movement onset" / 試行数: "Subjects completed 50 trials of the classic Libet task" | PMC |
| 2 | 脳が先に決めている証拠と言われてきた | ✓ | "suggested that the objective neural events in the brain that cause movement precede the urge to move by 300 ms or more." / "Such demonstrations have had an unrivaled influence on the prevailing view that movement is initiated preconsciously" | PMC |
| 3 | 著者はシュルガーら | ✓ | Authors: Aaron Schurger, Jacobo D. Sitt, Stanislas Dehaene | Crossref |
| 3 | 脳の活動はいつも小さくランダムにゆらいでいる、というモデル | ✓ | "a decision threshold applied to autocorrelated noise—in this case the output of a leaky stochastic accumulator" / "spontaneous subthreshold fluctuations in neuronal activity" | PMC |
| 3 | ゆらぎが積み重なって一線を超えたときに動きが起きる、というモデル | ✓ | "the precise moment at which the decision threshold is crossed leading to movement is largely determined by spontaneous subthreshold fluctuations in neuronal activity." / "We used a leaky stochastic accumulator to model the neural decision of “when” to move" | PMC |
| 3 | 実際の脳波の記録とも比べた | ✓ | "Our model accounts for the behavioral and electroencephalography data recorded from human subjects performing the task" / "we then attempted to fit the shape of the early part of the empirical RP" / "We then analyzed the behavioral and EEG data from the interruptus experiment." | PMC |
| 4 | しきい値を超えたら動き出す | ✓ | "the precise moment at which the decision threshold is crossed leading to movement" | PMC |
| 5 | しきい値を超えた瞬間でそろえて平均すると、直前は上がり坂なので、ゆっくり上がる準備電位のように見える | ✓ | "the average over all of the fluctuating time series produced by the model, time-locked to threshold crossing" / "Time locking to movement onset ensures that these fluctuations appear in the average as a gradual exponential-looking increase in neuronal activity." / "A backward selection bias (only epochs ending with an actual movement are subject to analysis) ensures that the spontaneous fluctuations that contributed to the threshold crossing are recovered in the average" | PMC |
| 6 | 準備電位は脳が先に決めていた証拠とは限らない。一つの説明として有力 | ✓ | "although our study demonstrates that the readiness potential *could* reflect non–goal-directed (spontaneous) neural activity ... it does not prove that this possibility is in fact the case." / "validated our model by fitting the shape of the RP" | PMC |
| 6 | 自由意志がある、と証明されたわけではない | ✓ | "it does not prove that this possibility is in fact the case."（論文は自由意志の存在を主張していない） | PMC |
| 8 | Schurger, Sitt, Dehaene (2012). PNAS 109(42), E2904–E2913. doi:10.1073/pnas.1210467109 | ✓ | "Proc Natl Acad Sci U S A. 2012 Aug 6;109(42):E2904–E2913. doi: 10.1073/pnas.1210467109" | PMC / Crossref |

補足:
- 場面2の画面「復習 ▶ 第15話」は前の話の振り返りなので照合しない。
- 「何十回分」について。論文の言い方は "many data epochs" で、人の記録は1人あたり "50 trials" の Libet 課題。「何十回分」は数として合っている。
- 論文より強い言い方は見つからなかった。場面6の「とは限らない」「有力」「証明されたわけでもない」は、論文の "could" / "does not prove" と同じ強さ。

### 直すべき所
なし

### 数字の根拠
```json
[{"scene": 2, "claim": "準備電位は何十回分もの記録をそろえて平均したもの", "quote": "the RP appears in the average over many data epochs time locked to movement onset / Subjects completed 50 trials of the classic Libet task", "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3479453"}, {"scene": 5, "claim": "何十回分の記録を、線を超えた瞬間でそろえて重ねる", "quote": "the average over all of the fluctuating time series produced by the model, time-locked to threshold crossing / Subjects completed 50 trials of the classic Libet task", "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3479453"}, {"scene": 8, "claim": "PNAS 109(42), E2904–E2913, 2012年", "quote": "Proc Natl Acad Sci U S A. 2012 Aug 6;109(42):E2904–E2913. doi: 10.1073/pnas.1210467109", "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3479453"}]
```

VERDICT: PASS
