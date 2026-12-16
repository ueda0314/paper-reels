# 実験紹介 3Dアニメ

1本完結型のリール。冒頭フック（〜10秒）→ 実験を3Dアニメで説明 → 出典カード → アカウント紹介。
Three.js をヘッドレス Chromium で1フレームずつ描画し、VOICEVOX（青山龍星）のナレーションと効果音を合わせて MP4 にする。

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
./build.sh libet stills 0,5.5,12       # 指定秒の静止画だけ確認
# 途中で止まったら: RESUME=1 WORKERS=2 WK=0 node shot.js <ep> eps/<ep>/out/frames 30  （描画済みフレームを飛ばす）
```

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
| asch | アッシュの同調実験 | Asch (1956) Psychol Monogr 70(9) 1–70 |
| hofling | ホフリングの看護師実験 | Hofling et al. (1966) J Nerv Ment Dis 143(2) 171–180 |
| placebo | 高い偽薬の実験 | Waber et al. (2008) JAMA 299(9) 1016–1017 |
| simons | 道案内中のすり替わり | Simons & Levin (1998) Psychon Bull Rev 5(4) 644–649 |
| gorilla | 見えないゴリラ実験 | Simons & Chabris (1999) Perception 28(9) 1059–1074 ／ Simons (2010) i-Perception 1(1) 3–6 |
| sham | 偽の手術（膝の関節鏡手術） | Moseley et al. (2002) N Engl J Med 347(2) 81–88 |
| soon | 脳から決断を予測（リベットの続編） | Soon et al. (2008) Nat Neurosci 11(5) 543–545 |
| stockings | ストッキングの選択 | Nisbett & Wilson (1977) Psychol Rev 84(3) 231–259 |
| coldwater | 冷水とピーク・エンド | Kahneman et al. (1993) Psychol Sci 4(6) 401–405 ／ Redelmeier et al. (2003) Pain 104(1–2) 187–194 |
| samaritan | 急いでいる善きサマリア人 | Darley & Batson (1973) J Pers Soc Psychol 27(1) 100–108 |
| fine | 保育園の遅刻罰金 | Gneezy & Rustichini (2000) J Legal Stud 29(1) 1–17 |
| election | 1秒で選挙結果を予測 | Todorov et al. (2005) Science 308(5728) 1623–1626 |
| choice | 選択盲の実験 | Johansson et al. (2005) Science 310(5745) 116–119 |
| hans | 賢い馬ハンス | Pfungst (1907) Das Pferd des Herrn von Osten ／ 英訳 Clever Hans (1911) |
| jam | ジャムの実験（＋2010年メタ分析の反論） | Iyengar & Lepper (2000) JPSP 79(6) 995–1006 ／ Scheibehenne et al. (2010) J Consum Res 37(3) 409–425 |
| spending | 他人のためにお金を使う | Dunn et al. (2008) Science 319(5870) 1687–1688 |
| olds | 快楽中枢のネズミ | Olds & Milner (1954) J Comp Physiol Psychol 47(6) 419–427 |
| judges | 空腹の裁判官（反論つき） | Danziger et al. (2011) PNAS 108(17) 6889–6892 ／ 反論 Weinshall-Margel & Shapard (2011) PNAS 108(42) E833 |
| lottery | 宝くじ当選者の幸福度 | Brickman et al. (1978) J Pers Soc Psychol 36(8) 917–927 ／ Lindqvist et al. (2020) Rev Econ Stud 87(6) 2703–2726 |
| reward | ご褒美でやる気が下がる | Lepper, Greene & Nisbett (1973) J Pers Soc Psychol 28(1) 129–137 |
