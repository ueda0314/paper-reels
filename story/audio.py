"""ストーリー動画の音（セリフ・効果音・映画風BGM）を timed.json に合わせて合成する。
usage: python3 audio.py <name>   -> <name>/out/mix.wav（48kHz ステレオ）
妄想パートは重厚なBGM、現実に戻った瞬間（l_teach の頭）にBGMも効果音も完全に止める。
"""
import json, os, subprocess, sys, wave
import numpy as np

SR = 48000
name = sys.argv[1]
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), name, "out")
T = json.load(open(os.path.join(d, "timed.json")))
B = {b["id"]: b for b in T["beats"]}
total = T["total"]
n = int(SR * (total + 0.3))
rng = np.random.default_rng(7)
mus = np.zeros((2, n)); sfx = np.zeros((2, n)); vo = np.zeros((2, n)); amb = np.zeros((2, n))
S = lambda i: B[i]["start"]
CUT = S("l_teach")  # 現実に戻る瞬間


def read(p):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).astype(np.float64)


def add(buf, sig, at, g=1.0, pan=0.0):
    if sig.ndim == 1:
        sig = np.stack([sig * np.sqrt(0.5 - pan / 2) * 1.414, sig * np.sqrt(0.5 + pan / 2) * 1.414])
    i = int(at * SR)
    if i < 0:
        sig = sig[:, -i:]; i = 0
    j = min(n, i + sig.shape[1])
    if j > i:
        buf[:, i:j] += g * sig[:, : j - i]


def ar(k):
    return np.arange(int(k * SR)) / SR


def lp(x, fc):
    """1次ローパス相当（FFTで処理）"""
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / fc) ** 2), len(x))


def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X * ((f > lo) & (f < hi)), len(x))


def env(k, a, r):
    return np.minimum(1, k / max(a, 1e-4)) * np.exp(-np.maximum(0, k - a) / r)


def reverb(x, sec=2.5, wet=0.35, seed=1):
    r = np.random.default_rng(seed)
    k = ar(sec)
    out = []
    for ch in range(2):
        ir = r.standard_normal(len(k)) * np.exp(-k / (sec / 6.9) * 1.0)
        ir = lp(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
        L = 1 << int(np.ceil(np.log2(x.shape[1] + len(ir))))
        y = np.fft.irfft(np.fft.rfft(x[ch], L) * np.fft.rfft(ir, L), L)[: x.shape[1]]
        out.append(x[ch] * (1 - wet) + y * wet * 0.6)
    return np.array(out)


def noise(k):
    return rng.standard_normal(int(k * SR))


# ---------- セリフ ----------
for b in T["beats"]:
    if "say" in b:
        v = read(os.path.join(d, "lines", b["id"] + ".wav"))
        g = 1.0
        if b["who"] == "monster":
            g = 1.15
        add(vo, v, b["voAt"], g)

ex = lambda i: read(os.path.join(d, "lines", i + ".wav"))
# 先生の授業（冒頭。くぐもって遠い）
add(amb, lp(lp(ex("drone"), 1800), 2500), 0.15, 0.28, -0.2)
# 悲鳴（panic）
for i, (sid, dt, pan) in enumerate([("scream1", 0.0, -0.5), ("scream2", 0.25, 0.4), ("scream3", 0.7, -0.2), ("scream4", 1.1, 0.6)]):
    add(sfx, ex(sid), S("monster") + 1.6 + dt, 0.45, pan)
# 笑い（現実）
for sid, dt, pan in [("laugh1", 0.0, -0.4), ("laugh2", 0.15, 0.5), ("laugh3", 0.3, 0.1), ("laugh4", 0.5, -0.6), ("laugh5", 0.7, 0.3), ("laugh1", 1.2, 0.7), ("laugh3", 1.3, -0.3)]:
    add(amb, lp(ex(sid), 6000), S("laugh") - 0.15 + dt, 0.32, pan)

# ---------- 環境音 ----------
# 教室のルームトーン（冒頭と現実パート）
room = lp(noise(total + 0.3), 400) * 0.004
rt = np.arange(n) / SR
mask = np.clip((S("crack") + 1.0 - rt) / 1.0, 0, 1) + np.clip((rt - CUT) / 0.05, 0, 1) * np.clip((B["end"]["start"] + 1.5 - rt) / 1.5, 0, 1)
amb += np.stack([room[:n] * mask, np.roll(room[:n], 777) * mask])
# 鳥の声（冒頭と現実）
for at in [0.8, 2.1, S("l_teach") + 0.6, S("laugh") + 1.4]:
    k = ar(0.12)
    for m in range(2):
        add(amb, np.sin(2 * np.pi * (3200 + 900 * np.sin(2 * np.pi * 22 * k)) * k) * env(k, 0.01, 0.04), at + m * 0.16, 0.025, 0.6)
# チョークの音
for at in np.arange(0.5, 2.8, 0.42):
    add(amb, bp(noise(0.06), 1500, 6000) * env(ar(0.06), 0.003, 0.02), at + rng.uniform(0, .1), 0.05, -0.3)

# ---------- 効果音 ----------
def boom(at, g=1.0, f0=60, d=2.5):
    k = ar(d)
    s = np.sin(2 * np.pi * (f0 * k - f0 * 0.18 * k * k)) * env(k, 0.005, d / 4)
    s += lp(noise(d), 300) * env(k, 0.002, d / 3) * 0.8
    add(sfx, s, at, g)


def whoosh(at, d=0.8, g=0.5, lo=200, hi=3000, pan=0.0):
    k = ar(d)
    s = bp(noise(d), lo, hi) * np.sin(np.pi * k / d) ** 3
    add(sfx, s, at, g, pan)


# 空が裂ける: 低いうなり＋ガラスがひび割れるような音
c0 = S("crack")
k = ar(2.6)
add(sfx, lp(noise(2.6), 120) * np.minimum(1, k / 1.2) * np.exp(-np.maximum(0, k - 1.6) / 0.6) * 8, c0 - 0.3, 0.5)
for i in range(26):
    at = c0 + 0.15 + 0.9 * (i / 26) ** 1.4 + rng.uniform(0, 0.05)
    add(sfx, bp(noise(0.05), 2500, 12000) * env(ar(0.05), 0.001, 0.01), at, 0.25 + 0.3 * i / 26, rng.uniform(-.6, .6))
boom(c0 + 1.05, 0.9, 48, 3.0)
whoosh(c0 + 0.9, 0.5, 0.3, 3000, 12000)

# 怪物: 遠い咆哮
m0 = S("monster")
k = ar(2.8)
growl = np.sign(np.sin(2 * np.pi * (55 + 8 * np.sin(2 * np.pi * 3 * k)) * k)) * 0.5 + lp(noise(2.8), 600) * 3
growl = lp(growl, 900) * np.minimum(1, k / 0.6) * np.exp(-np.maximum(0, k - 1.8) / 0.4)
add(sfx, growl, m0 + 0.4, 0.55)
boom(m0 + 0.2, 0.6, 35, 3.0)
# 椅子が倒れる・机がずれる
for at in [m0 + 1.7, m0 + 2.0, m0 + 2.3, S("stand") + 0.15]:
    kk = ar(0.35)
    add(sfx, bp(noise(0.35), 300, 2500) * np.sin(np.pi * kk / 0.35) * (1 + 0.5 * np.sin(2 * np.pi * 40 * kk)), at, 0.22, rng.uniform(-.5, .5))
# 袖をまくる布の音
whoosh(S("stand") + 0.7, 0.3, 0.12, 1500, 7000)

# 紋章: きらめき＋うなり
s0 = S("sigil")
k = ar(3.5)
hum = sum(np.sin(2 * np.pi * f * k) for f in [220, 221.5, 330, 440.7]) * np.minimum(1, k / 0.8) * np.exp(-np.maximum(0, k - 2.5) / 0.5)
add(sfx, hum, s0, 0.06)
for i in range(30):
    f = rng.uniform(2000, 6000); kk = ar(0.3)
    add(sfx, np.sin(2 * np.pi * f * kk) * env(kk, 0.002, 0.06), s0 + 0.1 + i * 0.05, 0.03, rng.uniform(-.8, .8))
boom(s0 + 0.15, 0.25, 90, 1.2)

# 窓から飛び出す: ガラスが割れる＋風
l0 = S("leap")
whoosh(l0 + 0.2, 0.6, 0.5, 300, 4000)
for i in range(60):
    at = l0 + 0.55 + rng.exponential(0.25)
    f = rng.uniform(3000, 9000); kk = ar(0.15)
    add(sfx, np.sin(2 * np.pi * f * kk) * env(kk, 0.001, 0.03) + bp(noise(0.15), 4000, 14000) * env(kk, 0.001, 0.01), at, 0.06, rng.uniform(-.9, .9))
boom(l0 + 0.55, 0.4, 80, 1.0)
k = ar(4.5)
add(sfx, bp(noise(4.5), 150, 1500) * np.sin(np.pi * k / 4.5) ** 2, l0 + 0.8, 0.25)

# 光の剣: 上昇音＋金属の響き
w0 = S("sword")
k = ar(1.4)
add(sfx, np.sin(2 * np.pi * (200 * k + 600 * k * k)) * np.minimum(1, k / 1.2) * 0.5, w0, 0.18)
k = ar(3.0)
ring = sum(np.sin(2 * np.pi * f * k) * np.exp(-k / dd) for f, dd in [(523, 1.5), (784, 1.2), (1046, 0.9), (1568, 0.6), (2093, .4)])
add(sfx, ring, w0 + 1.25, 0.12)
boom(w0 + 1.25, 0.45, 70, 1.5)

# 斬撃: 大きな風切り＋衝撃＋爆発
x0 = S("slash")
whoosh(x0 + 0.15, 0.55, 0.9, 400, 9000)
boom(x0 + 0.6, 1.2, 45, 3.5)
k = ar(3.2)
add(sfx, lp(noise(3.2), 2500) * env(k, 0.01, 0.7), x0 + 0.62, 0.55)
add(sfx, lp(noise(3.2), 300) * env(k, 0.05, 1.2) * 4, x0 + 0.62, 0.5)

# 教室に戻る: 着地
boom(S("return") + 0.1, 0.25, 70, 0.8)
whoosh(S("return"), 0.4, 0.25)

# ---------- 映画風BGM（Dマイナー） ----------
def note(f, d, kind="str", vel=1.0):
    k = ar(d)
    if kind == "str":  # ストリングス: ずらしたノコギリ波を重ねてローパス
        s = sum(2 * ((f * dt * k + ph) % 1) - 1 for dt, ph in [(1, 0), (1.004, .3), (0.996, .6), (2.002, .1)])
        s = lp(s, 900 + 600 * vel) * np.minimum(1, k / 0.35) * np.minimum(1, (d - k) / 0.5)
    elif kind == "brass":
        s = sum(2 * ((f * dt * k) % 1) - 1 for dt in [1, 1.003, 0.997])
        s = lp(s, 500 + 1800 * vel) * np.minimum(1, k / 0.08) * np.minimum(1, (d - k) / 0.3)
    elif kind == "choir":
        s = sum(np.sin(2 * np.pi * f * dt * k + 3 * np.sin(2 * np.pi * 5.2 * k)) for dt in [1, 1.006, .994, 2.003]) * 0.25
        s = s * np.minimum(1, k / 0.8) * np.minimum(1, (d - k) / 0.8)
    else:  # sub
        s = np.sin(2 * np.pi * f * k) * np.minimum(1, k / 0.2) * np.minimum(1, (d - k) / 0.4)
    return s * vel


def taiko(at, g=1.0):
    k = ar(1.0)
    s = np.sin(2 * np.pi * (80 * k - 30 * k * k)) * np.exp(-k / 0.22) + lp(noise(1.0), 700) * np.exp(-k / 0.05) * 0.8
    add(mus, s, at, g)


hz = lambda m: 440 * 2 ** ((m - 69) / 12)
# 緊張のドローン（亀裂〜紋章）
t0, t1 = S("crack") + 0.8, S("l_grad")
k = ar(t1 - t0)
dr = lp(sum(2 * ((hz(38) * dt * k) % 1) - 1 for dt in [1, 1.003, 2.001]), 300) * np.minimum(1, k / 2.5) * 0.35
dr += note(hz(62), t1 - t0, "str", 0.4) * np.minimum(1, k / 6) * 0.5
add(mus, dr, t0, 0.5)
# 心音のような低いパルス（パニック〜紋章）
for at in np.arange(S("panic"), S("l_grad"), 0.75):
    taiko(at, 0.25)
# 本番: l_grad から斬撃まで、i - VI - III - VII を繰り返して盛り上げる
bpm = 84; beat = 60 / bpm; bar = beat * 4
prog = [(50, 53, 57), (46, 50, 53), (53, 57, 60), (48, 52, 55)]  # Dm Bb F C
e0 = S("l_grad") + 0.1
e_end = S("slash") + 0.6
bars = int(np.ceil((e_end - e0) / bar))
for i in range(bars):
    at = e0 + i * bar
    ch = prog[i % 4]
    inten = min(1.0, 0.35 + i / max(1, bars - 1) * 0.65)
    for m in ch:
        add(mus, note(hz(m), bar + 0.4, "str", inten), at, 0.09, rng.uniform(-.5, .5))
        add(mus, note(hz(m + 12), bar + 0.4, "str", inten), at, 0.04 * inten, rng.uniform(-.7, .7))
    add(mus, note(hz(ch[0] - 24), bar + 0.3, "sub"), at, 0.35)
    if i >= 1:
        add(mus, note(hz(ch[0] + 12), bar + 0.6, "choir", inten), at, 0.09 * inten)
    if i >= 2:
        for m in ch[:2]:
            add(mus, note(hz(m), beat * 1.5, "brass", inten), at, 0.08 * inten)
            add(mus, note(hz(m), beat * 2.2, "brass", inten), at + beat * 2, 0.07 * inten)
    for bt in range(4):
        taiko(at + bt * beat, 0.35 + 0.35 * inten)
        if i >= 2 and bt in (1, 3):
            taiko(at + bt * beat + beat / 2, 0.25 * inten)
# 斬撃の瞬間: 全員でヒット
h0 = S("slash") + 0.6
for m in (38, 50, 57, 62, 65):
    add(mus, note(hz(m), 4.5, "brass", 1.0), h0, 0.09)
    add(mus, note(hz(m), 5.0, "str", 1.0), h0, 0.08)
add(mus, note(hz(74), 5.0, "choir", 1.0), h0, 0.12)
taiko(h0, 1.0); taiko(h0 + 0.05, 0.6)
# 余韻: 静かな弦（教室に戻る〜「誰にも言うなよ」）
r0 = S("return")
for i, ch in enumerate([(50, 57, 62, 65), (46, 53, 58, 62)]):
    for m in ch:
        add(mus, note(hz(m), 3.2, "str", 0.35), r0 + 0.8 + i * 3.0, 0.07, rng.uniform(-.5, .5))
add(mus, note(hz(69), 3.2, "choir", 0.5), r0 + 3.8, 0.08)

mus = reverb(mus, 3.0, 0.4, 3)
sfx = reverb(sfx, 2.2, 0.25, 5)
vo = reverb(vo, 1.2, 0.12, 9)
# 現実に戻った瞬間、BGMも効果音も完全に止める（5msで切る）
t = np.arange(n) / SR
cut = np.clip((CUT - t) / 0.005, 0, 1)
mus *= cut; sfx *= cut
# セリフ中はBGMを少し下げる
duck = np.ones(n)
for b in T["beats"]:
    if "say" in b:
        a, z = int(b["voAt"] * SR), int((b["voAt"] + b["vo"]) * SR)
        duck[max(0, a - 4800):z + 9600] = 0.55
duck = np.convolve(duck, np.ones(4800) / 4800, "same")
mix = mus * 1.0 * duck + sfx * 0.9 * (0.6 + 0.4 * duck) + vo * 1.35 + amb
mix /= max(1e-9, np.abs(mix).max()) / 0.95
w = wave.open(os.path.join(d, "raw.wav"), "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(mix.T, -1, 1) * 32767).astype("<i2").tobytes()); w.close()
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", os.path.join(d, "raw.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=14", "-ar", str(SR), os.path.join(d, "mix.wav")], check=True)
print("ok", os.path.join(d, "mix.wav"))
