<!-- transcript: 196c384fa9cf -->
### 読んだ資料
- https://api.openalex.org/works/doi:10.1073/pnas.1513569112 （書誌情報：著者、誌名、巻 113、号 4、1080–1085頁、オンライン公開 2015年12月14日。ここで読めたのは書誌情報と要旨の要約だけ）
- https://pmc.ncbi.nlm.nih.gov/articles/PMC4743787/ （PMC の全文。要旨、序論、方法、考察、参考文献を読んだ。号の発行日は 2016年1月26日）
- https://www.pnas.org/doi/10.1073/pnas.1513569112 は取得に失敗したため、読めていない。

### 主張ごとの照合
| 場面 | 台本の主張 | 判定 | 根拠（資料の原文の引用） | 資料 |
|---|---|---|---|---|
| 2 | リベットの説（準備電位が出たあとでも意識が止められる＝拒否）を第7話の復習として紹介 | ✓ | "This has been referred to as a "veto" (13)." / ref 13: "Libet B. Unconscious cerebral initiative and the role of conscious will in voluntary action. Behav Brain Sci. 1985" / "The RP was found to precede the self-reported time of the "'decision' to act"" | PMC |
| 3 | 2016年、シュルツェ・クラフトたちの実験 | ✓ | 著者 "Matthias Schultze-Kraft … John-Dylan Haynes"、PNAS 113(4)、号の発行日 2016年1月26日（オンライン公開は2015年12月14日） | OpenAlex, PMC |
| 3 | 脳波をリアルタイムで読むコンピューターと対決するゲーム | ✓ | "win a "duel" against a brain–computer interface"; "movement predictions were made in real time by the BCI"; "Every 10 ms, a feature vector was constructed from the immediately preceding 1,200 ms of EEG data" | PMC |
| 4 | 好きなときにペダルを踏む | ✓ | 被験者は右足でペダルを踏み、停止信号が出ていない限り "at any time" に踏めた（PMC 全文の課題説明） | PMC |
| 4 | 赤信号が出たら踏むのをやめる | ✓ | 停止信号は "the circle turning red" | PMC |
| 4 | 準備電位を検知すると赤信号を出す | ✓ | "a brain–computer interface (BCI) that had been trained to detect their RPs in real time and to emit stop signals"（方法の詳細では、分類器の出力が閾値を超えると停止信号を出す。40% の試行は信号を出さない silent trial） | PMC |
| 5 | 止められるかどうかは信号が出るタイミング次第 | ✓ | "Cancellation of movements was possible if stop signals occurred earlier than 200 ms before movement onset" | PMC |
| 6 | 準備電位が始まった後でも、間に合えば止められた | ✓ | "subjects can still veto a movement even after the onset of the RP." | PMC |
| 7 | 動き出す約0.2秒前を過ぎると止められない | ✓ | "If the stop signal occurs later than 200 ms before EMG onset, the subject cannot avoid moving." | PMC |
| 7 | これを「引き返せない点」と呼ぶ | ✓ | "the time around 200 ms before movement onset constitutes a point of no return" | PMC |
| 9 | 出典：Schultze-Kraft M. et al. (2016). The point of no return in vetoing self-initiated movements. PNAS 113(4), 1080–1085. doi:10.1073/pnas.1513569112 | ✓ | Title "The point of no return in vetoing self-initiated movements"; Volume 113, Issue 4, pages 1080–1085 | OpenAlex |

言いすぎがないかも確認した。台本は「止めることができました」「止められませんでした」と言い、論文も "Our data suggest…" や "Cancellation of movements was possible…" と書いているので、論文より強い言い方にはなっていない。

### 直すべき所
なし。
（気になる点が1つある。論文が「準備電位を検知する」と書いているのは要旨の要約で、方法の詳細では、分類器の出力が閾値を超えたときに停止信号を出す仕組み。台本の簡略化の範囲内なので、直さなくてよい。）

### 数字の根拠
```json
[{"scene": 7, "claim": "動き出す約0.2秒前を過ぎると止められない", "quote": "Cancellation of movements was possible if stop signals occurred earlier than 200 ms before movement onset", "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC4743787/"},
 {"scene": 9, "claim": "PNAS 113(4), 1080–1085", "quote": "Volume 113, Issue 4, pages 1080–1085", "source": "https://api.openalex.org/works/doi:10.1073/pnas.1513569112"}]
```

VERDICT: PASS
