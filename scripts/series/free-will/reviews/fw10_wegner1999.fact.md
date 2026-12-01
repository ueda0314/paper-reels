<!-- transcript: 982010ae8399 -->
### 読んだ資料
- https://philarchive.org/archive/WEGAMC : Wegner & Wheatley (1999) の本文。要旨、理論、I Spy 実験の方法と結果、考察を読めた（WebFetch で読んだ。curl はプロキシに拒否された）。
- https://api.crossref.org/works/10.1037/0003-066X.54.7.480 : 書誌情報だけ（題名、著者、誌名、巻号、ページ、年）。WebFetch で読んだ。

### 主張ごとの照合
| 場面 | 台本の主張 | 判定 | 根拠（資料の原文の引用） | 資料 |
|---|---|---|---|---|
| 1 | 「自分がやった」という感覚は、脳が作り出した錯覚かもしれない（「かもしれない」と弱めて言っている） | ✓ | "The experience of willing an act arises from interpreting one's thought as the cause of the act." | philarchive |
| 3 | 考えが浮かび、その直後に行動が起きると、自分がやったと感じる、とウェグナーは考えた | ✓ | "The thought should occur before the action, be consistent with the action, and not be accompanied by other potential causes." / "Thought that occurs too far in advance of an action is not likely to be seen as the cause of it" | philarchive |
| 4 | 2人で1つのマウスに一緒に手を乗せて動かし、画面上の絵の上で止める | ✓ | "On the table between them was a 12-centimeter square board, mounted atop a computer mouse." / "the pair were to stop moving the mouse every 30 seconds or so." | philarchive |
| 4 | 参加者はヘッドホンで、白鳥などの絵の名前を聞く | ✓ | "they would hear music and words through headphones during the experiment" / "The words served to prime thoughts about items on the screen for the participant (e.g., \"swan\")." | philarchive |
| 4 | 相手は仕掛け人で、何回かはその絵の上でこっそり止めていた | ✓ | "[the confederate] heard neither words nor music, but instead heard instructions to make particular movements at particular times." / "For four of the trials, the confederate was instructed to move to an object on the screen." | philarchive |
| 5 | 止める直前にその絵の名前を聞いた参加者は、自分が止めたと感じやすくなった | ✓ | "there was an increased experience of intention when the thought was primed 1-5 seconds before the forced action." | philarchive |
| 6 | 実際に止めたのは相手なのに、自分が止めたように感じやすかった | ✓ | "there was a tendency overall for participants to perceive the forced stops as intended (M = 52%, SD = 23.95)" / "increased experience of intention when the thought was primed 1-5 seconds before the forced action" | philarchive |
| 7 | 「見かけの心的因果」とは、そう見えるだけの、自分が原因だという感覚 | ✓ | "the perception of an apparent causal sequence relating one's conscious thought to one's action" | philarchive |
| 7 | 意志の感覚は、考えと行動のタイミングから推測されたもの、というのがこの説（「反論もあります」は論文についての主張ではなく、一般的な注意書き） | ✓ | "The experience of willing an act arises from interpreting one's thought as the cause of the act." / the experience "may also depend on the timely occurrence of thought prior to action." | philarchive |
| 9 | 出典は Wegner D.M., Wheatley T. (1999). Apparent mental causation: Sources of the experience of will. American Psychologist 54, 480–492. doi:10.1037/0003-066X.54.7.480 | ✓ | Title: "Apparent mental causation: Sources of the experience of will." Authors: Daniel M. Wegner, Thalia Wheatley; "American Psychologist"; Volume 54; Issue 7; Page "480-492"; 1999（本文1ページ目にも "Vol. 54. No.7, 480-492" と "July 1999 • American Psychologist"） | Crossref, philarchive |

注: 場面2（第9話の復習）と場面8（次回予告）は、この論文についての主張ではないので照合していない。言い方が論文より強すぎる所はなかった。「錯覚かもしれません」「感じやすく」「推測？」と、どれも弱めて言っている。

### 直すべき所
なし

### 数字の根拠
```json
[{"scene": 4, "claim": "2人で1つのマウスを動かす", "quote": "On the table between them was a 12-centimeter square board, mounted atop a computer mouse. ... the pair were to stop moving the mouse every 30 seconds or so.", "source": "https://philarchive.org/archive/WEGAMC"},
 {"scene": 9, "claim": "American Psychologist 54巻", "quote": "Vol. 54. No.7, 480-492", "source": "https://api.crossref.org/works/10.1037/0003-066X.54.7.480"},
 {"scene": 9, "claim": "ページは480–492", "quote": "Page: 480-492", "source": "https://api.crossref.org/works/10.1037/0003-066X.54.7.480"}]
```

VERDICT: PASS
