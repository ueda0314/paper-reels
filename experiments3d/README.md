# 実験紹介 3Dアニメ

1本完結型のリール。冒頭フック（〜10秒）→ 実験を3Dアニメで説明 → 出典カード → アカウント紹介。
Three.js をヘッドレス Chromium で1フレームずつ描画し、ナレーションと効果音を合わせて MP4 にする。
ナレーションは Google Cloud Text-to-Speech（毎月の無料枠の中だけ）を使い、枠が足りないときや鍵が無いときは VOICEVOX（青山龍星）で作る（下の「ナレーションの声」）。

```
eps/<名前>/script.json   台本・出典・効果音のタイミング（出典カードとアカウント紹介は自動で末尾に追加）
                         （読み上げを字幕と変えたいシーンは "yomi" に読みを書く。例: 善きサマリア人 → よきサマリアびと）
eps/<名前>/scene.js      その実験の3Dシーンとカメラ割り
engine.js / engine.html  共通部分（キャラクター、テロップ、字幕、出典カード、背景色）
```

## 台本ルール（書いたら必ずこの順で確認）

構成は「フック → 実験の説明 → 予想 → ところが実際は → 問いかけ」。アッシュ（2026-12）で、予想を既存の場面の書き換えで済ませた結果「ところが実際は」がつながらなくなったため、以下を守る。

1. **予想は、仕掛けを全部説明し終えたあと、結果の直前に置く。** 予想と結果のあいだに別の場面を挟まない。
2. **予想は、結果で測る場面での「その人の行動」として書く。** 一般論にしない。
   - ✕「周りが何と言おうと、答えは変わらないはず」
   - 〇「あなたの番。自分の目では明らかに3番。普通なら3番と答えるはず」
3. **予想の場面では本当の数字を出さない。** 比較用の数字（統制群など）は結果の場面で出す。
4. **予想の行と「ところが実際は」の行だけを続けて読み、「〜するはず。ところが実際は〜」が1つの話としてつながるか確認する。** 見出しに「予想」があるかではなく、文がつながるかで判断する。
5. **構成を後から足すときは、既存の場面を流用せず流れ全体を組み直す。**
6. **正解・不正解は 〇 と × で示し、対象を塗りつぶさない。** 色だけ（赤＝間違い、緑＝正解など）で意味を持たせない。線や物の形そのものが見えるようにする。

```bash
cd experiments3d && npm i && cp ../template/assets/fonts/NotoSansJP.ttf . && pip install budoux   # budoux: 字幕を文節で区切る
docker run -d -p 50021:50021 voicevox/voicevox_engine:cpu-0.26.2
./build.sh libet                       # eps/libet/out/libet.mp4（CPUで15〜25分）
JOBS=4 ./build.sh libet               # 描画を4つ同時に進める（既定は2）
./build.sh libet stills 0,5.5,12       # 指定秒の静止画だけ確認
# 途中で止まったら: RESUME=1 WORKERS=2 WK=0 node shot.js <ep> eps/<ep>/out/frames 30  （描画済みフレームを飛ばす）
```

### 1語ずつの字幕（`capStyle`）

台本に `"capStyle": "pop"` と書くと、字幕を短いまとまりごとに1つずつ、大きく弾ませて出す（「この町では」型など、カットの速い動画向け）。書かなければ今までどおり。
場面に `"capAt": [0, 1.15, …]`（場面の頭からの秒、まとまりの数と同じ個数）を書くと、字幕を声にぴったり合わせられる。

### 会話の場面（`dialog` / `replay`）

ナレーションの代わりに、何人かの声（VOICEVOX）を重ねた場面を作れる。書き方は `dialog.py` の頭にある。見本は `eps/eargorilla`。
`replay` は、前の会話の一部を、声ごとに音量を変えて流し直す（種明かし用）。使った声のクレジットは出典カードに自動で入る。

## ナレーションの声（Google の無料枠 → VOICEVOX）

`tts.py` は動画1本ごとに、頭で1回だけ声を決める（`voice.py`）。途中で声が混ざることはない。

1. Google のキーが無い → VOICEVOX（キーはクラウド環境の「ネットワークシークレット」に入れる。ホスト `texttospeech.googleapis.com`、ヘッダー名 `X-Goog-Api-Key`、プレフィックスは空。環境変数 `GOOGLE_TTS_API_KEY` でも動く）
2. 今月（米国太平洋時間の暦月）Google に送った文字数 ＋ この動画の文字数 が、無料枠の90%以下 → Google（既定 `ja-JP-Wavenet-D`、男性。無料枠 月400万文字）
3. 超える → **その動画から VOICEVOX**。翌月になれば自動で Google に戻る
4. Google がエラーを返したら、その動画は全部 VOICEVOX で作り直す

- 使った文字数は `usage/google-tts/<YYYY-MM>/<slug>-<時刻>.json` に書かれる。**動画と一緒にコミットする**（ほかのスレッドの分は origin/main から読んで合計する）
- 同じ文・同じ声の音声は `eps/<名前>/out/cache/` から再利用するので、作り直しても文字数は増えない
- 出典カードのクレジットは自動で切り替わる。キャプションの「音声: …」の行は `tts.py` が最後に表示する内容に合わせる（Google の声なら消す）
- 声を変える: 台本に `"gvoice": "ja-JP-Neural2-C"` など（無料枠を知っている種類だけ: Standard / Wavenet 月400万、Neural2 / Chirp3-HD / Studio 月100万）。知らない種類は使わない
- 強制: `TTS_ENGINE=voicevox ./build.sh <名前>` / `TTS_ENGINE=google`（枠を見ないので料金に注意）
- VOICEVOX の読みは、聞かなくても文字で確かめられる: `/audio_query?speaker=13&text=…` の返事の `kana`。「1.2人」がイッテンフタリ、「何の音」がナニノオト、「行った」がイッタになりやすい。直すときは台本の場面に `yomi` を書く（字幕は `say` のまま）
- 割合を変える: `GOOGLE_TTS_MARGIN=0.8`
- 同じ請求先アカウントで、このリポジトリ以外から Text-to-Speech を使うと、その分は数えられない。Google Cloud 側でも予算アラート（例: 1円）を付けておく

## 横長（YouTube の長尺）

`script.json` に `"wide": true` を書くと 1920×1080 になる（書かなければ今までどおり縦）。偽手術の横動画（2026-12-11）で作った仕組み。

- `"chapter": "章の名前"` を場面に書くと、次の章まで左上に出る。
- `scene.js` が `panel(id,u,t,s)` を返すと、画面中央に図解パネル（HTML）を出せる。`{html,op,blur,anim}`。
- 縦と同じ場面を使うときも、左右が広いのでカメラは横長用に決め直す。3Dのラベルは画面の 275〜880px の高さに収まるよう自動で寄る。
- `JOBS=4 ./build.sh <名前>` で並列に描く。

## 答えを先に見せない（見出し・図をナレーションに合わせる）

`tts.py` が、音声の息つぎの位置から「その言葉を言い始める時刻」を見積もる（Google の声でも VOICEVOX でも使える。ずれは0.2〜0.3秒ほど）。

- `"at": [null, "逆でした"]` … `head` と同じ並びで、その言葉を言うときに行を出す。`null` は場面の頭。横長では、`at` が無い行に数字があれば自動でその数字に合わせる。
- `"cues": {"rp": "準備電位"}` … `scene.js` で `s.cue.rp`（場面の頭からの秒）として使える。ラベルや棒グラフを出す時刻は、手で秒を書かずにこれを使う。
- 言葉が `say` に無いと `tts.py` が止まる。
- 効果音（`sfx` の `pops` / `buzz` / `thumps` など）の時刻にも、秒のかわりに `cues` の名前を書ける。例: `["wall1","a",0.9]`

## 表紙（サムネイル）

`script.json` に `"thumb"` を書き、完成した動画から表紙を作る。答えを言わない問いかけを大見出しにし、動画の1場面を記録写真風に置く。

```json
"thumb": {"q": ["人助けの話に", "向かう途中", "倒れた人を", "助けるか？"], "t": 20, "band": [560, 1300], "by": "Darley & Batson"}
```

- `q` 大見出し（1行7〜8文字、3〜4行）／ `t` 使う場面の秒数／ `band` 動画から切り出す縦の範囲（任意）／ `by` 著者（任意）

```bash
python3 -I pipeline/thumb.py eps/samaritan/script.json ready/exp_samaritan1973.mp4 ready/exp_samaritan1973.jpg
```

`ready/<slug>.jpg` を動画と一緒に置くと、確認 Issue に表紙が出て、Instagram のリール表紙（`cover_url`）と YouTube のサムネ（`thumbnails.set`）に使われる。
YouTube でサムネを設定できなかったとき（チャンネル未確認など）は、動画の投稿はそのままにして、完了コメントに ⚠️ を付ける。Threads は表紙を指定できない。

## 実験一覧

| 名前 | 実験 | 出典 |
|---|---|---|
| libet | リベットの実験 | Libet et al. (1983) Brain 106(3) 623–642 |
| milgram | ミルグラムの服従実験 | Milgram (1963) J Abnorm Soc Psychol 67(4) 371–378 |
| milgramlong | ミルグラムの服従実験 完全解説（横長・約10分、YouTube用） | Milgram (1963) ／ (1965) ／ (1974) ／ Perry et al. (2020) ／ Burger (2009) ほか |
| pigeon | ハトの「迷信」（反論つき） | Skinner (1948) J Exp Psychol 38(2) 168–172 ／ 反論 Staddon & Simmelhag (1971) Psychol Rev 78(1) 3–43 |
| asch | アッシュの同調実験 | Asch (1956) Psychol Monogr 70(9) 1–70 |
| asch_room | アッシュの同調実験「この部屋では」版（一人称・ブロック人形。asch の作り替え） | Asch (1956) Psychol Monogr 70(9) 1–70 ／ 味方の条件 Asch (1955) Sci Am 193(5) 31–35 |
| hofling | ホフリングの看護師実験 | Hofling et al. (1966) J Nerv Ment Dis 143(2) 171–180 |
| shock | 電気ショックと「考えるだけ」の15分（反論つき） | Wilson et al. (2014) Science 345(6192) 75–77 ／ 反論 Fox et al. (2014) Front Psychol 5, 1427 |
| placebo | 高い偽薬の実験 | Waber et al. (2008) JAMA 299(9) 1016–1017 |
| simons | 道案内中のすり替わり | Simons & Levin (1998) Psychon Bull Rev 5(4) 644–649 |
| simonsq | 道案内中のすり替わり（「不思議な疑問」型の短縮版。最後に動画の中のすり替わりを明かす） | 同上 |
| slowcolor | ゆっくり変わる色（「見ている人が試されていた」型。最後に、壁と服の色も変わっていたと明かす） | Simons, Franconeri & Reimer (2000) Perception 29(10) 1143–1154 |
| gorilla | 見えないゴリラ実験 | Simons & Chabris (1999) Perception 28(9) 1059–1074 ／ Simons (2010) i-Perception 1(1) 3–6 |
| eargorilla | 声のゴリラ（「見ている人が試されていた」型。会話の裏で「私はゴリラ」と言い続け、最後に明かす） | Dalton & Fraenkel (2012) Cognition 124(3) 367–372 |
| sham | 偽の手術（膝の関節鏡手術） | Moseley et al. (2002) N Engl J Med 347(2) 81–88 |
| soon | 脳から決断を予測（リベットの続編） | Soon et al. (2008) Nat Neurosci 11(5) 543–545 |
| stockings | ストッキングの選択 | Nisbett & Wilson (1977) Psychol Rev 84(3) 231–259 |
| coldwater | 冷水とピーク・エンド | Kahneman et al. (1993) Psychol Sci 4(6) 401–405 ／ Redelmeier et al. (2003) Pain 104(1–2) 187–194 |
| samaritan | 急いでいる善きサマリア人 | Darley & Batson (1973) J Pers Soc Psychol 27(1) 100–108 |
| fine | 保育園の遅刻罰金 | Gneezy & Rustichini (2000) J Legal Stud 29(1) 1–17 |
| election | 1秒で選挙結果を予測 | Todorov et al. (2005) Science 308(5728) 1623–1626 |
| choice | 選択盲の実験 | Johansson et al. (2005) Science 310(5745) 116–119 |
| choiceq | 選択盲（「見ている人が試されていた」型の短縮版。最初に選んだ2枚の顔が、最後には別の顔になっている） | 同上 |
| hans | 賢い馬ハンス | Pfungst (1907) Das Pferd des Herrn von Osten ／ 英訳 Clever Hans (1911) |
| ayumu | チンパンジーのアユム（＋練習した人間の反論） | Inoue & Matsuzawa (2007) Curr Biol 17(23) R1004–R1005 ／ Cook & Wilson (2010) Psychon Bull Rev 17(4) 599–600 |
| jam | ジャムの実験（＋2010年メタ分析の反論） | Iyengar & Lepper (2000) JPSP 79(6) 995–1006 ／ Scheibehenne et al. (2010) J Consum Res 37(3) 409–425 |
| spending | 他人のためにお金を使う | Dunn et al. (2008) Science 319(5870) 1687–1688 |
| olds | 快楽中枢のネズミ | Olds & Milner (1954) J Comp Physiol Psychol 47(6) 419–427 |
| judges | 空腹の裁判官（反論つき） | Danziger et al. (2011) PNAS 108(17) 6889–6892 ／ 反論 Weinshall-Margel & Shapard (2011) PNAS 108(42) E833 |
| lottery | 宝くじ当選者の幸福度 | Brickman et al. (1978) J Pers Soc Psychol 36(8) 917–927 ／ Lindqvist et al. (2020) Rev Econ Stud 87(6) 2703–2726 |
| fish | 鏡の自分がわかる魚（反論つき） | Kohda et al. (2019) PLOS Biol 17(2) e3000021 ／ 反論 de Waal (2019) PLOS Biol 17(2) e3000112 |
| rats | 仲間を助けるネズミ（反論つき） | Ben-Ami Bartal et al. (2011) Science 334(6061) 1427–1430 ／ 反論 Silberberg et al. (2014) Anim Cogn 17 609–618 |
| drm | 見ていない言葉を思い出す（見る人も試される。最後に「眠る」が0回だったと明かす） | Roediger & McDermott (1995) JEP:LMC 21(4) 803–814 |
