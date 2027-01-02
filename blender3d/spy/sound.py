"""音楽と効果音をすべて計算で作り、声と混ぜる -> out/mix.wav（120BPM・4拍子・ニ短調。自作）"""
import json, os, subprocess, wave
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt
from scene import SHOTS, OFF, FPS, END
H = os.path.dirname(os.path.abspath(__file__)); O = f"{H}/out"; SR = 48000; N = END * SR // FPS; rng = np.random.default_rng(7)
dry, wet = np.zeros((N + SR * 6, 2)), np.zeros((N + SR * 6, 2)); at = lambda n, f=None: (SHOTS[n][0] + (0 if f is None else f - OFF[n])) / FPS
T = lambda d: np.arange(int(d * SR)) / SR
flt = lambda x, f, k="low", o=2: sosfilt(butter(o, f, k, fs=SR, output="sos"), x)
nz = lambda d: rng.standard_normal(int(d * SR))


def add(x, t, g=1.0, pan=0.0, rv=.25):
    i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    j = min(len(dry), i + len(x)); x = x[:j - i]; s = np.c_[x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)] * 1.414 * g; dry[i:j] += s; wet[i:j] += s * rv


def saw(f, t, n=5, det=.006):
    y = 0
    for k in range(n): ff = f * (1 + det * (k - (n - 1) / 2) / n * 2); y = y + 2 * ((ff * t + rng.random()) % 1) - 1
    return y / n
def env(t, a, r, d): return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, (d - t) / r))
def boom(t, g=1.0, f=46, d=2.2): q = T(d); add(np.sin(2 * np.pi * (f * q + 55 * .05 * (1 - np.exp(-q / .05)))) * np.exp(-q / (d * .28)), t, g, 0, .15); add(flt(nz(.5), 900) * np.exp(-T(.5) / .06), t, g * .9, 0, .9)
def braam(t, f, d=1.8, g=.5): q = T(d); x = saw(f, q, 7, .012) + .8 * saw(f * 2, q, 5, .01) + .5 * saw(f * 3, q, 3); x = np.tanh(x * 1.6); lo = flt(x, 420); hi = flt(x, 1900); m = np.exp(-q / (d * .3)); add((lo * (1 - m) + hi * m) * env(q, .03, d * .5, d), t, g, 0, .7)
def taiko(t, g=.7, f=74, pan=0): q = T(.6); add(np.sin(2 * np.pi * (f * q + 2.2 * (1 - np.exp(-q / .03)))) * np.exp(-q / .13), t, g, pan, .4); add(flt(nz(.12), 2400) * np.exp(-T(.12) / .015), t, g * .5, pan, .6)
def snap(t, g=.3, pan=.2): add(flt(nz(.25), [900, 7000], "band") * np.exp(-T(.25) / .045), t, g, pan, .5)
def tick(t, g=.2, hi=True): q = T(.05); add((np.sin(2 * np.pi * (2900 if hi else 2100) * q) + .5 * np.sin(2 * np.pi * 5200 * q)) * np.exp(-q / .006), t, g, -.25 if hi else .25, .6)
def whoosh(t, g=.35, d=.5, lo=300, hi=3500, pan=0): w = nz(d); u = np.linspace(0, 1, len(w)); a = flt(w, lo * 2); b = flt(w, [lo, hi], "band"); add((a * .5 + b) * np.sin(np.pi * u ** 1.6) ** 2, t - d * .62, g, pan, .4)
def riser(t0, t1, g=.3): d = t1 - t0; q = T(d); u = q / d; add((flt(nz(d), [600, 6000], "band") * .7 + saw(73.4, q) * .3 * u + np.sin(2 * np.pi * np.cumsum(180 * 2 ** (2.3 * u)) / SR) * .35) * u ** 2.4 * np.minimum(1, (d - q) / .02), t0, g, 0, .35)
def str_(t, f, d, g=.12, pan=0, c=2200): q = T(d); add(flt(saw(f, q, 4, .008), c) * env(q, .008, d * .55, d), t, g, pan, .35)
def pad(t, fs, d, g=.1, c=900):
    for i, f in enumerate(fs): q = T(d); add(flt(saw(f, q, 6, .01), c) * env(q, d * .35, d * .3, d), t, g, (-.6, 0, .6)[i % 3], .6)
def heart(t, g=.6): taiko(t, g, 52); taiko(t + .17, g * .7, 48)
def step(t, g=.25, pan=0): add(flt(nz(.09), [180, 1500], "band") * np.exp(-T(.09) / .016), t, g, pan, .25); add(flt(nz(.22), [2500, 9000], "band") * np.exp(-T(.22) / .05), t + .012, g * .35, pan, .25)
def splash(t, g=.35): q = T(.8); add(flt(nz(.8), [900, 8000], "band") * np.minimum(1, q / .015) * np.exp(-q / .16), t, g, 0, .4)

D, F, G, A, Bb, C_ = 36.71, 43.65, 49.0, 55.0, 58.27, 65.41
# 雨: 外の場面だけ
inside = np.zeros(N)
for n in ("vault", "case", "pslide", "shutter"): inside[int(at(n) * SR):int(SHOTS[n][1] / FPS * SR)] = 1
inside[int(at("title") * SR):int(at("gone") * SR)] = .7; r = np.c_[flt(nz(N / SR), [700, 9000], "band"), flt(nz(N / SR), [700, 9000], "band")]; low_ = flt(r[:, 0], 900); lev = flt(1 - .85 * inside, 12, "low", 1); dry[:N] += r * (.055 * lev)[:, None]
# 前半: 時計と低い音
pad(0, (D * 2, A * 2, D * 4), 5.2, .16, 420); pad(4.6, (D * 2, Bb, F * 4), 5.2, .18, 520)
for i in range(19): tick(i * .5, .20 + .008 * i, i % 2 == 0)
boom(.02, .75); braam(.70, D * 2, 1.7, .22); boom(at("cctv"), .5); q = T(.5); add(np.sin(2 * np.pi * np.cumsum(1400 * np.exp(-q / .12) + 60) / SR) * np.exp(-q / .13), at("cctv", 12), .22, .2, .5); add(flt(nz(.3), 1500) * np.exp(-T(.3) / .05), at("cctv", 17), .3)
boom(at("vault"), .6); add(np.sin(2 * np.pi * 110 * T(2.0)) * (1 + .4 * np.sin(2 * np.pi * 7 * T(2.0))) * env(T(2.0), .2, .4, 2.0), at("vault"), .10)
for i in range(4): heart(at("vault", 12 * i), .35)
whoosh(at("case", 12), .4, .5); taiko(at("case", 14), .9, 90); add(flt(nz(.12), [1800, 8000], "band") * np.exp(-T(.12) / .012), at("case", 14), .6, 0, .7); add(flt(nz(.08), [2500, 9000], "band") * np.exp(-T(.08) / .008), at("case", 18), .45, .1, .6)
braam(at("turn", 13), D * 2 * 1.059, 1.9, .40); boom(at("turn", 13), .7); riser(7.2, 9.94, .42)
for f in (6, 12, 19): step(at("bolt", f), .5)
splash(at("bolt", 6), .5)
# 後半: 走る
ost = [D * 4, D * 4, F * 4, D * 4, A * 4, D * 4, G * 4, F * 4]; roots = [D, D, Bb / 2 * 1, C_ / 2]
def drive(t0, t1, lvl=1.0, top=True):
    t = t0; i = 0
    while t < t1 - .01:
        b = int((t - 10) / 2) % 4; root = roots[b]; k = i % 16; q = T(.24); add(np.tanh(2.2 * flt(saw(root * 2, q, 3), 300 + 500 * (k % 4 == 0))) * np.exp(-q / .11), t, .34 * lvl, 0, .06); add(np.sin(2 * np.pi * root * q) * np.exp(-q / .16), t, .42 * lvl, 0, 0)
        if top: str_(t, ost[k % 8] * (1 if b < 2 else (Bb * 2 / D / 4 if b == 2 else C_ * 2 / D / 4) * 1.0 if False else 1), .17, .15 * lvl, -.45); str_(t, ost[(k * 3) % 8] * 2, .11, .06 * lvl, .5, 4200)
        if k in (0, 3, 6, 8, 11, 14): taiko(t, (.75 if k in (0, 8) else .5) * lvl, 74 if k % 8 == 0 else 96, (-.3, .3)[k % 2])
        if k in (4, 12): snap(t, .55 * lvl); taiko(t, .5 * lvl, 128)
        add(flt(nz(.05), 7000, "high") * np.exp(-T(.05) / .012), t, .16 * lvl * (1.3 if k % 2 else .8), .35, .1); t += .125; i += 1
boom(10, 1.0); braam(10, D * 2, 2.0, .55); drive(10, 16.95); braam(12, D * 2, 1.0, .35); braam(14, Bb, 1.8, .5); boom(14, .7); braam(16, C_, .95, .42)
for i in range(8): snap(16.5 + i * .0625, .15 + .05 * i, 0)
for n in ("chase", "prun", "proof", "legs", "face"):
    a, b = SHOTS[n][0] / FPS, SHOTS[n][1] / FPS; t = a + .05; i = 0
    while t < b: step(t, .42, -.2 if i % 2 else .2); t += 7.75 / 24; i += 1
    for _ in range(int((b - a) * 16)): step(rng.uniform(a, b), .13, rng.uniform(-.9, .9))
for n in ("prun", "top", "pslide", "proof", "pdown", "car", "legs", "face"): whoosh(at(n), .42, .45, pan=rng.uniform(-.4, .4))
q = T(41 / 24); add((flt(nz(41 / 24), [500, 4200], "band") * (.5 + .5 * np.sign(np.sin(2 * np.pi * 27 * q))) * .8 + .15 * saw(92, q)) * env(q, .1, .05, 41 / 24), at("pslide"), .32, .2, .5); add(flt(nz(1.0), [500, 5000], "band") * np.exp(-T(1.0) / .22), at("pslide", 11), .55, -.2, .3)
boom(at("shutter", 41), .9, 60, 1.2); add(sum(np.sin(2 * np.pi * f * T(1.2)) * np.exp(-T(1.2) / a) for f, a in ((311, .2), (523, .15), (847, .1), (1290, .06))), at("shutter", 41), .16, 0, .9)
for f in (16, 34): whoosh(at("prun", f), .6, .35, 400, 5000, -.3 if f < 20 else .3)  # 振り返り
for i in range(9): add(flt(nz(.10), [500, 1800], "band") * np.hanning(int(.10 * SR)), at("prun", 6 + i * 4.6), .34, rng.uniform(-.7, .7), .3)  # 近い息づかい
# 跳ぶ: 音が消える
add(flt(nz(2.4), [200, 900], "band") * np.sin(np.pi * np.linspace(0, 1, int(2.4 * SR))) ** 1.2, 16.95, .42, 0, .4); whoosh(17.35, .5, .7); pad(17.0, (D * 8, A * 8, F * 16), 2.3, .055, 2400); heart(17.55, .55); heart(18.35, .6); riser(18.1, 18.98, .30)
# 着地から
hit = at("land", 3); boom(hit, 1.1, 50, 1.6); splash(hit, .8); braam(hit, D * 2, 1.4, .55); drive(19.5, 23.45, 1.08)
q = T(2.0); u = q / 2.0; add(np.tanh(2 * saw(1, np.cumsum(70 + 90 * np.sin(np.pi * u ** .8)) / SR, 3, .02)) * (u ** 1.5) * np.minimum(1, (2.0 - q) / .5) * .5, at("car"), .30, .3, .3)
q = T(.95); add((np.sin(2 * np.pi * np.cumsum(1050 + 160 * np.sin(2 * np.pi * 3 * q) - 260 * q) / SR + 2.5 * flt(nz(.95), 500)) * .6 + flt(nz(.95), [900, 3000], "band") * .5) * env(q, .08, .3, .95), at("car", 17), .30, .1, .5); splash(at("car", 20), .5); braam(21, Bb, .9, .42); braam(22, C_, 1.2, .5)
q = T(.09); [add(np.sin(2 * np.pi * 1760 * q) * env(q, .003, .02, .09), at("cctv2", f), .20, 0, .5) for f in (3, 7)]; [taiko(at(n), .9, 60) for n in ("cctv2", "legs", "face", "clock")]
for f in (0, 6): q = T(.22); add(np.sign(np.sin(2 * np.pi * 740 * q)) * env(q, .005, .05, .22), at("clock", f), .10, 0, .6)
boom(at("ring"), .9); pad(23.4, (D * 2, D * 2 * 1.059, A * 2), 2.1, .20, 700); [heart(23.5 + i * .5, .5 + .1 * i) for i in range(4)]; [tick(23.5 + i * .25, .24, i % 2 == 0) for i in range(8)]; riser(23.9, 25.46, .55)
# 題名
cut = at("title")
for b in (dry, wet): i = int((cut - .03) * SR); b[i:i + int(.03 * SR)] *= np.linspace(1, 0, int(.03 * SR))[:, None]; b[i + int(.03 * SR):] *= .25
boom(cut + .04, 1.2, 40, 3.0); braam(cut + .04, D, 2.8, .55); pad(cut + .1, (D * 4, A * 4, D * 8), 3.0, .07, 1500); boom(28.0, .5)
for i in range(3): tick(28.5 + i * .5, .26, i % 2 == 0)
q = T(.12); add(np.sin(2 * np.pi * 1760 * q) * env(q, .003, .03, .12), 29.55, .22, 0, .8); pad(28.4, (D * 2, A * 2, D * 4), 1.7, .10, 400)

ir = rng.standard_normal((int(2.6 * SR), 2)) * np.exp(-T(2.6) / .55)[:, None]; ir = np.c_[flt(ir[:, 0], [160, 5200], "band"), flt(ir[:, 1], [160, 5200], "band")]; ir /= np.sqrt((ir ** 2).sum(0)); W_ = np.c_[fftconvolve(wet[:, 0], ir[:, 0]), fftconvolve(wet[:, 1], ir[:, 1])][:N]; g = np.ones(N); i = int(cut * SR); g[i - 400:i + 1200] = .15; g[i + 1200:i + 9600] = np.linspace(.15, 1, 8400)
m = dry[:N] + W_ * .55 * g[:, None]; m[int(16.96 * SR):int(17.0 * SR)] *= .4
vo = np.zeros(N)
for i, l in enumerate(json.load(open(f"{H}/script.json"))["lines"]):
    w = wave.open(f"{O}/vo{i}.wav"); a = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768; p = int(l["t"] * SR); a = a / (np.sqrt((a[np.abs(a) > .02] ** 2).mean()) + 1e-9) * .15; a = a[:N - p]; vo[p:p + len(a)] += a
vo = flt(vo, 70, "high"); vo = np.tanh(vo * 1.5) / 1.2 + .30 * flt(vo, 220); vr = np.c_[fftconvolve(vo, ir[:, 0]), fftconvolve(vo, ir[:, 1])][:N] * .10
e = np.convolve(np.abs(vo[::48]), np.ones(140) / 140, "same"); e = np.interp(np.arange(N), np.arange(len(e)) * 48, e); duck = 1 - .62 * np.clip(e / .05, 0, 1); m = np.tanh(m * .62) * duck[:, None]; m = m / np.abs(m).max() * .74
y = m * .92 + vo[:, None] * 1.15 + vr; y[-int(.12 * SR):] *= np.linspace(1, 0, int(.12 * SR))[:, None]; y = np.tanh(y * 1.05); y = y / np.abs(y).max() * .94
w = wave.open(f"{O}/mix.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes()); w.close()
s = lambda x, a, b: 20 * np.log10(np.sqrt((x[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)
for i in range(0, 30, 2): print(f"{i:2}-{i+2:2}s 全体{s(y, i, i+2):6.1f}dB 声{s(vo, i, i+2):6.1f} 曲{s(m, i, i+2):6.1f}")
