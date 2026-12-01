<!-- transcript: 62b5f3bfedb9 -->
### 読んだ資料
- https://www.quantenphilosophie.de/docu/LC3_FW_Trevena_Miller_2010.pdf （論文PDFの全文。今回 WebFetch で読み直し、場面2・6 の新しい言い回しに関わる箇所を原文で確かめた。curl では proxy に拒否されたが WebFetch で取得できた）
- https://api.crossref.org/works/10.1016/j.concog.2009.08.006 （書誌情報だけ。前回の報告の照合を使った。今回は取り直していない）
- https://api.philpapers.org/rec/TREBPB （要旨。前回の報告の引用を使った。今回は取り直していない）

### 主張ごとの照合
| 場面 | 台本の主張 | 判定 | 根拠（資料の原文の引用） | 資料 |
|---|---|---|---|---|
| 2 | 準備電位は動く少し前に上がり、自分で決めたと感じるより前に上がる | ✓ | "the onset of this negativity preceded the time at which participants reported having decided to move" | 論文PDF |
| 2 | そのため、脳が先に決めている証拠と言われてきた | ✓ | 題名 "Evidence against unconscious movement initiation"、結論 "Libet's results do not provide evidence that voluntary movements are initiated unconsciously." （この解釈を論文が反論の的にしている） | 論文PDF / PhilPapers |
| 3 | 2010年、トレヴェナとミラーの実験 | ✓ | "Consciousness and Cognition 19 (2010) 447–456" | 論文PDF / Crossref |
| 3 | 音が鳴ったら、キーを押すか押さないかを、その場で決めてもらった | ✓ | "Please try not to decide in advance what you will do," / 実験2 "just wait for the tone and then decide." / 反応は [z] か [/] のキーを tap | 論文PDF |
| 4 | 準備電位が「動く」の決定なら、動くときにだけ現れるはず、という論理 | ✓ | Libet らの前提 "that they assumed was a specific reflection of preparation to make a voluntary movement"、"we found no evidence of this predicted difference" | 論文PDF |
| 5 | 動かないと決めたときにも、準備電位は出ていた | ✓ | "mean amplitudes were significantly negative before the tone in all three conditions" / "the preceding negativity was no greater when participants moved than when they did not move" | 論文PDF / PhilPapers |
| 6 | 音が鳴る前の脳波を比べると、押した時と押さなかった時で目立った違いはなかった | ✓ | "mean amplitudes were calculated over the 1000 ms before the tone" / "the preceding negativity was no greater when participants moved than when they did not move" (F(1, 20) = 0.19, p > .5) | 論文PDF |
| 6 | それはまだ押すかどうか決める前の脳波だった | ✓ | 参加者には音の後で決めるよう指示した："Please try not to decide in advance what you will do," / "just wait for the tone and then decide." | 論文PDF |
| 6 | 図：平らな線が上がっていき「音が鳴った」の縦線に届く。線は2本（動く・動かない）で、どちらも同じ | ✓ | 両方の条件で音の前に陰性電位あり（"significantly negative before the tone in all three conditions"）、差なし（"no greater ... than when they did not move"）。図は音の時点で終わるので、音の後に動いた試行だけ LRP が出たこととも食い違わない | 論文PDF |
| 7 | 準備電位は決定ではなく、注意や構え（「よーい」）かもしれない（断定していない） | ✓ | "ongoing involvement with the task, possibly associated with sustained attention or effort" / "perhaps anticipation of the tone" | 論文PDF |
| 8 | リベット実験への反論の一つ | ✓ | "We conclude that Libet's results do not provide evidence that voluntary movements are initiated unconsciously." | 論文PDF / PhilPapers |
| 9 | 出典カード：Trevena J., Miller J. (2010). Brain preparation before a voluntary action: Evidence against unconscious movement initiation. Consciousness and Cognition 19, 447–456. doi:10.1016/j.concog.2009.08.006 | ✓ | 前回の Crossref 照合：題名が一致、著者 Judy Trevena, Jeff Miller、Volume 19, Issue 1, Pages 447–456。PDF には "Consciousness and Cognition 19 (2010) 447–456" | Crossref / 論文PDF |

言いすぎていないか：場面7は「かもしれない」で、論文の "possibly" "perhaps" に合っている。場面1は問いかけの形。場面6の「目立った違いはなかった」は、有意差なし（p > .5）の言い方として妥当。

### 直すべき所
なし。

（直さなくてもよい点：場面6の「決める前の脳波**なのに**、どちらでも同じだった」は、意外な結果のように聞こえる。決める前なら同じになるのが当たり前とも取れる。論文が言いたい要点は、決める前でも、そして動かない試行でも、陰性電位が出ていたことだ。たとえば「まだ決める前なのに、どちらでも同じように上がっていた」とすれば、論理がすっきりする。事実の食い違いはない。）

### 数字の根拠
```json
[{"scene": 9, "claim": "Consciousness and Cognition 19巻, 447–456ページ", "quote": "Consciousness and Cognition 19 (2010) 447–456", "source": "https://www.quantenphilosophie.de/docu/LC3_FW_Trevena_Miller_2010.pdf"}]
```

VERDICT: PASS
