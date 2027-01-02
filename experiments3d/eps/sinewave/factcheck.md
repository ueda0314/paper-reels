# 裏どり: 暗号に聞こえる声（Remez et al. 1981）

**元の論文（Science 212, 947–950）の本文は未読。** 下は後の論文・書籍での紹介との照合。原著が読めたら、人数と聞こえ方を照合し直すこと。

- H = Hillenbrand, Clark & Baer (2011) JASA 129(6) 3991–4000, Introduction https://pmc.ncbi.nlm.nih.gov/articles/PMC3135151
- P = Pinker, The Language Instinct 第6章 https://faculty.washington.edu/losterho/pinker_Chapter6.pdf
- D = Davis et al. (2005) JEP:General https://www.mrc-cbu.cam.ac.uk/personal/matt.davis/pubs/davis_et_al_JEPG_2005.pdf

| 場面 | 主張 | 判定 | 原文 | 資料 |
|---|---|---|---|---|
| exp | 何も教えずに聞かせた | ✓（二次） | 特別な教示なしで自発的な印象をたずねた（要約で確認） | H |
| made | もとは人が話した英語の文 | ✓（二次） | using a single sinewave sentence ("Where were you a year ago?") | H |
| made | 3本の電子音に置きかえた | ✓（二次） | synthesized three simultaneous wavering tones | P |
| result | SF映画の効果音・コンピュータの音 | ✓（二次） | "science fiction sounds" or "computer bleeps." | P |
| result | 18人中2人が正しく書き取れた | ✓（二次） | two of the 18 subjects not only heard the stimulus as speech but also transcribed the sentence accurately | H |
| end | 答えを知ると聞こえ方が変わる | ✓ | is similarly affected by information concerning the content of the distorted sentence（サイン波音声について、p.236） | D |
| キャプション | 教えると聞き取れる人が増えた | ✓（二次） | Intelligibility improved considerably when listeners were instructed to hear the signals as speech | H |

食い違い: Cvengros (2011, 修士論文) は「31人中5人が話し声に似ていると答え、うち2人が文を当てた」と書く。「2人」は同じだが母数が違う。査読論文の H を採った。
言わないこと: 「誰も言葉と気づかなかった」（H では半数近くが speech-like と答えた）、「二度と元の音には戻れない」（言葉と音は同時に聞こえうる。Remez et al. 2001）。
日本語: NTT イリュージョンフォーラムに日本語の正弦波音声のデモがある（4本の音）。日本語で人数を調べた研究は見つかっていない。この動画の音の聞こえ方は、人の耳で確認が必要。

動画の音: `sws.py`。play1 / play2 / play3 は同じ音。文は実験の英語の文の日本語訳。
