<!-- transcript: be13f16f7d7d -->
### 読んだ資料
- https://www3.nd.edu/~ghaeffel/Nisbett&Wilson(1977).pdf 論文本文のPDF。WebFetch で先頭10万字（全119,023字の約84%）を読み、要旨と靴下・ナイトガウンの実験の記述を確認した。末尾の約1.9万字は読んでいない。curl での直接取得はプロキシに拒否された（403）。
- https://api.crossref.org/works/10.1037/0033-295X.84.3.231 書誌情報（題名・著者・誌名・巻・号・頁・年）を WebFetch で確認した。要旨は含まれていない。

### 主張ごとの照合
| 場面 | 台本の主張 | 判定 | 根拠（資料の原文の引用） | 資料 |
|---|---|---|---|---|
| 4 | 1977年の論文で、ニスベットとウィルソンが報告した | ✓ | Crossref: "Telling more than we can know: Verbal reports on mental processes." / Richard E. Nisbett, Timothy D. Wilson / 1977 | Crossref |
| 4 | 多くの実験（研究）をまとめた論文である | ✓ | "Evidence is reviewed which suggests that there may be little or no direct introspective access to higher order..." | PDF |
| 4 | 人は自分の行動に影響した本当の要因に気づかないことがある | ✓ | "Subjects are sometimes (a) unaware of the existence of a stimulus that importantly influenced a response, ... and (c) unaware that the stimulus has affected the response." | PDF |
| 5 | 同じ靴下を並べて選んでもらうと、右側のものほど選ばれた | ✓ | "There was a pronounced left-to-right position effect, such that the right-most object in the array was heavily overchosen." / "the right-most stockings being preferred over the left-most by a factor of almost four to one." | PDF |
| 5 | 理由を聞いても、位置のことを言った人は一人もいなかった | ✓ | "When asked about the reasons for their choices, no subject ever mentioned spontaneously the position of the article in the array." | PDF |
| 5 | 位置の影響を直接たずねても、ほとんど全員が否定した | ✓ | "virtually all subjects denied it, usually with a worried glance at the interviewer" | PDF |
| 6 | 聞かれると、もっともらしい理由が出てくるが、本当の理由とは限らない | ✓ | "their reports are based on a priori, implicit causal theories, or judgments about the extent to which a particular stimulus is a plausible cause of a given response." | PDF |
| 7 | 人はもっともらしい理由をその場で作ってしまうことがあるようだ。「自分の心は自分が一番わかる」という感覚は思ったほどあてにならないかもしれない（ぼかした言い方で、論文より強くは言っていない） | ✓ | "there may be little or no direct introspective access to higher order cognitive processes" / "Even when people are completely cognizant of the existence of both stimulus and response, they appear to be unable to report correctly about the effect of the stimulus on the response." | PDF |
| 9 | 出典: Psychological Review 84, 231–259, doi:10.1037/0033-295X.84.3.231 | ✓ | Crossref: Container-title "Psychological Review", Volume "84", Issue "3", Page "231-259", 1977 | Crossref |

場面1〜3と場面8は、問いかけ・シリーズの案内・次回予告で、論文についての事実の主張は含まない。

### 直すべき所
なし。（細かい点: 靴下の実験では、参加者に頼んだのは「どれが一番品質がよいか」を選ぶことだった。台本の「1つ選んでもらう」はこれと矛盾しない。また、場面7の「その場で作る」は論文の "a priori, implicit causal theories" をやさしく言い換えたもので、「ようです」「かもしれません」とぼかしているので許容範囲とした。）

### 数字の根拠
```json
[{"scene": 5, "claim": "理由を聞いても、位置のことを言った人は一人もいなかった（0人）", "quote": "When asked about the reasons for their choices, no subject ever mentioned spontaneously the position of the article in the array.", "source": "https://www3.nd.edu/~ghaeffel/Nisbett&Wilson(1977).pdf"}, {"scene": 5, "claim": "位置の影響を直接たずねても、ほとんど全員が否定した", "quote": "virtually all subjects denied it, usually with a worried glance at the interviewer", "source": "https://www3.nd.edu/~ghaeffel/Nisbett&Wilson(1977).pdf"}, {"scene": 9, "claim": "Psychological Review 84, 231–259", "quote": "Container-title: Psychological Review; Volume: 84; Issue: 3; Page: 231-259", "source": "https://api.crossref.org/works/10.1037/0033-295X.84.3.231"}]
```

VERDICT: PASS
