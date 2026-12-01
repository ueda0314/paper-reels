<!-- transcript: 3f43cb14bd36 -->
### 読んだ資料
- https://www.yorku.ca/dimock/documents/FrankfurtFreedomoftheWillandtheConceptofaPerson.pdf — 論文本文（The Journal of Philosophy, Vol. 68, No. 1, pp. 5-20）。今回あらためて WebFetch で読み、下の引用（二階の欲求、意志の自由の定義、不本意な中毒者、決定論との関係、責任と自由の区別、書誌）をすべて原文で再確認した。
- https://api.crossref.org/works/10.2307/2024717 — 書誌情報のみ（前回報告で取得。Harry G. Frankfurt / The Journal of Philosophy / 68 / 1 / page 5 / 1971）。今回は再取得していない。

### 主張ごとの照合
| 場面 | 台本の主張 | 判定 | 根拠（資料の原文の引用） | 資料 |
|---|---|---|---|---|
| 2 | 前回の復習「選べなくても責任はある」（第2話の内容の要約。本論文にも同趣旨の記述あり） | ✓ | "He may be morally responsible for having done it even though his will was not free at all." | yorku PDF |
| 3 | フランクファートは、ふつうの欲求の上に、その欲求をどう思うかという一段上の欲求があると考えた | ✓ | "men may also want to have (or not to have) certain desires and motives." / "they are able to form what I shall call 'second-order desires' or 'desires of the second order.'" | yorku PDF |
| 3–4 | 「食べたい」と「食べたいなんて思いたくない」、2つの声が同時にある（お菓子は台本の例え。論文の例は不本意な薬物中毒者） | ✓ | "he wants to take the drug, and he also wants to refrain from taking it." | yorku PDF |
| 5 | 自分が「こっちでいたい」と認めた欲求が実際に自分を動かすこと、それが意志の自由だとフランクファートは考えた | ✓ | "it is the notion of an effective desire-one that moves (or will or would move) a person all the way to action." / "It is in securing the conformity of his will to his second-order volitions, then, that a person exercises freedom of the will." | yorku PDF |
| 6 | 冷静な自分が認めている「やめたい」で我慢できたら自由、手が止まらないなら自由ではない | ✓ | "The unwilling addict identifies himself, however, through the formation of a second-order volition." / "The unwilling addict's will is not free. This is shown by the fact that it is not the will he wants." | yorku PDF |
| 7 | 我慢することまで生まれる前から全部決まっていても、認めた「やめたい」が自分を動かしたなら自由、という考え方（画面「全部決まっていても自由はありうる」） | ✓（「ありうる」は原文の "conceivable" / "might be" の強さに合っている。ナレーション「だから自由だ、という考え方です」も、意志の自由の定義を決定論下に当てはめた論文の帰結の説明として妥当） | "It seems conceivable that it should be causally determined that a person is free to want what he wants to want. If this is conceivable, then it might be causally determined that a person enjoys a free will." | yorku PDF |
| 7 | フランクファート自身、この考えは決定論が正しいかどうかとは関係なさそうだ、と書いている | ✓（「なさそうだ」は "appears to be" に合っている） | "My conception of the freedom of the will appears to be neutral with regard to the problem of determinism." | yorku PDF |
| 9 | Frankfurt H.G. (1971). Freedom of the Will and the Concept of a Person. The Journal of Philosophy 68(1), 5–20. doi:10.2307/2024717 | ✓ | "The Journal of Philosophy, Vol. 68, No. 1 (Jan. 14, 1971), pp. 5-20"; Crossref: Harry G. Frankfurt, volume 68, issue 1, page 5, 1971 | yorku PDF / Crossref |

※ 場面1（導入の問いかけ）と場面8（次回予告：責任は不可能だと主張する哲学者がいる）は本論文についての主張ではないため照合対象外。

### 直すべき所
なし。

### 数字の根拠
```json
[
  {"scene": 3, "claim": "欲求に2つの段（①ふつうの欲求 ②その上の欲求）", "quote": "they are able to form what I shall call 'second-order desires' or 'desires of the second order.'", "source": "https://www.yorku.ca/dimock/documents/FrankfurtFreedomoftheWillandtheConceptofaPerson.pdf"},
  {"scene": 4, "claim": "2つの声が同時に聞こえる（相反する2つの欲求）", "quote": "he wants to take the drug, and he also wants to refrain from taking it.", "source": "https://www.yorku.ca/dimock/documents/FrankfurtFreedomoftheWillandtheConceptofaPerson.pdf"},
  {"scene": 9, "claim": "The Journal of Philosophy 68(1), 5–20", "quote": "The Journal of Philosophy, Vol. 68, No. 1 (Jan. 14, 1971), pp. 5-20", "source": "https://www.yorku.ca/dimock/documents/FrankfurtFreedomoftheWillandtheConceptofaPerson.pdf"},
  {"scene": 9, "claim": "doi:10.2307/2024717（巻68・号1・開始ページ5）", "quote": "Freedom of the Will and the Concept of a Person; Harry G. Frankfurt; The Journal of Philosophy; volume 68; issue 1; page 5; 1971", "source": "https://api.crossref.org/works/10.2307/2024717"}
]
```

VERDICT: PASS
