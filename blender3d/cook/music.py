"""本気モードの曲（自作）。usage: music.py [名前,..] 出力先。必要: fluidsynth, FluidR3_GM.sf2（MIT）, mido, scipy
4曲とも 1分120拍（1拍=0.5秒、1小節=2秒）・13小節=26秒。曲を替えてもカットの切れ目が拍に合う。"""
import os, subprocess, sys, tempfile, wave
import mido, numpy as np
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve, iirpeak, lfilter
SR = 48000; SF = "/usr/share/sounds/sf2/FluidR3_GM.sf2"; BAR = 2.0; NB = 13; LEN = int((NB * BAR + 1.6) * SR)
E1, G1, A1, B1, C2, D2 = 28, 31, 33, 35, 36, 38


def stem(notes, prog, drum=False, seed=0, loose=.006):
    """notes: (拍, 長さ(拍), 音, 強さ)"""
    r = np.random.default_rng(seed); ch = 9 if drum else 0; ev = []
    for t, d, n, v in notes: s = max(0, t * .5 + r.normal(0, loose)); ev += [(s, 1, n, int(np.clip(v + r.normal(0, 4), 1, 127))), (s + d * .5, 0, n, 0)]
    ev.sort(key=lambda e: (e[0], e[1])); m = mido.MidiFile(ticks_per_beat=960); tr = mido.MidiTrack(); m.tracks.append(tr); tr.append(mido.Message("program_change", channel=ch, program=0 if drum else prog)); q = 0
    for s, on, n, v in ev: k = round(s * 1920); tr.append(mido.Message("note_on" if on else "note_off", channel=ch, note=n, velocity=v, time=k - q)); q = k
    with tempfile.TemporaryDirectory() as d:
        m.save(f"{d}/a.mid"); subprocess.run(["fluidsynth", "-ni", "-q", "-R", "0", "-C", "0", "-g", "0.6", "-r", str(SR), "-F", f"{d}/a.wav", SF, f"{d}/a.mid"], check=True, capture_output=True); w = wave.open(f"{d}/a.wav"); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2) / 32768
    o = np.zeros((LEN, 2)); k = min(LEN, len(a)); o[:k] = a[:k]; return o


F = lambda x, k, f, n=2: sosfilt(butter(n, f, k, fs=SR, output="sos"), x, axis=0)
def peak(x, f, g, q=1.0): b, a = iirpeak(f, q, fs=SR); return x + (10 ** (g / 20) - 1) * lfilter(b, a, x, axis=0)
def amp(x, drive, tone=4600, bias=.12):
    """アンプとスピーカーの音: 低音を整理 → 4倍の細かさで歪ませる → 高音を丸める"""
    m = F(x.mean(1), "highpass", 130); m = m / (np.abs(m).max() + 1e-9); y = resample_poly(peak(m, 750, 5), 4, 1); y = np.tanh(drive * y + bias) - np.tanh(bias); y = np.tanh(1.4 * y); y = resample_poly(y, 1, 4)[:LEN]; y = F(F(y, "highpass", 85), "lowpass", tone, 4); return peak(peak(y, 2400, 4), 400, -3)
def room(x, sec=.5, wet=.12, seed=1):
    r = np.random.default_rng(seed); k = np.arange(int(sec * 2 * SR)) / SR; ir = r.standard_normal((len(k), 2)) * np.exp(-k / (sec / 3))[:, None]; ir = F(F(ir, "lowpass", 5200), "highpass", 250); ir /= np.sqrt((ir ** 2).sum(0)); return x + wet * np.stack([fftconvolve(x[:, i], ir[:, i])[:len(x)] for i in (0, 1)], 1)
def delay(x, beats=.75, fb=.42, wet=.4):
    o = x.copy(); d = int(beats * .5 * SR)
    for i in range(1, 6): y = np.zeros_like(x); y[d * i:] = x[:-d * i]; o += wet * fb ** (i - 1) * (y[:, ::-1] if i % 2 else y)
    return o
def pan(m, p): a = (p + 1) * np.pi / 4; return np.stack([m * np.cos(a), m * np.sin(a)], 1) * 1.2
nrm = lambda x, g: x / (np.sqrt((x ** 2).mean()) + 1e-9) * g
pw = lambda t, d, r, v: [(t, d, r, v), (t, d, r + 7, v - 4), (t, d, r + 12, v - 8)]
bars = lambda a, b: [(i, i * 4) for i in range(a, b)]


def drums(plan, seed=5):
    """plan(小節) → (キックの位置, スネアの位置, ハイハットの刻み, オープン, クラッシュ)"""
    n = []
    for i, t in bars(0, NB):
        p = plan(i)
        if not p: continue
        k, s, h, op, cr = p; n += [(t + x, .2, 36, 116) for x in k] + [(t + x, .2, 38, 112 if x == int(x) else 46) for x in s] + ([(t + j * h, .1, 42, 84 if j * h % 1 == 0 else 58) for j in range(int(4 / h))] if h else []) + [(t + x, .3, 46, 78) for x in op] + ([(t, 2, 49, 104)] if cr else [])
    return n
def fill(b, n=6): t = b * 4 + 4 - n / 4; return [(t + i / 4, .2, (38, 38, 48, 48, 45, 43)[i % 6], 88 + 5 * i) for i in range(n)]
END = [(48, 3, 36, 122), (48, 3, 49, 116), (48, .3, 38, 118)]


def master(tracks):
    x = sum(tracks); x = F(x, "highpass", 32); x = room(x, .45, .07); x = x / np.percentile(np.abs(x), 99.7) * .8; x = np.tanh(x * 1.15); f = np.minimum(1, (LEN - np.arange(LEN)) / (1.2 * SR))[:, None]; return x * f / np.abs(x).max() * .93


def funk():  # A: 歯切れのいいカッティング
    g = []; b = []; ld = []; ch = [[52, 59, 62, 67], [52, 59, 62, 67], [57, 61, 64, 67], [55, 59, 62, 66]]
    for i, t in bars(0, 12):
        c = ch[i % 4]
        for x, d, v in ((0, .22, 104), (.75, .12, 84), (1.5, .3, 102), (2.25, .12, 80), (2.75, .2, 98), (3.5, .2, 94)): g += [(t + x + j * .006, d, n, v) for j, n in enumerate(c)]
        g += [(t + x, .05, n, 44) for x in (.25, .5, 1, 1.25, 2, 2.5, 3, 3.25, 3.75) for n in (52, 57)]
        r = (E1, E1, A1, G1)[i % 4]
        if i: b += [(t, .4, r, 112), (t + .75, .2, r + 12, 88), (t + 1.5, .35, r, 104), (t + 2.25, .2, r + 10, 90), (t + 2.5, .2, r + 12, 96), (t + 3, .3, r, 98), (t + 3.5, .3, r + 7, 92)]
    for t in (16, 32): ld += [(t + x, d, n, 92) for x, d, n in ((0, .5, 76), (.75, .25, 74), (1, .9, 71), (2.5, .5, 74), (3, 1.6, 76), (5.5, .5, 79), (6, .5, 78), (6.5, 1.4, 74), (8, .5, 76), (8.75, .25, 79), (9, 1.2, 81), (10.5, .5, 79), (11, 2.4, 76))]
    g += pw(48, 3, 40, 110); b += [(48, 3, E1, 116)]
    d = drums(lambda i: None if i == 0 or i > 11 else ((0, 1.5, 2.5), (1, 3, 2.25), .25 if i > 3 else .5, (3.5,), i in (1, 4, 8))) + fill(0, 4) + fill(7) + fill(11) + END
    G = lambda s: amp(stem(g, 27, seed=s, loose=.004), 1.6, 6500); return [nrm(pan(G(1), -.7), .07), nrm(pan(G(2), .7), .07), nrm(stem(b, 33, seed=3), .12), nrm(stem(d, 0, True, 4, .003), .12), nrm(delay(pan(amp(stem(ld, 26, seed=6), 5, 5200), .1), .75, .3, .22), .05)]


def drive():  # B: 走るロック
    g = []; b = []; ld = []; ro = [40, 40, 36, 38]
    for i, t in bars(0, 12):
        r = ro[i % 4]; r2 = r - 12
        for j in range(8):
            acc = j in (0, 3, 6)
            g += pw(t + j / 2, .42 if acc else .16, r, 114 if acc else 74)
            if i: b.append((t + j / 2, .42, r2, 104 if acc else 90))
    for t, up in ((16, 0), (32, 12)): ld += [(t + x, d, n + (up if x < 8 else up // 2 * 0), 98) for x, d, n in ((0, 1.4, 67), (1.5, .5, 69), (2, 1.8, 71), (4, 1.4, 74), (5.5, .5, 71), (6, 1.8, 69), (8, 1.4, 67), (9.5, .5, 71), (10, 1.8, 76), (12, 1.4, 74), (13.5, .5, 71), (14, 1.8, 69))]
    g += pw(48, 3.4, 40, 118); b += [(48, 3, 28, 118)]
    d = drums(lambda i: None if i == 0 or i > 11 else ((0, 1.5, 2, 3.5) if i > 3 else (0, 2), (1, 3), .5, () if i < 8 else (0, 1, 2, 3), i in (1, 4, 8))) + fill(0) + fill(3, 4) + fill(7) + fill(11) + END
    G = lambda s: amp(stem(g, 27, seed=s), 9, 4300); return [nrm(pan(G(1), -.85), .085), nrm(pan(G(2), .85), .085), nrm(np.tanh(stem(b, 34, seed=3) * 4), .10), nrm(stem(d, 0, True, 4, .003), .12), nrm(delay(pan(amp(stem(ld, 27, seed=6), 14, 4800), 0), .75, .35, .3), .055)]


def riff():  # C: 渋いブルースロックのリフ
    A = [(0, .45, 40), (.75, .2, 43), (1, .45, 45), (1.5, .2, 46), (1.75, .2, 45), (2, .45, 43), (2.75, .2, 40), (3, .4, 38), (3.5, .4, 40)]; Bv = [(0, .45, 40), (.75, .2, 43), (1, .45, 45), (1.75, .2, 43), (2, .45, 47), (2.75, .2, 45), (3, .4, 43), (3.5, .4, 45)]; g = []; g2 = []; b = []; ld = []
    for i, t in bars(0, 12):
        R = Bv if i % 4 == 3 else A; g += [(t + x, d, n, 110 if x in (0, 1, 2) else 96) for x, d, n in R]
        if i >= 4: g2 += [e for x, d, n in R if x in (0, 1, 2, 3) for e in pw(t + x, d, n, 96)]
        if i: b += [(t + x, d, n - 12, 106) for x, d, n in R]
    for t in (32, 40): ld += [(t + x, d, n, 100) for x, d, n in ((.5, .5, 71), (1, .25, 74), (1.25, 1.2, 76), (3, .5, 74), (3.5, 1.2, 71), (5, .5, 69), (5.5, .5, 70), (6, .5, 69), (6.5, 1.3, 67))]
    g += pw(48, 3.4, 40, 116); b += [(48, 3, 28, 116)]
    d = drums(lambda i: None if i == 0 or i > 11 else ((0, .75, 2, 2.75), (1, 3), .5, (3.5,) if i % 2 else (), i in (1, 4, 8))) + [(j, .1, 42, 80) for j in range(3)] + fill(0, 4) + fill(7) + fill(11) + END
    return [nrm(pan(amp(stem(g, 27, seed=1), 5, 4800), -.5), .095), nrm(pan(amp(stem(g + g2, 27, seed=2), 6, 4400), .6), .08), nrm(stem(b, 33, seed=3), .12), nrm(stem(d, 0, True, 4, .004), .125), nrm(delay(pan(amp(stem(ld, 27, seed=6), 11, 4800), .05), .5, .3, .25), .055)]


def build():  # D: 響くアルペジオから、だんだん熱く
    g = []; p = []; b = []; ld = []; cs = [[64, 71, 74, 79], [64, 71, 72, 79], [62, 67, 71, 78], [62, 69, 74, 78]]; ro = [40, 36, 43, 38]
    for i, t in bars(0, 12):
        c = cs[i % 4]; g += [(t + j / 2, .5, c[(0, 2, 1, 3, 2, 1, 3, 2)[j]], 92 if j % 4 == 0 else 78) for j in range(8)]; r = ro[i % 4]
        if i >= 2: b += [(t + j / 2, .42, r - 12, 98 if j % 2 == 0 else 84) for j in range(8)]
        if i >= 4: p += [e for j in range(8) for e in pw(t + j / 2, .16 if i < 8 else .42, r, 80 if i < 8 else 104)]
    ld += [(32 + x, d, n, 98) for x, d, n in ((0, 1.9, 71), (2, 1.9, 74), (4, 2.9, 76), (7, .9, 74), (8, 1.9, 74), (10, 1.9, 71), (12, 2.4, 69), (14.5, .5, 71), (15, .9, 74))]
    g += [(48 + j * .02, 3.4, n, 96) for j, n in enumerate((52, 59, 64, 67, 71, 76))]; p += pw(48, 3.4, 40, 110); b += [(48, 3, 28, 114)]
    d = drums(lambda i: None if i == 0 or i > 11 else ((0, 1, 2, 3), () if i < 4 else (1, 3), 0 if i < 2 else .5 if i < 8 else .25, () if i < 8 else (.5, 2.5), i in (4, 8))) + fill(3) + fill(7) + fill(11) + END
    return [nrm(delay(pan(amp(stem(g, 27, seed=1), 1.3, 7000), -.15), .75, .5, .5), .085), nrm(pan(amp(stem(p, 27, seed=2), 7, 4200), -.8), .06), nrm(pan(amp(stem(p, 27, seed=8), 7, 4200), .8), .06), nrm(stem(b, 33, seed=3), .11), nrm(stem(d, 0, True, 4, .003), .115), nrm(delay(pan(amp(stem(ld, 27, seed=6), 9, 4600), .1), .75, .4, .35), .05)]


TUNES = dict(funk=funk, drive=drive, riff=riff, build=build)
def tune(n): return master([t[:LEN] for t in TUNES[n]()])


if __name__ == "__main__":
    for n in sys.argv[1].split(","):
        a = tune(n); w = wave.open(f"{sys.argv[2]}/{n}.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a * 32767).astype(np.int16).tobytes()); w.close(); print(n, len(a) / SR)
