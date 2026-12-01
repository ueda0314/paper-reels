<!-- transcript: d0b68c5fa581 -->
### 読んだ資料
- https://klab.tch.harvard.edu/publications/PDFs/gk2630.pdf （著者研究室が公開している論文PDF。今回 WebFetch で2回読み、要旨・課題の説明・結果・考察の該当文を確認。読み取りツールの都合で長い文は途中までしか引用できなかったため、要旨の文の後半（"with accuracy greater than 80% already 700ms prior to subjects' awareness"）は、前回の報告の原文引用を使い、今回の取得で中身（80%超・700 ms前）が同じであることを確かめた）
- https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2012.00056/full （Lages & Jaworska 2012。Soon et al. 2008 を要約した二次資料。今回 WebFetch で読み、該当文を確認。本文も読めた）

### 主張ごとの照合
| 場面 | 台本の主張 | 判定 | 根拠（資料の原文の引用） | 資料 |
|---|---|---|---|---|
| 1 | （問いかけだけで、事実の主張はない） | ✓ | 主張なし | - |
| 2 | 第13話の研究では、脳の画像から最大10秒前に選択の手がかりが読めた | ✓ | "In both studies the activation patterns in FPC occurred up to 10–12 s before participants reported their conscious decisions."（Soon et al. 2008 は fMRI 研究: "We closely replicated the study by Soon et al. (2008) ... but without monitoring fMRI brain activity"） | Frontiers（二次資料） |
| 3 | 2011年、フリードたちの研究 | ✓ | "Neuron 69, 548–562, February 10, 2011" | klab PDF |
| 3 | てんかんの治療のために脳に電極を入れている患者さんの協力を得た | ✓ | "We studied 12 subjects with pharmacologically intractable epilepsy implanted with depth electrodes" | klab PDF |
| 4 | 電極で1つ1つのニューロンの活動を直接記録した（図: 脳に電極が刺さっている） | ✓ | "We recorded the activity of 1019 neurons while twelve subjects performed self-initiated finger movement." | klab PDF |
| 5 | 画面の時計の針を見ながら好きなときに指を動かし、動こうと思った瞬間の針の位置をあとで答える | ✓ | "Subjects were presented with an analog clock depicted on a laptop and were instructed to fixate at the center (Figure 1A)."; press the key whenever they "felt the urge to do so"; subjects were asked to move "the clock handle back to the spot where it had been" | klab PDF |
| 6 | 運動に関わる場所（SMA）のニューロンの活動から、動こうと思うよりおよそ0.7秒前に、動くタイミングを予測できた | ✓ | "A population of 256 SMA neurons is sufficient to predict in single trials the impending decision to move with accuracy greater than 80% already 700ms prior to subjects' awareness" | klab PDF |
| 6 | いつ動くかを、1回ごとに、8割を超える精度で当てられた | ✓ | "predict in single trials the impending decision to move with accuracy greater than 80%" | klab PDF |
| 6 | 前回は脳の画像、今回は細胞1つ1つの記録 | ✓ | Soon 2008 は fMRI（"activation patterns in FPC"）。今回は "We recorded the activity of 1019 neurons" | Frontiers / klab PDF |
| 7 | この実験では、意図を自覚する前から、ニューロンは活動を強めたり弱めたり、少しずつ変え始めていた（と考えられる） | ✓ | "The first was a progressive increase in the average firing rate commencing well before W" / "a progressive decrease in the average firing rate with a similar temporal profile" | klab PDF |
| 8 | 少なくともこれらの実験では脳が先に動いていた。ただ、それで自由意志がないとまでは言えない | ✓ | "This increase of firing rate commences about 700 ms before W"。限定した言い方で、論文の "Although it remains unclear whether the emergence of volition is causally related to the neuronal changes described" と合っており、論文より強く言っていない | klab PDF |
| 9 | 出典: Fried I., Mukamel R., Kreiman G. (2011). Internally Generated Preactivation of Single Neurons in Human Medial Frontal Cortex Predicts Volition. Neuron 69, 548–562. doi:10.1016/j.neuron.2010.11.045 | ✓ | "Neuron 69, 548–562, February 10, 2011"; "DOI 10.1016/j.neuron.2010.11.045" | klab PDF |
| 9 | 自由意志の研究には今も反論や別の解釈がある | ✓ | "The scientific, philosophical, and societal implications of these findings remain open for debate." | klab PDF |

前回 ✗ だった「時計の上を回る点」の場面は今回の台本から削除されており、時計の説明は場面5の「針」（clock handle）だけになったので、論文と合っている。

### 直すべき所
なし

### 数字の根拠
```json
[
  {"scene": 2, "claim": "最大10秒前に選択の手がかりが読めた（第13話の研究）", "quote": "In both studies the activation patterns in FPC occurred up to 10–12 s before participants reported their conscious decisions.", "source": "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2012.00056/full"},
  {"scene": 6, "claim": "動こうと思うより、およそ0.7秒前に予測できた", "quote": "A population of 256 SMA neurons is sufficient to predict in single trials the impending decision to move with accuracy greater than 80% already 700ms prior to subjects' awareness", "source": "https://klab.tch.harvard.edu/publications/PDFs/gk2630.pdf"},
  {"scene": 6, "claim": "1回ごとに8割を超える精度で当てられた", "quote": "predict in single trials the impending decision to move with accuracy greater than 80%", "source": "https://klab.tch.harvard.edu/publications/PDFs/gk2630.pdf"},
  {"scene": 9, "claim": "Neuron 69, 548–562", "quote": "Neuron 69, 548–562, February 10, 2011", "source": "https://klab.tch.harvard.edu/publications/PDFs/gk2630.pdf"}
]
```

VERDICT: PASS
