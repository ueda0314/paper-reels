<!-- transcript: 6936181b63ac -->
### 読んだ資料
- https://www.homepages.ucl.ac.uk/~uctytho/dfwCompatFrankfurt.htm : 論文本文の Web 転載（WebFetch で読めた。curl は proxy で拒否）。OCR の誤りがあり、Black が介入する条件を述べた一文は「So he woits until Jones4.」で途切れている。頁番号はない。
- https://core.ac.uk/download/30650727.pdf : Garry Young の論文原稿。Frankfurt (1969, p.835) の Black/Jones の箇所を原文のまま引用しており、転載で欠けていた部分をここで補った。
- https://api.crossref.org/works/10.2307/2023833 : 書誌情報のみ（著者・題名・誌名・巻66・号23・開始頁829・1969年）。
- https://stafforini.com/works/frankfurt-1969-alternate-possibilities-moral/ : 書誌情報のみ（pp. 829–839）。
- WebSearch の結果（https://www.princeton.edu/news/2023/08/01/harry-frankfurt-renowned-moral-philosopher-gentle-spirit-and-surprise-new-york ）: 記事の題名だけを見た。本文は読んでいない。「哲学者」という肩書きの確認にだけ使った。

### 主張ごとの照合
| 場面 | 台本の主張 | 判定 | 根拠（資料の原文の引用） | 資料 |
|---|---|---|---|---|
| 3 | 当時は、責任を問うには別の行動もできた可能性が必要だと考えられていた | ✓ | "A dominant role in nearly all recent inquiries into the free-will problem has been played by a principle" / "This principle states that a person is morally responsible for what he has done only if he could have done otherwise." / "It has generally seemed so overwhelmingly plausible"（このため、一部の哲学者はこの原理を a priori な真理と呼んだ、と続く） | UCL 転載 |
| 4 | 1969年、フランクファートが思考実験を考えた | ✓ | "Frankfurt, H. (1969). Alternate Possibilities and Moral Responsibility." / Crossref の published year: 1969 | core.ac.uk、Crossref |
| 4 | フランクファートは哲学者 | ✓ | "Harry Frankfurt, renowned moral philosopher"（検索結果の記事題名） | princeton.edu（検索結果） |
| 4 | 別の誰かが見張っていて、本人が望みと違う方に決めそうになったら、望みどおりにさせるつもりでいる | ✓ | "Suppose someone Black, let us say — wants Jones4 to perform a certain action." / "So he waits until Jones is about to make up his mind what to do, and does nothing unless it is clear to him that Jones is going to decide to do something other than what he wants him to do." / "Black takes effective steps to ensure that Jones decides to do, and that he does do, what he wants him to do." | UCL 転載、core.ac.uk（p.835 の引用） |
| 4 | 脳を直接操作してでも | ✓ | "Or let Black manipulate the minute processes of Jones4's brain and nervous system in some more direct way."（論文が挙げる手段の1つ） | UCL 転載 |
| 4 | 手を挙げる場面は動画が付けたたとえ | ✓（台本自身が「たとえます」と断っており、論文についての主張ではない） | "wants Jones4 to perform a certain action"（論文では特定の行動としか言っていない） | UCL 転載 |
| 5 | 本人は自分から決め、見張る人は何もしていない | ✓ | "Now suppose that Black never has to show his hand because Jones4, for reasons of his own, decides to perform." | UCL 転載 |
| 6 | どちらの道でも結果は同じで、ほかの結果はない | ✓ | "He has no alternative but to do what Black wants him to do." | UCL 転載 |
| 7 | ほかにできなくても、自分で決めたのだから責任はある、とフランクファートは考えた | ✓（「言えそうです」で、論文より強く言ってはいない） | "It would be quite unreasonable to excuse Jones4 for his action." / "A person may well be morally responsible for what he has done even though he could not have done otherwise." / "But the principle of alternate possibilities is false." | UCL 転載 |
| 8 | 次の動画で同じ哲学者の答えを紹介する | 対象外（シリーズの予告で、この論文についての主張ではない） | — | — |
| 9 | Frankfurt H.G. (1969), The Journal of Philosophy 66(23) | ✓ | Crossref: author "Harry G. Frankfurt", container-title "The Journal of Philosophy", volume "66", issue "23", page "829", year 1969 | Crossref |
| 9 | 題名 Alternate Possibilities and Moral Responsibility、doi:10.2307/2023833 | ✓ | Crossref の title: "Alternate Possibilities and Moral Responsibility"（DOI 10.2307/2023833 で解決） | Crossref |
| 9 | 頁 829–839 | ✓ | "Journal of Philosophy, vol. 66, no. 23, 1969, pp. 829–839" / "The Journal of Philosophy, 66(23), 829-839" | stafforini.com、core.ac.uk |

### 直すべき所
なし。

（参考：場面4の「脳を直接操作して」は、論文では "Or let Black manipulate ..." という形で、手段の1つとして出てくる。台本の「操作してでも」という言い方は、手段をこれ1つに限ってはいないので、そのままでよい。）

### 数字の根拠
```json
[
  {"scene": 9, "claim": "巻66", "quote": "volume: 66 (Crossref); \"Journal of Philosophy, vol. 66, no. 23, 1969, pp. 829–839\"", "source": "https://api.crossref.org/works/10.2307/2023833"},
  {"scene": 9, "claim": "号23", "quote": "issue: 23 (Crossref); \"Journal of Philosophy, vol. 66, no. 23, 1969, pp. 829–839\"", "source": "https://api.crossref.org/works/10.2307/2023833"},
  {"scene": 9, "claim": "頁829–839", "quote": "Journal of Philosophy, vol. 66, no. 23, 1969, pp. 829–839", "source": "https://stafforini.com/works/frankfurt-1969-alternate-possibilities-moral/"},
  {"scene": 9, "claim": "doi:10.2307/2023833", "quote": "title: Alternate Possibilities and Moral Responsibility; author: Harry G. Frankfurt (record for DOI 10.2307/2023833)", "source": "https://api.crossref.org/works/10.2307/2023833"}
]
```

VERDICT: PASS
