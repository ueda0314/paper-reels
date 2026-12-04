# 実験紹介 3Dアニメ

1本完結型のリール。冒頭フック（〜10秒）→ 実験を3Dアニメで説明 → 出典カード → アカウント紹介。
Three.js をヘッドレス Chromium で1フレームずつ描画し、VOICEVOX（青山龍星）のナレーションと効果音を合わせて MP4 にする。

```
eps/<名前>/script.json   台本・出典・効果音のタイミング（出典カードとアカウント紹介は自動で末尾に追加）
eps/<名前>/scene.js      その実験の3Dシーンとカメラ割り
engine.js / engine.html  共通部分（キャラクター、テロップ、字幕、出典カード、背景色）
```

```bash
cd experiments3d && npm i && cp ../template/assets/fonts/NotoSansJP.ttf .
docker run -d -p 50021:50021 voicevox/voicevox_engine:cpu-0.26.2
./build.sh libet                       # eps/libet/out/libet.mp4（CPUで15〜25分）
./build.sh libet stills 0,5.5,12       # 指定秒の静止画だけ確認
# 途中で止まったら: RESUME=1 WORKERS=2 WK=0 node shot.js <ep> eps/<ep>/out/frames 30  （描画済みフレームを飛ばす）
```

| 名前 | 実験 | 出典 |
|---|---|---|
| libet | リベットの実験 | Libet et al. (1983) Brain 106(3) 623–642 |
| milgram | ミルグラムの服従実験 | Milgram (1963) J Abnorm Soc Psychol 67(4) 371–378 |
| asch | アッシュの同調実験 | Asch (1956) Psychol Monogr 70(9) 1–70 |
| jam | ジャムの実験（＋2010年メタ分析の反論） | Iyengar & Lepper (2000) JPSP 79(6) 995–1006 ／ Scheibehenne et al. (2010) J Consum Res 37(3) 409–425 |
