"""音楽と効果音をすべて計算で作り、声と混ぜる（自作）-> out/mix.wav"""
import json, os, wave
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt
H = os.path.dirname(os.path.abspath(__file__)); O = f"{H}/out"; J = json.load(open(f"{O}/timed.json")); FPS, S = J["fps"], J["shots"]; SR = 48000; N = J["frames"] * SR // FPS; rng = np.random.default_rng(7)
dry, wet = np.zeros((N + SR * 6, 2)), np.zeros((N + SR * 6, 2)); T = lambda d: np.arange(int(d * SR)) / SR; AT = {s["id"]: s["f0"] / FPS for s in S}; END = {s["id"]: s["f1"] / FPS for s in S}
flt = lambda x, f, k="low", o=2: sosfilt(butter(o, f, k, fs=SR, output="sos"), x)
nz = lambda d: rng.standard_normal(int(d * SR))


def add(x, t, g=1.0, pan=0.0, rv=.25):
    i = int(t * SR); j = min(len(dry), i + len(x)); x = x[:j - i]; s = np.c_[x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)] * 1.414 * g; dry[i:j] += s; wet[i:j] += s * rv


def env(t, a, r, d): return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, (d - t) / r))
def saw(f, t, n=5, det=.006): return sum(2 * ((f * (1 + det * (k - (n - 1) / 2) / n * 2) * t + rng.random()) % 1) - 1 for k in range(n)) / n
def boom(t, g=1.0, f=46, d=2.2): q = T(d); add(np.sin(2 * np.pi * (f * q + 2.75 * (1 - np.exp(-q / .05)))) * np.exp(-q / (d * .28)), t, g, 0, .15); add(flt(nz(.5), 900) * np.exp(-T(.5) / .06), t, g * .8, 0, .8)
def thump(t, g=.6, f=52): q = T(.5); add(np.sin(2 * np.pi * (f * q + 1.6 * (1 - np.exp(-q / .03)))) * np.exp(-q / .12), t, g, 0, .2)
def heart(t, g=.6): thump(t, g); thump(t + .2, g * .65, 47)
def tick(t, g=.2, hi=True): q = T(.05); add((np.sin(2 * np.pi * (2500 if hi else 1900) * q) + .5 * np.sin(2 * np.pi * 4700 * q)) * np.exp(-q / .006), t, g, -.25 if hi else .25, .5)
def whoosh(t, g=.3, d=.4, lo=400, hi=3500, pan=0): w = nz(d); u = np.linspace(0, 1, len(w)); add(flt(w, [lo, hi], "band") * np.sin(np.pi * u ** 1.5) ** 2, max(0, t - d * .6), g, pan, .3)
def card(t, g=.5, pan=0): add(flt(nz(.16), [1500, 9000], "band") * np.exp(-T(.16) / .035) * np.minimum(1, T(.16) / .008), t, g * .5, pan, .2); q = T(.12); add((np.sin(2 * np.pi * 170 * q) * .8 + flt(nz(.12), 2600)) * np.exp(-q / .014), t + .07, g, pan, .25)
def slide(t, d, g=.3, pan=0): add(flt(nz(d), [2200, 8000], "band") * env(T(d), .05, .12, d) * (.7 + .3 * np.sin(2 * np.pi * 11 * T(d))), t, g, pan, .2)
def metal(t, g=.2, k=1.0, d=.9, pan=0): q = T(d); add(sum(a * np.sin(2 * np.pi * f * k * q) * np.exp(-q / r) for f, a, r in ((2350, 1, .22), (3710, .7, .15), (5230, .5, .09), (7110, .3, .05))), t, g, pan, .5)
def coins(t, g=.16, pan=.4): [metal(t + i * .045 + rng.uniform(0, .02), g * rng.uniform(.5, 1), rng.uniform(.9, 1.5), .4, pan) for i in range(7)]
def pad(t, fs, d, g=.1, c=700):
    for i, f in enumerate(fs): q = T(d); add(flt(saw(f, q, 6, .01), c) * env(q, min(.8, d * .3), min(1.0, d * .3), d), t, g, (-.6, 0, .6)[i % 3], .5)
def pluck(t, f, g=.2, pan=0): q = T(1.1); add(flt(np.sin(2 * np.pi * f * q) + .5 * np.sin(4 * np.pi * f * q) * np.exp(-q / .15) + .25 * np.sin(6 * np.pi * f * q) * np.exp(-q / .08), 2600) * np.exp(-q / .30) * np.minimum(1, q / .004), t, g, pan, .3)
def bell(t, f, g=.16, d=2.4): q = T(d); add((np.sin(2 * np.pi * f * q) + .35 * np.sin(2 * np.pi * f * 2.01 * q) * np.exp(-q / .3)) * np.minimum(1, q / .004) * np.exp(-q / .7), t, g, rng.uniform(-.3, .3), .8)
def riser(t0, t1, g=.25): d = t1 - t0; q = T(d); u = q / d; add((flt(nz(d), [600, 6000], "band") * .6 + saw(73.4, q) * .3 * u + np.sin(2 * np.pi * np.cumsum(180 * 2 ** (2 * u)) / SR) * .3) * u ** 2.4 * np.minimum(1, (d - q) / .02), t0, g, 0, .3)


D, F, G, A, Bb, C = 36.71, 43.65, 49.0, 55.0, 58.27, 65.41; BASS = [D * 2, D * 2, F * 2, A * 2, G * 2, G * 2, F * 2, C * 2 * .944]
def walk(a, e, lvl=1.0, hat=True):
    """低い弦が歩く、カード勝負の音楽（100拍/分）"""
    b = .6; i = 0
    while a + i * b < e - .15:
        t = a + i * b; pluck(t, BASS[i % 8], .42 * lvl, 0)
        if i % 2: pluck(t + b / 2, BASS[(i + 1) % 8] * 2, .10 * lvl, .4)
        if hat: tick(t + b / 2, .05 * lvl, i % 2 == 0)
        if i % 8 == 0: pad(t, (D * 4, F * 4, A * 4) if i % 16 == 0 else (G * 2, Bb * 2, D * 4), min(b * 8, e - t) + .4, .055 * lvl, 800)
        i += 1
def pulse(a, e, g0=.45, g1=.65, b=.75):
    t = a
    while t < e - .2: u = (t - a) / (e - a); heart(t, g0 + (g1 - g0) * u); t += b * (1 - .25 * u)


# ---------- 音楽 ----------
walk(.0, END["quit"], .9); pad(AT["bet"], (D * 2, A * 2, D * 4), END["cuff"] - AT["bet"] + .3, .12, 520); walk(AT["bet2"], END["choose"], .75)
pulse(AT["hover"], AT["none"] + 1.3); pad(AT["hover"], (D * 2, D * 4 * 1.06, A * 4), AT["none"] + 1.4 - AT["hover"], .06, 700)
pad(AT["none"] + 1.35, (D * 2, A * 2, F * 4), END["what"] - AT["none"] - 1.35, .10, 600); boom(AT["black"], .7); walk(AT["black"], END["sure"], 1.05)
pulse(AT["sleeve"], AT["flip3"] + 1.2, .4, .8, .8); pad(AT["sleeve"], (D * 2, D * 2 * 1.06, A * 2), END["flip12"] - AT["sleeve"] + .3, .10, 420); riser(AT["flip3"], AT["flip3"] + 1.45, .26)
pad(AT["why"], (D * 2, F * 2, A * 2 * 1.06), END["why"] - AT["why"], .12, 500); walk(AT["red"], END["swap"], 1.0)
for i, ch in enumerate([(Bb, F * 2, D * 4), (F * 2, C * 2, A * 4), (C, G * 2, C * 4), (D * 2, A * 2, F * 4)]):  # 解決
    t = AT["back"] + i * 2.0
    if t < N / SR - .5: pad(t, ch, min(2.4, N / SR - t), .17, 1300); [bell(t + j, [F * 8, D * 8, A * 8, C * 8, G * 8, A * 8, F * 8, D * 8][i * 2 + j], .12) for j in (0, 1) if t + j < N / SR - .3]
# ---------- 効果音 ----------
for i in range(5):
    t = AT["lose"] + i * .92; card(t + .30, .65, -.1); thump(t + .36, .5 + .06 * i, 60)
    if i < 4: coins(t + .50); slide(t + .55, .3, .12, -.3)
a = AT["plead"]; whoosh(a + 1.12, .25); slide(a + 1.5, .22, .10); slide(a + 1.86, .25, .10)
a = AT["rule"]; [card(a + 3.25 + j * .28, .5, (-.4, 0, .4)[j]) for j in range(3)]; slide(a + 4.6, .6, .16, -.2); slide(a + 5.3, .6, .16, .2); bell(a + 1.5, A * 16, .08)
a = AT["key"]; metal(a + .2, .10); metal(a + 2.5, .14, .9); a = AT["bet"]; metal(a + .58, .22, .8); thump(a + .58, .7, 70)
a = AT["bet2"]; whoosh(a + 1.25, .3); [metal(a + 1.3 + i * .16, .045, rng.uniform(.8, 1.3), .7, rng.uniform(-.7, .7)) for i in range(7)]; whoosh(a + 2.55, .2)
a = AT["cuff"]; slide(a + 1.5, .5, .10); slide(a + 2.5, .5, .08); boom(AT["what"], .35, 50, 1.2)
a = AT["sleeve"]; slide(a + 1.35, 1.3, .22, .3); a = AT["flip12"]; [(card(a + x, .8, p), thump(a + x + .1, .8, 56)) for x, p in ((.88, -.4), (2.53, 0))]
a = AT["flip3"]; card(a + 1.45, .9, .2); boom(a + 1.62, 1.1, 40, 2.8); boom(AT["why"], .5, 44, 1.4)
a = AT["red"]; whoosh(a + .3, .3); bell(a + .45, D * 16, .14); bell(a + .55, A * 16, .10)
a = AT["swap"]; whoosh(a + .1, .45, .6); slide(a + .7, 1.3, .20, -.2); slide(a + 2.5, 1.3, .22, .2); bell(a + 2.6, D * 16, .10)
a = AT["back"]; [metal(a + 1.3 + i * .05, .05, rng.uniform(.75, 1.4), .6, rng.uniform(-.8, .8)) for i in range(34)]; a = AT["end"]; metal(a + 1.5, .18, .85); boom(a + 2.3, .55, 40, 2.4)
# 店のざわめき
q = N / SR; m = flt(nz(q), [180, 900], "band") * (.6 + .4 * np.interp(T(q), np.arange(0, q + 1, .4), rng.random(len(np.arange(0, q + 1, .4))))); add(m, 0, .028, -.3, .4); add(np.roll(m, SR), 0, .028, .4, .4)

ir = rng.standard_normal((int(1.8 * SR), 2)) * np.exp(-T(1.8) / .42)[:, None]; ir[:int(.012 * SR)] = 0; ir = np.c_[flt(ir[:, 0], 4200), flt(ir[:, 1], 4200)]; ir /= np.sqrt((ir ** 2).sum(0)); music = dry[:N] + .5 * np.c_[fftconvolve(wet[:, 0], ir[:, 0])[:N], fftconvolve(wet[:, 1], ir[:, 1])[:N]]
voice, duck = np.zeros((N, 2)), np.zeros(N)
for s in S:
    l = s["line"]
    if not l: continue
    w = wave.open(f"{O}/{l['wav']}"); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768; x = flt(x, 80, "high"); x *= .13 / np.sqrt(np.mean(x[np.abs(x) > .02] ** 2)); i = round((s["f0"] / FPS + l["at"]) * SR); x = x[:N - i]
    think = not l["env"]; rv = fftconvolve(x, ir[:, 0])[:N - i] * (.16 if think else .06); y = x + rv[:len(x)]; voice[i:i + len(x)] += y[:, None]; duck[i:i + len(x)] = 1
k = int(.18 * SR); duck = fftconvolve(np.pad(duck, k, mode="edge"), np.hanning(2 * k + 1) / np.hanning(2 * k + 1).sum(), "valid")[:N]
mix = music * (.62 * (1 - .68 * duck))[:, None] + voice * 1.25; fade = np.minimum(1, (N - np.arange(N)) / (SR * .5)); mix = np.tanh(mix * fade[:, None] * 1.05) * .92
print("声の区間: 声", round(20 * np.log10(np.sqrt(np.mean(voice[duck > .9] ** 2))), 1), "dB  音楽", round(20 * np.log10(np.sqrt(np.mean((music * .62 * .32)[duck > .9] ** 2))), 1), "dB / 最大", round(np.abs(mix).max(), 2))
w = wave.open(f"{O}/mix.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes()); w.close()
