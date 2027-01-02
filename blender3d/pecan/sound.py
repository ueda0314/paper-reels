"""音楽と効果音をすべて計算で作り、声と混ぜる -> out/mix.wav。前半は短調・速い鼓動と息、光で音がぬけ、後半は長調のやわらかい音と野原の音"""
import json, os, wave
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt
from shots import SHOTS, FPS, END
H = os.path.dirname(os.path.abspath(__file__)); O = f"{H}/out"; SR = 48000; N = END * SR // FPS; rng = np.random.default_rng(7)
dry, wet = np.zeros((N + SR * 8, 2)), np.zeros((N + SR * 8, 2)); at = lambda n, d=0.0: SHOTS[n][0] / FPS + d
T = lambda d: np.arange(int(d * SR)) / SR
flt = lambda x, f, k="low", o=2: sosfilt(butter(o, f, k, fs=SR, output="sos"), x)
nz = lambda d: rng.standard_normal(int(d * SR)); midi = lambda m: 440 * 2 ** ((m - 69) / 12)


def add(x, t, g=1.0, pan=0.0, rv=.25):
    i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    j = min(len(dry), i + len(x)); x = x[:j - i]; s = np.c_[x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)] * 1.414 * g; dry[i:j] += s; wet[i:j] += s * rv


def saw(f, t, n=5, det=.006): return sum(2 * ((f * (1 + det * (k - (n - 1) / 2) / n * 2) * t + rng.random()) % 1) - 1 for k in range(n)) / n
env = lambda t, a, r, d: np.minimum(1, t / a) * np.minimum(1, np.maximum(0, (d - t) / r))
def boom(t, g=1.0, f=46, d=2.0): q = T(d); add(np.sin(2 * np.pi * (f * q + 2.7 * (1 - np.exp(-q / .05)))) * np.exp(-q / (d * .28)), t, g, 0, .15); add(flt(nz(.5), 900) * np.exp(-T(.5) / .06), t, g * .7, 0, .8)
def taiko(t, g=.7, f=74, pan=0): q = T(.6); add(np.sin(2 * np.pi * (f * q + 2.2 * (1 - np.exp(-q / .03)))) * np.exp(-q / .13), t, g, pan, .4); add(flt(nz(.12), 2400) * np.exp(-T(.12) / .015), t, g * .5, pan, .6)
def whoosh(t, g=.35, d=.5, pan=0): w = nz(d); u = np.linspace(0, 1, len(w)); add((flt(w, 600) * .5 + flt(w, [300, 3500], "band")) * np.sin(np.pi * u ** 1.6) ** 2, t - d * .62, g, pan, .4)
def step(t, g=.25, pan=0): add(flt(nz(.09), [180, 1500], "band") * np.exp(-T(.09) / .016), t, g, pan, .25)
def grass_step(t, g=.12, pan=0): q = T(.22); add(flt(nz(.22), [900, 5200], "band") * np.sin(np.pi * q / .22) ** 1.5, t, g, pan, .1)
def breath(t, g=.2, d=.30, out=True): q = T(d); add((flt(nz(d), [500, 1700] if out else [1300, 3600], "band") + .6 * flt(nz(d), [2200, 3200] if out else [3000, 5200], "band")) * np.sin(np.pi * (q / d) ** (.6 if out else 1.4)) ** 1.6, t, g, .05, .12)
def pad(t, ms, d, g=.1, c=900, a=.35):
    for i, m in enumerate(ms): q = T(d); add(flt(saw(midi(m), q, 6, .01), c) * env(q, d * a, d * .35, d), t, g, (-.6, 0, .6)[i % 3], .6)
def pluck(t, m, g=.2, pan=0, d=2.2):  # やわらかい鍵盤
    q = T(d); f = midi(m); add((np.sin(2 * np.pi * f * q) + .35 * np.sin(4 * np.pi * f * q) * np.exp(-q / .25) + .12 * np.sin(6 * np.pi * f * q) * np.exp(-q / .1)) * np.exp(-q / (d * .27)) * np.minimum(1, q / .004), t, g, pan, .5)
def guitar(t, m, g=.2, pan=0, d=1.8):  # つまびく弦
    f = midi(m); p = int(SR / f); b = flt(rng.uniform(-1, 1, p), 5200); n = int(d * SR); y = np.zeros(n); y[:p] = b
    for i in range(p, n, p): k = min(p, n - i); prev = y[i - p:i]; y[i:i + k] = (.5 * prev + .5 * np.roll(prev, 1))[:k] * .994
    add(y * env(T(d)[:n], .001, .2, d), t, g, pan, .35)
def ding(t, m=84, g=.2): q = T(2.5); f = midi(m); add(sum(a * np.sin(2 * np.pi * f * r * q) * np.exp(-q / k) for r, a, k in ((1, 1, .8), (2.76, .4, .3), (5.4, .2, .12))), t, g, .2, .7)


# ---------- 前半 ----------
G0 = at("pant", .35); B = .5 / 1.12; ph = 2 * np.pi / 15.5 * FPS  # 足音は映像の走りと同じ周期
t = 0.0; i = 0
while t < G0:
    taiko(t, .62 if i % 2 == 0 else .42, 58 if i % 2 == 0 else 74, 0); taiko(t + B * .5, .20, 110, .3)
    for k in range(4): tt = t + k * B / 4; q = T(.14); m = [38, 38, 41, 38, 45, 38, 44, 41][(i * 4 + k) % 8] + (12 if (i // 8) % 2 else 0) - (0 if t < at("ptrophy") else -1); add(flt(saw(midi(m), q, 3), 900 + 90 * i) * np.exp(-q / .06), tt, .26 + .003 * i, -.3 if k % 2 else .3, .2)
    add(flt(nz(.05), 7000, "high") * np.exp(-T(.05) / .012), t + B / 2, .10, .3, .1); t += B; i += 1
for n, ms in (("prun", (38, 45, 53)), ("coin", (38, 46, 53)), ("cap", (36, 43, 51)), ("ptrophy", (39, 46, 54)), ("swarm", (38, 45, 56))): pad(at(n), ms, 5.4 if n != "swarm" else 3.4, .13, 700, .08)
for n in ("coin", "pclock", "cap", "mirror", "ptrophy"): boom(at(n), .75); whoosh(at(n), .45, .5, rng.uniform(-.4, .4))
boom(at("face"), .5); boom(at("swarm"), .8)
for a, b in (("prun", "pant"), ("beam", "popen")):
    t = at(a, .05); i = 0; e = at(b) if b != "pant" else G0
    while t < e: step(t, .42, -.2 if i % 2 else .2); t += 7.75 / 24; i += 1
t = .1; i = 0
while t < G0: breath(t, .16 + .10 * (at("face") < t < at("coin")), .26, i % 2 == 1); t += .323; i += 1
for i in range(26): ding(at("coin", .1 + 2.4 * rng.random()), int(rng.integers(88, 100)), .05 + .04 * rng.random())       # 硬貨
for i in range(20): add(np.sin(2 * np.pi * (2900 if i % 2 else 2200) * T(.05)) * np.exp(-T(.05) / .006), at("pclock", i * .125), .30, -.3 if i % 2 else .3, .5)  # 針
q = T(1.0); add((np.sin(2 * np.pi * 1950 * q) + np.sin(2 * np.pi * 2480 * q)) * (np.sin(2 * np.pi * 14 * q) > 0) * env(q, .02, .1, 1.0), at("pclock", 1.4), .08, 0, .5)  # 目覚まし
for i in range(26): q = T(.16); add(flt(nz(.16), [1500, 8000], "band") * np.sin(np.pi * q / .16) ** 2 * (1 + np.sin(2 * np.pi * 50 * q)), at("cap", 2.4 * rng.random()), .10, rng.uniform(-.8, .8), .2)  # 紙
for i in range(9): ding(at("mirror", i * .29), 96 + [0, 3, 7][i % 3], .06)
for i in range(5): taiko(at("ptrophy", .4 + i * .42), .55, 44, (-.5, .5)[i % 2])
d = at("pant", .3) - at("swarm", .2); q = T(d); add((flt(nz(d), [500, 5000], "band") * .6 + np.sin(2 * np.pi * np.cumsum(160 * 2 ** (2.2 * q / d)) / SR) * .3) * (q / d) ** 2.4 * np.minimum(1, (d - q) / .02), at("swarm", .2), .34, 0, .3); boom(at("pant", .3), .9, 40, 3)
# 立ち止まる: 音楽が消えて、息と心臓だけ
t = at("pant", .5); i = 0
while t < at("beam"): breath(t, .34 * (1 - .5 * (t - G0) / 6), .42, i % 2 == 0); t += .46 + .012 * i; i += 1
for i in range(5): taiko(at("pant", .6 + i * .78), .42 - .05 * i, 46); taiko(at("pant", .78 + i * .78), .28 - .04 * i, 42)
# ---------- 光 ----------
pad(at("pant", 2.0), (62, 69, 74), at("popen") - at("pant", 2.0), .075, 1500, .6); pad(at("plight"), (50, 57, 66, 74), at("popen") - at("plight") + .1, .10, 2200, .5)
for i, m in enumerate((74, 78, 81, 86)): pluck(at("plight", .5 + .5 * i), m, .13, .3)
def croak(t, g=.22, pan=0):
    for k in range(2): q = T(.16); add(np.sin(2 * np.pi * (620 + 260 * q / .16) * q) * (.55 + .45 * np.sin(2 * np.pi * 62 * q)) * np.sin(np.pi * q / .16) ** .8, t + k * .20, g, pan, .3)
croak(at("plight", .9)); t0, t1 = at("beam", .3), at("popen"); d = t1 - t0; q = T(d); u = q / d; add((flt(nz(d), [800, 9000], "band") * .5 + saw(midi(62), q) * .16 + saw(midi(69), q) * .12) * u ** 2.6 * np.minimum(1, (d - q) / .05), t0, .42, 0, .6)
for i in range(16): pluck(at("beam", .3 + i * .323), [62, 66, 69, 74, 78, 81][i % 6], .05 + .006 * i, (-.4, .4)[i % 2])
# ---------- 後半 ----------
S0 = at("popen", .15); ding(S0, 86, .10); BAR = 2.6; ch = [(50, 57, 62, 66, 69), (47, 54, 62, 66, 71), (43, 55, 59, 62, 69), (45, 52, 61, 64, 69)]; mel = [78, None, 81, 78, 76, None, 74, None, 73, 74, 76, None, 74, 71, 69, None]
w = np.c_[nz(N / SR), nz(N / SR)]; w = np.c_[flt(w[:, 0], [250, 1400], "band"), flt(w[:, 1], [250, 1400], "band")]; tt = np.arange(N) / SR; lv = np.clip((tt - S0) / 2.5, 0, 1) * (.5 + .3 * np.sin(tt * .9) + .2 * np.sin(tt * 2.3 + 1)); dry[:N] += w * (.050 * lv)[:, None]  # 風
j = 0; t = S0 + 1.5
while t < END / FPS - 1:
    c = ch[j % 4]; pad(t - .3, [m + (12 if m < 50 else 0) for m in c[1:4]], BAR + 1.0, .050, 1300, .3)
    for k, x in enumerate((0, 2, 3, 4, 3, 2, 3, 4)):
        if t + k * BAR / 8 < END / FPS - 1.6: guitar(t + k * BAR / 8, c[x], .30 if k == 0 else .20, -.25 + .07 * k)
    if t > at("ptree"):
        for k in range(4):
            m = mel[(j * 4 + k) % 16]
            if m and t + k * BAR / 4 < END / FPS - 2: pluck(t + k * BAR / 4, m, .085, .25)
    if t > at("ppizza"): [add(flt(nz(.05), [3000, 9000], "band") * np.exp(-T(.05) / .014), t + BAR / 4 * (1 + 2 * k), .10, .3, .3) for k in range(2)]
    t += BAR; j += 1
for i in range(26):  # 小鳥
    t = S0 + .4 + rng.random() * (END / FPS - S0 - 2); f = rng.uniform(2800, 4600); p = rng.uniform(-.8, .8)
    for k in range(int(rng.integers(2, 5))): d = rng.uniform(.05, .10); q = T(d); add(np.sin(2 * np.pi * (f + rng.uniform(-900, 900) * q / d) * q) * np.sin(np.pi * q / d) ** 2, t + k * .12, rng.uniform(.015, .04), p, .5)
for i in range(11): grass_step(at("popen", .1 + i * (.34 + .02 * i)), .15, (-.2, .2)[i % 2])
croak(at("popen", 1.15), .20, .2)
def cluck(t, g=.2, pan=0): d = rng.uniform(.07, .12); q = T(d); f = rng.uniform(480, 640); add(flt(saw(f, q * (1 + .9 * q), 2), [500, 2600], "band") * np.sin(np.pi * q / d) ** 1.2, t, g, pan, .15)
for x in (.05, .22, .42, 1.95, 2.1, 2.22): cluck(at("pcoop", x), .34, rng.uniform(-.5, .5))
q = T(.42); add(flt(saw(1, np.cumsum(560 + 420 * np.sin(np.pi * q / .42)) / SR, 2), [600, 3200], "band") * env(q, .03, .15, .42), at("pcoop", 2.28), .26, .3, .2)
for x, d in ((.55, .25), (.95, .5), (1.25, .4)): q = T(d); add(flt(nz(d), [250, 2600], "band") * np.sin(np.pi * q / d) ** 1.4, at("ppotato", x), .34, 0, .1)
for i in range(14): add(flt(nz(.04), 900) * np.exp(-T(.04) / .010), at("ppotato", 1.35 + rng.random() * .9), .5, rng.uniform(-.3, .3), .05)
for i in range(5): grass_step(at("pnegi", .1 + i * .4), .16, (-.3, .3)[i % 2])
fr = flt(nz(2.9), [120, 900], "band") * env(T(2.9), .3, .5, 2.9); add(fr, at("ppizza", -.05), .16, 0, .1)
for i in range(38): add(flt(nz(.02), [1500, 9000], "band") * np.exp(-T(.02) / .003), at("ppizza", rng.random() * 2.7), rng.uniform(.1, .4), rng.uniform(-.3, .5), .15)
q = T(.7); add(flt(nz(.7), [600, 3000], "band") * np.sin(np.pi * q / .7) ** 2, at("ppizza", .45), .16, 0, .1)
hum = np.zeros(int(5.4 * SR))
for k in range(34):  # 食卓のざわめき（言葉にならない声）
    d = rng.uniform(.12, .30); q = T(d); f = rng.choice([130, 155, 190, 225, 260]) * rng.uniform(.9, 1.15); x = flt(saw(f, q, 2), [rng.uniform(350, 600), rng.uniform(900, 1700)], "band") * np.sin(np.pi * q / d) ** 1.2; i0 = int(rng.random() * 4.9 * SR); hum[i0:i0 + len(x)] += x
add(hum * env(T(5.4)[:len(hum)], .5, .8, 5.4), at("ptable", -.05), .13, 0, .7)
for x in (.6, 1.3, 2.2, 2.7, 4.2): ding(at("ptable", x), int(rng.integers(98, 104)), .022)
croak(at("home", 1.15), .24, -.2); t = at("home", 1.7)
for k, m in enumerate((50, 57, 62, 66, 69, 74, 78)): guitar(t + k * .05, m, .24, -.3 + .1 * k, 2.8)
pluck(t + .35, 86, .10, .2, 2.6)

# ---------- 声・残響・まとめ ----------
S = json.load(open(f"{H}/script.json")); voice = np.zeros(len(dry)); duck = np.ones(len(dry))
for i, l in enumerate(S["lines"]):
    with wave.open(f"{O}/vo{i}.wav") as f: v = np.frombuffer(f.readframes(f.getnframes()), np.int16) / 32768
    v = flt(v, 80, "high"); v = v / np.sqrt(np.mean(v[np.abs(v) > .02] ** 2)) * .145; a = int(at(*l["at"]) * SR); big = l["kind"] == "big"; voice[a:a + len(v)] += v * (1.3 if big else 1); duck[max(0, a - 2400):a + len(v) + 4800] = .30 if big else (.40 if l["kind"] == "line" else .50)  # 追ってくるものの名前は、衝撃音に負けないように
duck = flt(np.r_[np.ones(SR), duck], 9, "low", 1)[SR:]; ir = rng.standard_normal((int(2.4 * SR), 2)) * np.exp(-np.arange(int(2.4 * SR)) / SR / .5)[:, None]; ir = np.c_[flt(ir[:, 0], [250, 6000], "band"), flt(ir[:, 1], [250, 6000], "band")]; ir /= np.sqrt((ir ** 2).sum(0)); L = len(dry)
rv = np.c_[fftconvolve(wet[:, 0], ir[:, 0])[:L], fftconvolve(wet[:, 1], ir[:, 1])[:L]]; late = np.zeros(L); late[int(at("popen") * SR):] = 1; m = (dry + rv * .55) * duck[:, None] * np.where(late > 0, 1.15, .52)[:, None]
vr = np.c_[fftconvolve(voice, ir[:, 0])[:L], fftconvolve(voice, ir[:, 1])[:L]] * .07; m = m + voice[:, None] + vr; m = np.tanh(m * 1.05); m = m[:N]; f = int(1.1 * SR); m[-f:] *= np.cos(np.linspace(0, np.pi / 2, f))[:, None] ** 1.2; m *= .89 / np.abs(m).max()
with wave.open(f"{O}/mix.wav", "wb") as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((m * 32767).astype(np.int16).tobytes())
for n, (a, b, _) in SHOTS.items(): x = m[a * SR // FPS:b * SR // FPS]; print(f"{n:8} {20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9):6.1f} dB  最大 {np.abs(x).max():.2f}")
