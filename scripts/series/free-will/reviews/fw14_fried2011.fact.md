<!-- transcript: 90e0c2110fd8 -->
### 読んだ資料
- https://klab.tch.harvard.edu/publications/PDFs/gk2630.pdf （著者研究室が公開している論文PDF。WebFetch で要旨と本文の一部（方法・結果・考察）を読めた。curl ではプロキシに拒否された）
- https://pubmed.ncbi.nlm.nih.gov/18408715/ （第13話の Soon et al. 2008 を確かめるために開いたが、reCAPTCHA の画面だけで中身は読めなかった）
- https://www.nature.com/articles/nn.2112 （同じく Soon et al. 2008。取得に失敗し、読めなかった）
- https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2012.00056/full （Lages & Jaworska 2012, Frontiers in Psychology 3:56。本文を読めた。Soon et al. 2008 を要約している二次資料）

### 主張ごとの照合
| 場面 | 台本の主張 | 判定 | 根拠（資料の原文の引用） | 資料 |
|---|---|---|---|---|
| 2 | （第13話の復習）脳の画像から、最大10秒前に選択の手がかりが読めた研究がある | ✓ | "the activation patterns in FPC occurred up to 10–12 s before participants reported their conscious decisions."（Soon et al. 2008 の要約。二次資料。「本人が決めたと報告する時点より前」の意味で、「最大10秒」はこの記述の範囲内） | https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2012.00056/full |
| 3 | 2011年の研究。フリードたちが行った | ✓ | "Neuron 69, 548–562, February 10, 2011"; Authors: Itzhak Fried, Roy Mukamel, and Gabriel Kreiman | klab PDF |
| 3 | てんかんの治療のために脳に電極を入れている患者さんの協力を得た | ✓ | "We studied 12 subjects with pharmacologically intractable epilepsy implanted with depth electrodes" | klab PDF |
| 4 | 電極で1つ1つの神経細胞（ニューロン）の活動を直接記録した | ✓ | "We recorded the activity of 1019 neurons while twelve subjects performed self-initiated finger movement." | klab PDF |
| 5 | 好きなときに指を動かし、時計の針を見て、動こうと思った瞬間の位置を答える | ✓ | "Subjects were presented with an analog clock depicted on a laptop"; asked to press a key "whenever they 'felt the urge to do so'"; "subjects were asked to indicate where the clock handle had been when they first felt the urge to move." | klab PDF |
| 6 | 運動に関わる場所（SMA）のニューロンの活動から、動こうと思うよりおよそ0.7秒前に、動くタイミングを予測できた | ✓ | "A population of 256 SMA neurons is sufficient to predict in single trials the impending decision to move ... already 700ms prior to subjects' awareness" | klab PDF |
| 6 | 1回ごとの試行で、8割を超える精度で当てられた | ✓ | "predict in single trials the impending decision to move with accuracy greater than 80%" | klab PDF |
| 7 | 意図を自覚する前から、ニューロンは活動を強めたり弱めたり、少しずつ変え始めていた（と考えられる） | ✓ | "a progressive increase in the average firing rate commencing well before W" / "a progressive decrease in the average firing rate with a similar temporal profile" | klab PDF |
| 8 | 少なくともこれらの実験では、脳が先に動いていた（言い過ぎでないか） | ✓ | "This increase of firing rate commences about 700 ms before W"。「この実験では」と限定しており、論文の "it remains unclear whether the emergence of volition is causally related to the neuronal changes described" とも矛盾しない。「証明」などの強い言い方はない | klab PDF |
| 9 | 出典: Fried I., Mukamel R., Kreiman G. (2011). Neuron 69, 548–562. doi:10.1016/j.neuron.2010.11.045 | ✓ | "Neuron 69, 548–562, February 10, 2011"; "10.1016/j.neuron.2010.11.045" | klab PDF |
| 9 | 自由意志の研究には今も反論や別の解釈がある | ✓ | implications "remain open for debate" | klab PDF |

### 直すべき所
なし（場面2は二次資料 Lages & Jaworska 2012 で確かめた。なお同論文は、Soon 2008 の予測精度が約60%で、批判もあることを書いている。第13話でその点に触れていれば十分）

### 数字の根拠
```json
[
  {"scene": 2, "claim": "最大10秒前に選択の手がかりが読めた（第13話の研究）", "quote": "the activation patterns in FPC occurred up to 10–12 s before participants reported their conscious decisions.", "source": "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2012.00056/full"},
  {"scene": 6, "claim": "動こうと思うより、およそ0.7秒前に予測できた", "quote": "A population of 256 SMA neurons is sufficient to predict in single trials the impending decision to move with accuracy greater than 80% already 700ms prior to subjects' awareness", "source": "https://klab.tch.harvard.edu/publications/PDFs/gk2630.pdf"},
  {"scene": 6, "claim": "1回ごとの試行で8割を超える精度で当てられた", "quote": "predict in single trials the impending decision to move with accuracy greater than 80%", "source": "https://klab.tch.harvard.edu/publications/PDFs/gk2630.pdf"},
  {"scene": 9, "claim": "Neuron 69, 548–562", "quote": "Neuron 69, 548–562, February 10, 2011", "source": "https://klab.tch.harvard.edu/publications/PDFs/gk2630.pdf"}
]
```

VERDICT: PASS
