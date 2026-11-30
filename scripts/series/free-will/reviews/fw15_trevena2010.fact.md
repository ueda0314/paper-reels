<!-- transcript: a31fc846c8d1 -->
### 読んだ資料
- https://www.quantenphilosophie.de/docu/LC3_FW_Trevena_Miller_2010.pdf （論文PDFの全文を読めた。要旨・方法・結果・考察・図の説明）
- https://api.crossref.org/works/10.1016/j.concog.2009.08.006 （書誌情報だけ。要旨は載っていなかった）
- https://api.openalex.org/works/doi:10.1016/j.concog.2009.08.006 （書誌情報だけ。要旨は null）
- https://api.philpapers.org/rec/TREBPB （要旨）
- PubMed・ScienceDirect・doi.org の転送先は、ブラウザ確認やエラーで読めなかった。

### 主張ごとの照合
| 場面 | 台本の主張 | 判定 | 根拠（資料の原文の引用） | 資料 |
|---|---|---|---|---|
| 3 | 2010年、トレヴェナとミラーの実験 | ✓ | "Consciousness and Cognition 19 (2010) 447–456" | 論文PDF / Crossref |
| 3 | 音が鳴ったら、キーを押すか押さないかを、その場で決めてもらった | ✓ | 参加者は "only when they heard a temporally-unpredictable tone" のときに決め、反応は [z] か [/] のキーを軽く叩く（tap）こと。実験2の指示は "just wait for the tone and then decide." | 論文PDF |
| 4 | 準備電位が「動く」の決定なら、動くときにだけ（動くときに大きく）出るはず、という論理 | ✓ | 論文はリベットらの前提を "that they assumed was a specific reflection of preparation to make a voluntary movement" と書き、その予測どおりの差が出るかを調べた（"we found no evidence of this predicted difference"） | 論文PDF |
| 5 | 動かないと決めたときにも、準備電位は同じように現れた | ✓ | "There was no evidence of stronger electrophysiological signs before a decision to move than before a decision not to move." / "the preceding negativity was no greater when participants moved than when they did not move" | 論文PDF / PhilPapers |
| 6 | 押すと決めたときも押さないと決めたときも、脳波（音の前の陰性電位、Cz）は同じように変化した。図は音が鳴る時点まで | ✓（注意あり） | "or even whether or not a movement occurred, F(1, 20) = 0.19, p > .5)" / 図の説明 "Time 0 indicates the onset of the tone." ただし音の後の LRP は動いた試行で差があった（"LRP was significantly positive after the tone for movement trials"） | 論文PDF |
| 7 | 準備電位は決定ではなく、注意や構えかもしれない（断定せず「かも」） | ✓ | "represents some ongoing involvement with the task, possibly associated with sustained attention or effort" / "it may instead simply develop as a consequence of some ongoing attention to or involvement with a task" / 音への予期にも触れる "perhaps anticipation of the tone" | 論文PDF |
| 8 | リベット実験への反論の一つ | ✓ | "We conclude that Libet's results do not provide evidence that voluntary movements are initiated unconsciously." | 論文PDF / PhilPapers |
| 9 | 出典カード：Trevena J., Miller J. (2010). Brain preparation before a voluntary action: Evidence against unconscious movement initiation. Consciousness and Cognition 19, 447–456. doi:10.1016/j.concog.2009.08.006 | ✓ | Crossref：題名一致、著者 Judy Trevena, Jeff Miller、Volume 19, Issue 1, Pages 447–456、印刷版 2010-03 | Crossref |

強く言いすぎていないか：場面7は「かもしれない」と控えめで、論文の "possibly" "may" に合っている。場面1は問いかけの形で、断定していない。

### 直すべき所
なし。

（直さなくてよいが、より正確にするなら：場面6の「脳波は同じように変化」は、音が鳴る前の陰性電位の話。音の後は、動いた試行でだけ LRP が出ている。図が音の時点で終わっているので、今のままでも食い違いはない。「音が鳴る前の脳波は」とすれば、もっとはっきりする。）

### 数字の根拠
```json
[{"scene": 9, "claim": "Consciousness and Cognition 19巻, 447–456ページ", "quote": "Consciousness and Cognition 19 (2010) 447–456", "source": "https://www.quantenphilosophie.de/docu/LC3_FW_Trevena_Miller_2010.pdf"}]
```

VERDICT: PASS
