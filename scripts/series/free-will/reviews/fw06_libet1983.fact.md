<!-- transcript: e7a38165da83 -->
### 読んだ資料
- https://api.openalex.org/works/doi:10.1093/brain/106.3.623 ：書誌情報と要旨（abstract_inverted_index から復元したもの）を読んだ。
- https://academic.oup.com/brain/article-abstract/106/3/623/271932 ：出版社のページ。要旨だけ読めた（本文は購読者向けPDFのみ）。
- https://api.crossref.org/works/10.1093/brain/106.3.623 ：書誌情報だけ（著者・巻号・ページ・年）。要旨は載っていなかった。
- https://training.incf.org/sites/default/files/2023-05/Libet%20-%20Time%20of%20Conscious%20Intention%20to%20Act.pdf ：論文の本文（Brain 106:623–642、要約・方法・結果・考察を含む）をスキャンしてOCRにかけたPDF。本文を読めた。OCRの誤りが少しある（例: "ISO ms" は 150 ms のこと）。
- https://klab.tch.harvard.edu/publications/PDFs/gk8141.pdf ：Triggiani ら (2023) Neuroscience and Biobehavioral Reviews 151 のレビュー。場面8の「今も反論がある」を確かめるために読んだ（本文）。
- PubMed（https://pubmed.ncbi.nlm.nih.gov/?term=10.1093/brain/106.3.623）と Semantic Scholar の API、PMC6024487 は取得できず、読めていない。

### 主張ごとの照合
| 場面 | 台本の主張 | 判定 | 根拠（資料の原文の引用） | 資料 |
|---|---|---|---|---|
| 1 | 脳は本人が決めるより先に動き出していたかもしれない、という実験がある | ✓ | "cerebral initiation of a spontaneous, freely voluntary act can begin unconsciously" | OUP要旨 / 本文PDF |
| 2 | 準備電位は、体を動かす前に頭につけた電極で測れる脳の信号 | ✓ | "scalp-recorded slow negative potential shift"（RPの説明） | 本文PDF |
| 3 | 参加者は好きなときに手首を動かした | ✓ | "the quick, abrupt flexion of the fingers and/or the wrist of his right hand" / "at any time thereafter when he felt like doing so" | 本文PDF |
| 3 | 動かそうと思った瞬間を、速く回る時計の針の位置で報告した | ✓ | "this motion simulated a sweep secondhand of a clock but each revolution was completed in 2.56 rather than 60 s." / "Reports of W time depended upon the subject's recall of the spatial 'clock-position' of a revolving spot" | 本文PDF / OUP要旨 |
| 4 | 時計の点がぐるぐる回り、動こうと思った瞬間に点がどこにあったかを覚えておく | ✓ | "recall of the spatial 'clock-position' of a revolving spot" / "at the time of his initial awareness of wanting or intending to move." | OUP要旨 / 本文PDF |
| 5 | 準備電位が始まった時刻と、本人が動こうと思った時刻を比べた | ✓ | "In series with type II RPs, onset of the main negative shift in each RP preceded ... the corresponding mean W value" | OUP要旨 |
| 6 | 準備電位の始まりは動く0.55秒前 | ✓（補足あり） | "the main negative (MN) shift with average onset about - 550 ms"（時刻は筋電図のゼロ時点、つまり筋肉が動き出した時点が基準。これは「自然に動いた」と報告された type II の試行群での値） | 本文PDF |
| 6 | 動こうと思ったのは0.2秒前 | ✓ | "The average of all such mean Ws was about -200 ms" / "was invariably in advance of or negative to the EMG zero time." | 本文PDF |
| 6 | 準備電位のほうがおよそ0.35秒先に始まっていた | ✓ | "the corresponding mean W value by an average of about 350 ms" | OUP要旨 |
| 7 | 順番は 準備電位（−0.55秒）→ 動こうと思う（−0.2秒）→ 動く（0秒） | ✓ | "average onset about - 550 ms" / "The average of all such mean Ws was about -200 ms" | 本文PDF |
| 8 | 行動を始めているのは無意識の脳なのではないか（問いかけの形） | ✓ | "cerebral initiation of a spontaneous, freely voluntary act can begin unconsciously" | OUP要旨 |
| 8 | 大きな論争を呼び、この解釈には今も反論がある | ✓ | "However, their interpretation is still widely debated." / "This interpretation has been vigorously challenged." | Triggiani ら 2023 |
| 9 | 次の動画でリベット自身の答えを紹介する（予告） | ✓ | "There could be a conscious 'veto' that aborts the performance"（リベットが考察で自分の答えを書いていることの裏づけ） | 本文PDF |
| 10 | 出典: Libet, Gleason, Wright, Pearl (1983) Brain 106, 623–642, doi:10.1093/brain/106.3.623 | ✓ | Crossref: authors Benjamin Libet, Curtis A. Gleason, Elwood W. Wright, Dennis K. Pearl; Brain 106(3), 623–642, 1983 | Crossref / OpenAlex |

補足:
- 論文より強く言っていないか: 台本は「かもしれない」「なのではないか」と控えめに言い、反論があることも書いている。論文の "can begin unconsciously" より強くは言っていない。
- 場面6の −550 ms は、本人が「自然に、気まぐれに動いた」と報告した type II の試行群での値。前もって動きを計画したことがあった type I の試行群では、準備電位は動こうと思った瞬間（W）より平均約800ミリ秒前に始まっている（要旨: "onset of RP preceded W by an average of about 800 ms"）。言い直さなくても事実とは食い違わないが、もっと正確にしたければ「自然に動いたとき」を足せばよい。
- 基準の「0秒」は、厳密には筋電図で筋肉の活動が始まった時点（EMG zero time）。「動く」と言ってもよい程度の単純化。
- 原題には副題 "The Unconscious Initiation of a Freely Voluntary Act" がある（Crossref）。出典カードの題名は主題だけだが、誤りではない。

### 直すべき所
なし

### 数字の根拠
```json
[{"scene": 6, "claim": "準備電位の始まりは動く0.55秒前", "quote": "the main negative (MN) shift with average onset about - 550 ms", "source": "https://training.incf.org/sites/default/files/2023-05/Libet%20-%20Time%20of%20Conscious%20Intention%20to%20Act.pdf"}, {"scene": 6, "claim": "動こうと思ったのは0.2秒前", "quote": "The average of all such mean Ws was about -200 ms", "source": "https://training.incf.org/sites/default/files/2023-05/Libet%20-%20Time%20of%20Conscious%20Intention%20to%20Act.pdf"}, {"scene": 6, "claim": "準備電位はおよそ0.35秒先", "quote": "the corresponding mean W value by an average of about 350 ms", "source": "https://academic.oup.com/brain/article-abstract/106/3/623/271932"}, {"scene": 7, "claim": "準備電位 -0.55秒 → 動こうと思う -0.2秒 → 動く 0秒", "quote": "average onset about - 550 ms ... The average of all such mean Ws was about -200 ms", "source": "https://training.incf.org/sites/default/files/2023-05/Libet%20-%20Time%20of%20Conscious%20Intention%20to%20Act.pdf"}]
```

VERDICT: PASS
