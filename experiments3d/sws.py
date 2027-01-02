"""サイン波音声（sine-wave speech）: 声から、口の中の響き（フォルマント）の高さと強さの動きだけを抜き出し、3本の純音に置きかえる。
Remez et al. (1981) Science 212 の考え方にならったもの。pip install praat-parselmouth scipy

台本の書き方:
  "sws": {"text": "...", "yomi": "...", "speaker": 13, "speed": 0.95, "maxf": 5000}   元になる文と声
  場面 {"id": "play1", "sws": "sine"}    3本の音だけを流す（何度出しても同じ音。作り直さない）
  場面 {"id": "voice", "sws": "voice"}   元の声を流す
どちらの場面にも "tracks"（時刻と3本の高さ・強さ）と "lines" が付くので、scene.js の線や字幕に使える。
"""
import wave
import numpy as np

SR = 24000
HOP = 0.005
LEAD = 0.25  # 場面の頭の無音


def analyse(x, maxf=5000, n=3):
    import parselmouth
    from scipy.signal import medfilt
    from scipy.ndimage import gaussian_filter1d
    snd = parselmouth.Sound(x.astype(np.float64), SR)
    fm = snd.to_formant_burg(time_step=HOP, max_number_of_formants=5, maximum_formant=maxf, window_length=0.025)
    try:
        refs = [500, 1500, 2500]
        fm = parselmouth.praat.call(fm, "Track", 3, *refs, 3500, 4500, 1.0, 1.0, 1.0)
    except Exception:
        pass
    t = np.arange(0, len(x) / SR, HOP)
    F = np.array([[fm.get_value_at_time(k + 1, u) for u in t] for k in range(n)])
    W = int(0.02 * SR)
    win = np.hanning(W)
    fr = np.fft.rfftfreq(2048, 1 / SR)
    A = np.zeros_like(F)
    for k in range(n):  # 欠けた所は前後からつなぐ
        ok = ~np.isnan(F[k])
        F[k] = np.interp(t, t[ok], F[k][ok])
        F[k] = gaussian_filter1d(medfilt(F[k], 5), 1.2)
    for j, u in enumerate(t):
        i = int(u * SR) - W // 2
        s = np.zeros(W)
        a, b = max(0, i), min(len(x), i + W)
        s[a - i:b - i] = x[a:b]
        P = np.abs(np.fft.rfft(s * win, 2048)) ** 2
        for k in range(n):
            bw = [150, 200, 300, 400][k]
            A[k, j] = np.sqrt(P[(fr > F[k, j] - bw) & (fr < F[k, j] + bw)].sum())
    A = np.array([gaussian_filter1d(a, 0.8) for a in A]) * np.array([[1.0], [2.0], [2.5], [2.5]])[:n]
    A = A / A.max()  # 上の2本は少し持ち上げる（スマホのスピーカーは低い音が弱い）
    return t, F, np.where(A < 0.012, 0, A)  # 無音の所で鳴らさない


def synth(t, F, A, N):
    n = np.arange(N) / SR
    out = np.zeros(N)
    for f, a in zip(F, A):
        out += np.interp(n, t, a) * np.sin(2 * np.pi * np.cumsum(np.interp(n, t, f)) / SR)
    return out


def level(x, rms=0.11):
    y = x / max(1e-9, np.sqrt(np.mean(x[np.abs(x) > 0.02 * np.abs(x).max()] ** 2))) * rms
    return np.clip(y, -0.98, 0.98)


def build(c, cache):
    import dialog
    x = dialog._line({"speaker": c["speaker"], "speed": c.get("speed", 0.95)}, c.get("yomi", c["text"]), cache)
    t, F, A = analyse(x, c.get("maxf", 5000))
    return {"voice": level(x), "sine": level(synth(t, F, A, len(x))), "t": t, "F": F, "A": A}


def write(path, x):
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def render(s, sp, cache, path):
    b = build(sp["sws"], cache)
    write(path, np.concatenate([np.zeros(int(LEAD * SR)), b[s["sws"]]]))
    tr = [[round(float(u) + LEAD, 3), *(int(f) for f in b["F"][:, j]), *(round(float(a), 3) for a in b["A"][:, j])]
          for j, u in enumerate(b["t"]) if j % 4 == 0]
    dur = len(b["sine"]) / SR
    return dict(s, say=s.get("say", ""), tracks=tr,
                lines=[{"who": "sws", "at": LEAD, "dur": round(dur, 3), "text": sp["sws"]["text"]}])
