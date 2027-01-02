# 裏どり: 暗号に聞こえる声（Remez et al. 1981）

読んだ資料: 元の論文の本文。Haskins Laboratories の研究報告書に「Science, in press」として載ったもの（報告書 p.67〜77、表1あり）。掲載版の Science のページそのものは未確認。
https://files.eric.ed.gov/fulltext/ED197416.pdf

| 場面 | 主張 | 判定 | 原文 | 場所 |
|---|---|---|---|---|
| exp | 何も教えずに聞かせた | ✓ | listeners were asked simply to report their spontaneous impressions of the stimuli, having been told nothing in advance of the nature of the sounds | 条件A、p.70 |
| made | もとは人が話した英語の文 | ✓ | The sentence, "Where were you a year ago?" was spoken by an adult male talker | 刺激、p.67 |
| made | 高さの動く3本の電子音に置きかえた | ✓ | Three time-varying sinusoids were then generated to match the LPC-derived center frequencies and amplitudes of the first three formants | 刺激、p.67〜 |
| result | SF映画の効果音・コンピュータの音 | ✓ | Science fiction sounds (5), Computer bleeps (5)（複数回答可） | 表1 S1、p.71 |
| result | 18人中2人が文を言い当てた | ✓ | groups of eighteen listeners each ／ two listeners in the three-tone condition responded that they heard the sentence | p.70 |
| end | 答えを知ると聞こえ方が変わる | ✓ | listeners were very confident that they recognized the intended sentence（文を先に教えた条件C、3本の音） | p.72 |
| キャプション | 教えられた人では多くが聞き取れた／まったく聞こえない人もいた | ✓ | a large number of subjects can identify the sentence in Conditions S1 and S2 ／ ten others reported that they could hear no sentence at all | 条件B、p.72 |

言い方の注意: 条件A の人は書き取りをしていない（自由回答）。「書き取れた」ではなく「言い当てた」。Hillenbrand et al. (2011) の紹介は「transcribed」と書いているが、原文に合わせた。条件C は「文がわかるか」の自己申告で、同じ人の前後の比較ではない。
言わないこと: 「誰も言葉と気づかなかった」（「人の話し声」3件などがある）、「二度と元の音には戻れない」。
日本語: NTT イリュージョンフォーラムに日本語の正弦波音声のデモがある（4本の音）。日本語で人数を調べた研究は見つかっていない。この動画の音の聞こえ方は、人の耳で確認が必要。

動画の音: `sws.py`。play1 / play2 / play3 は同じ音。文は実験の英語の文の日本語訳。
