"""本気モード用のフリー音源（incompetech / Kevin MacLeod, CC BY 4.0・クレジット表記が必要）。
cut(曲名, 決めの秒, 長さ) が、120 BPM のカット割りに拍をそろえた曲を返す。「決めの秒」（仕上げのカットの頭）に最後の決めが来る。
音源は初回に公式サイトから out_bgm/ に落とす（リポジトリには入れない）。"""
import os, subprocess, urllib.parse, urllib.request
import numpy as np

SR = 48000
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out_bgm")
URL = "https://incompetech.com/music/royalty-free/mp3-royaltyfree/"
# 元の BPM, そろえる BPM, 最初の拍の位置(秒), 決めを置く小節（そろえた後）, 曲本来の終わりを使うか
TRACKS = {"Your Call": (120, 120, .015, 16, False), "RetroFuture Clean": (91, 90, .010, 76, True), "Twisted": (118, 120, .020, 88, True), "Hot Pursuit": (122, 120, .0275, 12, False)}


def credit(n): return f'"{n}" Kevin MacLeod (incompetech.com)\nLicensed under Creative Commons: By Attribution 4.0 License\nhttp://creativecommons.org/licenses/by/4.0/'


def cut(n, sec_=18.0, len_=20.0):
    HIT, LEN = sec_, len_
    src, bpm, ph, bar, end = TRACKS[n]; os.makedirs(D, exist_ok=True); f = f"{D}/{n}.mp3"
    if not os.path.exists(f): urllib.request.urlretrieve(URL + urllib.parse.quote(n) + ".mp3", f)
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-af", f"rubberband=tempo={bpm / src}", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(r, np.float32).reshape(-1, 2); beat = 60 / bpm; a = int((ph + bar * 4 * beat - HIT) * SR); y = np.zeros((int(LEN * SR), 2)); s = x[a:a + len(y)]; y[:len(s)] = s
    k = np.arange(len(y)) / SR
    if not end:  # ループ曲は決めの1拍で切り、残響だけ残す
        g = np.random.default_rng(1); t = np.arange(int(1.8 * SR)) / SR; ir = g.normal(size=(len(t), 2)) * np.exp(-t / .38)[:, None]; m = len(y) + len(t); w = y * ((k > HIT - .02) & (k < HIT + beat * .9))[:, None]
        wet = np.fft.irfft(np.fft.rfft(w, m, 0) * np.fft.rfft(ir, m, 0), m, 0)[:len(y)]; y = y * np.clip((HIT + beat * .9 - k) / .06, 0, 1)[:, None] + wet * np.sqrt((w ** 2).sum() / (wet ** 2).sum()) * .45
    y *= np.minimum(1, k / .004)[:, None]; return y * .17 / np.sqrt((y[:int(HIT * SR)] ** 2).mean())
