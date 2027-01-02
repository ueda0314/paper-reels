# 裏どり: せきで消えた音（Warren 1970）

読んだ資料: 本文PDF（MIT の授業ページ、UC Berkeley のページ）。ページの抜き出しで2回読み、主な引用が一致することを確認。PDF の画面そのものは直接見ていない。
https://web.mit.edu/9.35/www/archives/2020/auditory/papers/Warren_PhonemicRestoration.pdf
https://linguistics.berkeley.edu/~kjohnson/readings/Warren_1970%20copy.pdf

| 場面 | 主張 | 判定 | 原文 | 場所 |
|---|---|---|---|---|
| exp | 文の途中にせきを入れ、場所を当ててもらった | ✓ | after listening to a cough occurring somewhere in a sentence, they would be given a typewritten statement ／ they could circle the exact position at which the cough occurred | 本文（手続き） |
| exp | 英語の文をテープで再生 | ✓ | The stimulus was a tape recording of the sentence | 本文 |
| cut | せきのところは音を消してあった | ✓ | with a 120-msec section deleted and replaced with a recorded cough of the same duration | 本文 |
| cut | 消したのは legislatures の最初の s | ✓ | The speech sound removed … was the first "s" in the word "legislatures" | 本文 |
| predict | 「音は全部あったか」をたずねた | ✓（言い換え） | they would be asked whether or not the cough replaced completely the circled sounds | 本文（手続き） |
| result | 20人中19人が「全部あった」 | ✓ | 20 undergraduate psychology students were tested ／ Nineteen subjects reported that all speech sounds were present | 本文（結果） |
| zero | せきの場所を正しく言えた人は0人 | ✓ | No subject identified correctly the position of the cough | 本文（結果） |
| end | 足りない音を脳が足す | ✓（言い換え） | 要旨: せきなどが音を完全に置き換えると、聞き手はその音が聞こえたと思う（英語の原文は要約で確認） | 要旨 |
| 出典カード | 無音なら欠けた場所に気づく | ✓ | If silence replaces a speech sound, the gap is correctly localized and the absence of the speech sound detected. | 要旨 |

注意: 聞いた人は、せきが鳴ることを先に知らされていた。「気づかなかった」のは、せきではなく、音が欠けていること。残りの1人は「足りない」と答えたが、違う音を選んだ。無音の条件の人数は書かれていない（確かめられなかった）ので、動画では言わない。
限定条件: Samuel (1981) J Exp Psychol Gen 110, 474–494（消す音の種類で大きく変わる／「全部あった」と答えやすくなる判断のかたより）。キャプションに入れた。

動画の仕掛け（listen / gap / back）は論文の内容ではない。文は `stim.py` で作り、「ロ」を 3.776〜3.907 秒の間、完全に消している（無音版で確認）。せきは合成音。
