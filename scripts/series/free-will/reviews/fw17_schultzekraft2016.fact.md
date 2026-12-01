<!-- transcript: 252a177e11f5 -->
### 読んだ資料
- https://pmc.ncbi.nlm.nih.gov/articles/PMC4743787/ （PMC の全文。この確認の中で WebFetch で2回読んだ。要旨、Significance、序論、方法、結果、考察を確認した。ヘッダーの記載は "Issue date 2016 Jan 26"、オンライン公開は 2015 Dec 14。今回の再判定では取得し直さず、その時の引用を使った）
- https://api.openalex.org/works/doi:10.1073/pnas.1513569112 （書誌情報。前回の報告の引用を再利用し、今回は取得していない）
- curl での PMC と Europe PMC の取得はプロキシに 403 で拒否されたため、読めていない。

### 主張ごとの照合
| 場面 | 台本の主張 | 判定 | 根拠（資料の原文の引用） | 資料 |
|---|---|---|---|---|
| 2 | リベットの説：準備電位が出たあとでも止められる（拒否） | ✓ | "One important question is whether a person can still exert a veto by inhibiting the movement after onset of the RP"（ref. 13 = Libet 1985）/ "The RP was found to precede the self-reported time of the "'decision' to act"" | PMC |
| 3 | 2016年、シュルツェ・クラフトたちの実験 | ✓ | "Issue date 2016 Jan 26"; 著者 "Matthias Schultze-Kraft …" | PMC, OpenAlex |
| 3 | 脳波をリアルタイムで読むコンピューターと対決するゲーム。動こうとするのを先回りして読み取り、止めようとする | ✓ | "We tested whether subjects can win a "duel" against a brain–computer interface designed to predict…" / "a brain–computer interface (BCI) that had been trained to detect their RPs in real time and to emit stop signals" | PMC |
| 4 | 好きなときにペダルを踏む | ✓ | "they were allowed to press the button with their right foot at any time." | PMC |
| 4 | 赤信号が出たら踏むのをやめる | ✓ | "they could press the button at any time, unless the stop signal—indicated by the circle turning red—was shown." | PMC |
| 4 | 準備電位を検知すると赤信号を出す | ✓ | "trained to detect their RPs in real time and to emit stop signals" / "Whenever the classifier output crossed a threshold, this was considered a prediction" | PMC |
| 5 | 赤信号が早ければ止められ、動く直前だと間に合わない | ✓ | "Cancellation of movements was possible if stop signals occurred earlier than 200 ms before movement onset" | PMC |
| 6 | 準備電位が始まった後でも、間に合えば止められた | ✓ | "Our data suggest that subjects can still veto a movement even after the onset of the RP." | PMC |
| 7 | 動き出す約0.2秒前を過ぎると止められない | ✓ | "until a point of no return was reached around 200 ms before movement onset" | PMC |
| 7 | これを「引き返せない点」と呼ぶ | ✓ | "the veto has to occur before a point of no return is reached" | PMC |
| 8 | 意識のブレーキはあるかもしれない（断定せず） | ✓ | "Our findings suggest that subjects can exert a "veto" even after onset of this preparatory process."（論文も suggest 止まり） | PMC |
| 8 | 動く0.2秒ほど前に締め切りがある | ✓ | "the veto has to occur before a point of no return is reached" / "until a point of no return was reached around 200 ms before movement onset" | PMC |
| 8 | 意識が止めたと言い切れるかは、まだ議論がある | ✓ | "Note that the original interpretation of the veto was dualistic, whereas in our case veto is meant akin to "cancellation."" / "The possibility of a veto has played an important role in the debate about free will" | PMC |
| 9 | ここまでの実験はどれも、どうでもいい選択 | ✓（本論文の範囲） | 本論文の課題は任意のタイミングでペダルを踏むだけ："they were allowed to press the button with their right foot at any time."（シリーズの他の実験は対象外） | PMC |
| 10 | 出典：Schultze-Kraft M. et al. (2016). The point of no return in vetoing self-initiated movements. PNAS 113(4), 1080–1085. doi:10.1073/pnas.1513569112／米国科学アカデミー紀要、2016年 | ✓ | Title "The point of no return in vetoing self-initiated movements"; "Volume 113, Issue 4, pages 1080–1085"; "Issue date 2016 Jan 26" | OpenAlex, PMC |

言いすぎの確認：場面6・7は論文の "suggest" や "was possible" と同じ強さで問題なし。場面8の「あるかもしれません」「まだ議論があります」は控えめで、「締め切りがあります」も論文の "point of no return" の言い換えとして正しい。

### 直すべき所
なし。

### 数字の根拠
```json
[{"scene": 7, "claim": "動き出す約0.2秒前を過ぎると止められない", "quote": "Cancellation of movements was possible if stop signals occurred earlier than 200 ms before movement onset", "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC4743787/"},
 {"scene": 8, "claim": "動く0.2秒ほど前に締め切りがある", "quote": "until a point of no return was reached around 200 ms before movement onset", "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC4743787/"},
 {"scene": 10, "claim": "PNAS 113(4), 1080–1085", "quote": "Volume 113, Issue 4, pages 1080–1085", "source": "https://api.openalex.org/works/doi:10.1073/pnas.1513569112"}]
```

VERDICT: PASS
