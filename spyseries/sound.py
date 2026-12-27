"""音楽と効果音をすべて計算で作り、声と混ぜる（120BPM・ニ短調・4拍子。自作）-> out/ep<N>/mix.wav。usage: sound.py <話>"""
import json, os, sys, wave
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt
from script import WHO
H = os.path.dirname(os.path.abspath(__file__)); O = f"{H}/out/ep{sys.argv[1]}"; J = json.load(open(f"{O}/timed.json")); FPS, S = J["fps"], J["shots"]; SR = 48000; N = J["frames"] * SR // FPS; rng = np.random.default_rng(J["ep"])
dry, wet = np.zeros((N + SR * 6, 2)), np.zeros((N + SR * 6, 2)); T = lambda d: np.arange(int(d * SR)) / SR
flt = lambda x, f, k="low", o=2: sosfilt(butter(o, f, k, fs=SR, output="sos"), x)
nz = lambda d: rng.standard_normal(int(d * SR))
def add(x, t, g=1.0, pan=0.0, rv=.25):
    i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    j = min(len(dry), i + len(x)); x = x[:j - i]; s = np.c_[x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)] * 1.414 * g; dry[i:j] += s; wet[i:j] += s * rv
def saw(f, t, n=5, det=.006): return sum(2 * ((f * (1 + det * (k - (n - 1) / 2) / n * 2) * t + rng.random()) % 1) - 1 for k in range(n)) / n
def env(t, a, r, d): return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, (d - t) / r))
def boom(t, g=1.0, f=46, d=2.2): q = T(d); add(np.sin(2 * np.pi * (f * q + 2.75 * (1 - np.exp(-q / .05)))) * np.exp(-q / (d * .28)), t, g, 0, .15); add(flt(nz(.5), 900) * np.exp(-T(.5) / .06), t, g * .9, 0, .9)
def braam(t, f, d=1.8, g=.5): q = T(d); x = np.tanh((saw(f, q, 7, .012) + .8 * saw(f * 2, q, 5, .01) + .5 * saw(f * 3, q, 3)) * 1.6); m = np.exp(-q / (d * .3)); add((flt(x, 420) * (1 - m) + flt(x, 1900) * m) * env(q, .03, d * .5, d), t, g, 0, .7)
def taiko(t, g=.7, f=74, pan=0): q = T(.6); add(np.sin(2 * np.pi * (f * q + 2.2 * (1 - np.exp(-q / .03)))) * np.exp(-q / .13), t, g, pan, .4); add(flt(nz(.12), 2400) * np.exp(-T(.12) / .015), t, g * .5, pan, .6)
def snap(t, g=.3): add(flt(nz(.25), [900, 7000], "band") * np.exp(-T(.25) / .045), t, g, .2, .5)
def tick(t, g=.2, hi=True): q = T(.05); add((np.sin(2 * np.pi * (2900 if hi else 2100) * q) + .5 * np.sin(2 * np.pi * 5200 * q)) * np.exp(-q / .006), t, g, -.25 if hi else .25, .6)
def whoosh(t, g=.35, d=.5, lo=300, hi=3500, pan=0): w = nz(d); u = np.linspace(0, 1, len(w)); add((flt(w, lo * 2) * .5 + flt(w, [lo, hi], "band")) * np.sin(np.pi * u ** 1.6) ** 2, t - d * .62, g, pan, .4)
def riser(t0, t1, g=.3): d = t1 - t0; q = T(d); u = q / d; add((flt(nz(d), [600, 6000], "band") * .7 + saw(73.4, q) * .3 * u + np.sin(2 * np.pi * np.cumsum(180 * 2 ** (2.3 * u)) / SR) * .35) * u ** 2.4 * np.minimum(1, (d - q) / .02), t0, g, 0, .35)
def str_(t, f, d, g=.12, pan=0, c=2200): q = T(d); add(flt(saw(f, q, 4, .008), c) * env(q, .008, d * .55, d), t, g, pan, .35)
def pad(t, fs, d, g=.1, c=900):
    for i, f in enumerate(fs): q = T(d); add(flt(saw(f, q, 6, .01), c) * env(q, min(.9, d * .35), min(1.2, d * .3), d), t, g, (-.6, 0, .6)[i % 3], .6)
def bell(t, f, g=.16, d=2.2): q = T(d); add((np.sin(2 * np.pi * f * q) + .35 * np.sin(2 * np.pi * f * 2.01 * q) * np.exp(-q / .3) + .15 * np.sin(2 * np.pi * f * 3.98 * q) * np.exp(-q / .12)) * np.minimum(1, q / .004) * np.exp(-q / .6), t, g, rng.uniform(-.3, .3), .8)
def heart(t, g=.6): taiko(t, g, 52); taiko(t + .17, g * .7, 48)
def step(t, g=.25, pan=0): add(flt(nz(.09), [180, 1500], "band") * np.exp(-T(.09) / .016), t, g, pan, .25); add(flt(nz(.18), [2500, 9000], "band") * np.exp(-T(.18) / .04), t + .012, g * .3, pan, .25)
def knock(t, g=.8): q = T(.25); add((np.sin(2 * np.pi * 190 * q) * np.exp(-q / .035) + .6 * np.sin(2 * np.pi * 410 * q) * np.exp(-q / .018) + flt(nz(.25), 1800) * np.exp(-q / .008) * .7), t, g, .1, .6)
def beep(t, f=1760, g=.18, d=.09): q = T(d); add(np.sin(2 * np.pi * f * q) * env(q, .003, .02, d), t, g, 0, .5)
def siren(t, d, g=.08): q = T(d); add(np.tanh(3 * np.sin(2 * np.pi * np.cumsum(620 + 170 * np.sign(np.sin(2 * np.pi * 1.6 * q))) / SR)) * env(q, .05, .2, d), t, g, 0, .5)
def clang(t, g=.6): boom(t, g, 60, 1.2); add(sum(np.sin(2 * np.pi * f * T(1.4)) * np.exp(-T(1.4) / a) for f, a in ((233, .3), (377, .22), (589, .15), (921, .08))), t, g * .25, 0, .9)
def glitch(t, d, g=.2): q = T(d); add(np.sign(np.sin(2 * np.pi * np.repeat(rng.uniform(200, 3000, int(d / .04) + 1), int(.04 * SR) + 1)[:len(q)] * q)) * (np.repeat(rng.random(int(d / .05) + 1), int(.05 * SR) + 1)[:len(q)] > .5), t, g * .4, 0, .4)
def hum(t, d, g=.12): q = T(d); add((np.sin(2 * np.pi * 220 * q) + np.sin(2 * np.pi * 331 * q) * .6 + np.sin(2 * np.pi * 442 * q) * .4) * (1 + .4 * np.sin(2 * np.pi * 6 * q)) * env(q, .3, .4, d), t, g, 0, .6)
def train(t, d, g=.5): q = T(d); u = q / d; add((flt(nz(d), [60, 900], "band") * 1.2 + saw(58, q) * .3) * u ** 1.6 * np.minimum(1, (d - q) / .08), t, g, 0, .4)

D, F, G, A, Bb, C_ = 36.71, 43.65, 49.0, 55.0, 58.27, 65.41; ost = [D * 4, D * 4, F * 4, D * 4, A * 4, D * 4, G * 4, F * 4]; ROOT = [D, D, Bb / 2, C_ / 2]
def drive(t0, t1, lvl=1.0, full=True):
    i = int(np.ceil(t0 / .125 - 1e-6))
    while i * .125 < t1 - .06:
        t = i * .125; k = i % 16; b = (i // 16) % 4; root = ROOT[b]; q = T(.24); add(np.tanh(2.2 * flt(saw(root * 2, q, 3), 300 + 500 * (k % 4 == 0))) * np.exp(-q / .11), t, .30 * lvl, 0, .06); add(np.sin(2 * np.pi * root * q) * np.exp(-q / .16), t, .36 * lvl, 0, 0); str_(t, ost[k % 8], .17, .13 * lvl, -.45, 2200 if full else 1200)
        if full:
            str_(t, ost[(k * 3) % 8] * 2, .11, .05 * lvl, .5, 4200); add(flt(nz(.05), 7000, "high") * np.exp(-T(.05) / .012), t, .14 * lvl * (1.3 if k % 2 else .8), .35, .1)
            if k in (0, 3, 6, 8, 11, 14): taiko(t, (.7 if k in (0, 8) else .45) * lvl, 74 if k % 8 == 0 else 96, (-.3, .3)[k % 2])
            if k in (4, 12): snap(t, .5 * lvl); taiko(t, .45 * lvl, 128)
        elif k in (0, 8): taiko(t, .5 * lvl, 60)
        elif k % 4 == 2: tick(t, .12, k % 8 == 2)
        i += 1

BED = {**dict.fromkeys("chase run slide car train doors".split(), "drive"), **dict.fromkeys("tense alarm ring build cams lamps walk metro cube light coat".split(), "pulse"), **dict.fromkeys("sad knock mystery heart glitch wind pad quiet zero hit door trainhit".split(), "dark"), **dict.fromkeys("hope dawn reveal fin".split(), "warm"), **dict.fromkeys("title end leap".split(), "none")}
groups = []
for s in S:
    b = BED[s["sfx"] or "pad"]; a, e = s["f0"] / FPS, s["f1"] / FPS
    if groups and groups[-1][0] == b: groups[-1][2] = e
    else: groups.append([b, a, e])
DARK = [(D * 2, A * 2, F * 4), (Bb, F * 2, D * 4), (G * 2, D * 4, Bb * 2), (A, A * 2, C_ * 2 * 1.06)]; WARM = [(Bb, F * 2, D * 4), (F * 2, C_ * 2, A * 4), (C_, G * 2, F * 4 * .944 * 1.0), (D * 2, A * 2, F * 4)]; MEL = [F * 8, D * 8, C_ * 4, A * 4, Bb * 4, A * 4, G * 4, A * 4]
for b, a, e in groups:
    if b == "drive": drive(a, e)
    elif b == "pulse":
        drive(a, e, .62, False); pad(a, (D * 2, A * 2, D * 4), e - a + .4, .10, 420)
    elif b in ("dark", "warm"):
        t = a; i = 0
        while t < e - .1:
            d = min(4.0, e - t); ch = (DARK if b == "dark" else WARM)[i % 4]; pad(t, ch, d + .7, .15 if b == "dark" else .17, 520 if b == "dark" else 1100)
            for j in range(int(d / (1.0 if b == "warm" else 2.0))): bell(t + j * (1.0 if b == "warm" else 2.0) + .02, MEL[(i * 2 + j) % 8] * (1 if b == "warm" else .5), .10 if b == "warm" else .07)
            t += d; i += 1
OUT = {"coat", "faces5", "dad5", "idea", "hook", "title", "city", "cams", "nagi", "radio", "alert", "turn", "chase", "pov", "leap", "car", "ring", "face", "back", "gone", "empty", "trick", "stamp", "meet", "face2", "alive", "goal", "joke", "spot", "rrun", "rleap", "plead", "doubt", "caught", "alone", "idea", "street5", "alert5", "pov5", "ring5", "open5", "wall5", "look5", "no5", "shield", "fade5", "saw", "cams5", "after"}
for n_, s in enumerate(S):
    a, e, x, n = s["f0"] / FPS, s["f1"] / FPS, s["sfx"], s["id"]; d = e - a
    if n in OUT: add(flt(nz(d + .1), [700, 9000], "band") * env(T(d + .1), .05, .05, d + .1), a, .035, -.5, .1); add(flt(nz(d + .1), [700, 9000], "band") * env(T(d + .1), .05, .05, d + .1), a, .035, .5, .1)
    if x == "title": boom(a, 1.1, 40, 2.6); braam(a, D * 2, min(2.3, d), .5)
    elif x == "end": boom(a, .9, 40, 2.6); braam(a, D, d, .4); [tick(a + 1 + i * .5, .2, i % 2 == 0) for i in range(3)]
    elif x == "fin": pad(a, (Bb, F * 2, D * 4), d, .18, 1400); bell(a + .1, F * 8, .2, 3); bell(a + 1, D * 8, .16, 3)
    elif x in ("chase", "run", "slide", "train"):
        t = a + .05; i = 0
        while t < e: step(t, .34, -.2 if i % 2 else .2); t += 7.75 / 24; i += 1
        for _ in range(int(d * 9)): step(rng.uniform(a, e), .10, rng.uniform(-.9, .9))
        whoosh(a, .4)
        if x == "slide": add((flt(nz(d), [500, 4200], "band") * (.5 + .5 * np.sign(np.sin(2 * np.pi * 27 * T(d))))) * env(T(d), .1, .05, d), a, .22, .2, .5); clang(e - .12, .7)
        if x == "train": train(a, d, .6); q = T(1.6); add(flt(saw(311, q) + saw(370, q), 1800) * env(q, .05, .2, 1.6), a + 1, .10, 0, .7)
    elif x == "trainhit": train(a, 1.6, .55); boom(a + 1.55, .7); add(flt(nz(1.4), [80, 2500], "band") * (1 + .8 * np.sign(np.sin(2 * np.pi * 7 * T(1.4)))) * env(T(1.4), .05, .5, 1.4), a + 1.55, .45, .2, .4)
    elif x == "leap": whoosh(a + .8, .5, .8); add(flt(nz(d), [200, 900], "band") * np.sin(np.pi * np.linspace(0, 1, int(d * SR))) ** 1.2, a, .4, 0, .4); pad(a, (D * 8, A * 8, F * 16), d, .05, 2400); heart(a + .5, .55); heart(a + 1.4, .6); boom(a + d * .82, .9, 50, 1.4); step(a + d * .82, .7)
    elif x == "car": whoosh(a + .3, .5, .9, 200, 2500, -.4); q = T(.8); add((np.sin(2 * np.pi * np.cumsum(1050 + 160 * np.sin(2 * np.pi * 3 * q) - 260 * q) / SR) * .5 + flt(nz(.8), [900, 3000], "band") * .5) * env(q, .06, .3, .8), a + .8, .24, .1, .5); braam(a + 1.5, Bb, 1.0, .4)
    elif x == "ring": boom(a, .8); [heart(a + .4 + i * .75, .45 + .05 * i) for i in range(int((d - .4) / .75))]
    elif x == "heart": [heart(a + .1 + i * .8, .55) for i in range(int(d / .8))]
    elif x == "hit": boom(a, .9); braam(a, D * 2 * 1.059, min(2.0, d), .38)
    elif x == "alarm": siren(a, min(d, 1.5), .06); taiko(a, .8, 60)
    elif x == "zero": boom(a, .8); [bell(a + i * 1.1, D * 4, .30, 3) for i in range(3)]; q = T(.5); add(np.sin(2 * np.pi * np.cumsum(1400 * np.exp(-q / .12) + 60) / SR) * np.exp(-q / .13), a + .9, .16, .2, .5)
    elif x == "cams": tick(a, .2); q = T(.6); add(np.sin(2 * np.pi * np.cumsum(1500 * np.exp(-q / .15) + 60) / SR) * np.exp(-q / .16), a + d * .52, .24, .2, .5); boom(a + d * .52, .6)
    elif x == "cube": hum(a, d, .10); [bell(a + .3 + i * .12, D * 16 * r_, .07, 1.5) for i, r_ in enumerate((1, 1.2, 1.5, 2))]
    elif x == "glitch": glitch(a + .3, 1.2, .22); hum(a, d, .08)
    elif x == "knock":
        L = s["lines"]; t0 = (a + L[0]["at"] + L[0]["dur"] + .05) if L else a + .7; [knock(t0 + v, .85) for v in (0, .35, .60)]
    elif x == "coat": whoosh(a + d * .38, .7, .7, 250, 5000); snap(a + d * .5, .4)
    elif x == "door": u = {"shut": .92, "block": .6, "shut5": 2.05, "cellin": .05}.get(n, .3); add(flt(nz(.5), [300, 2500], "band") * env(T(.5), .1, .05, .5), a + u - .45, .25, -.3, .4); clang(a + u, .9)
    elif x == "doors": [clang(a + .5 + i * .09, .35) for i in range(9)]; [beep(a + .45 + i * .09, 1320, .08) for i in range(9)]
    elif x == "lamps": [(tick(a + .25 + i * .13, .3), taiko(a + .25 + i * .13, .3, 120)) for i in range(10)]
    elif x == "wind": add(flt(nz(d), [200, 900], "band") * (1 + .6 * np.sin(2 * np.pi * .4 * T(d))) * env(T(d), .2, .3, d), a, .25, 0, .4); boom(a, .5)
    elif x == "metro": add(flt(nz(d), [60, 500], "band") * env(T(d), .3, .3, d), a, .22, 0, .5); beep(a + .1, 880, .12, .25); beep(a + .4, 1108, .12, .4)
    elif x == "walk": [step(a + .2 + i * .52, .3, (-.2, .2)[i % 2]) for i in range(int((d - .3) / .52))]
    elif x == "reveal" and n in ("wall5", "faces5"): boom(a, .9); [bell(a + .3 + i * .1, MEL[i % 8] * (1 + i // 8), .06, 1.5) for i in range(24)]
    if n == "trick": pass
    if n_ + 1 < len(S) and S[n_ + 1]["sfx"] in ("title", "hit") and x not in ("leap", "title"): riser(max(a, e - 1.1), e - .02, .26)
    if s["timer"]: [tick(a + i * .5, .13, i % 2 == 0) for i in range(int(d / .5))]

ir = rng.standard_normal((int(2.6 * SR), 2)) * np.exp(-T(2.6) / .55)[:, None]; ir = np.c_[flt(ir[:, 0], [160, 5200], "band"), flt(ir[:, 1], [160, 5200], "band")]; ir /= np.sqrt((ir ** 2).sum(0)); m = dry[:N] + np.c_[fftconvolve(wet[:, 0], ir[:, 0]), fftconvolve(wet[:, 1], ir[:, 1])][:N] * .5
vo, vw = np.zeros(N + SR), np.zeros(N + SR); REMOTE = {("radio", "ツバメ"), ("vault", "ツバメ"), ("pov", "ツバメ"), ("ring", "ツバメ"), ("plat", "ツバメ"), ("jump", "ツバメ"), ("meet", "ツバメ"), ("count", "ナギ"), ("nagi2", "ナギ")}
for s in S:
    for l in s["lines"]:
        w = wave.open(l["wav"]); a = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768; a = a / (np.sqrt((a[np.abs(a) > .02] ** 2).mean()) + 1e-9) * .15; p = int((s["f0"] / FPS + l["at"]) * SR); a = flt(a, 80, "high")
        if WHO[l["who"]][5]: a = flt(a, [350, 4200], "band") * 1.25; a = a + .5 * np.r_[np.zeros(620), a[:-620]] + .3 * np.r_[np.zeros(1500), a[:-1500]]; vw[p:p + len(a)] += a * .5
        elif (s["id"], l["who"]) in REMOTE and l["who"] == "ツバメ": a = np.tanh(flt(a, [420, 3600], "band") * 3.2) / 1.9
        elif (s["id"], l["who"]) in REMOTE: vw[p:p + len(a)] += a * .6
        vo[p:p + len(a)] += a
vo, vw = vo[:N], vw[:N]; vo = np.tanh(vo * 1.5) / 1.2; vr = np.c_[fftconvolve(vo * .10 + vw * .4, ir[:, 0]), fftconvolve(vo * .10 + vw * .4, ir[:, 1])][:N]
e = np.convolve(np.abs(vo[::48]), np.ones(140) / 140, "same"); e = np.interp(np.arange(N), np.arange(len(e)) * 48, e); duck = 1 - .66 * np.clip(e / .05, 0, 1); m = np.tanh(m * .62) * duck[:, None]; m = m / np.abs(m).max() * .70
y = m * 1.05 + vo[:, None] * 1.25 + vr; y[-int(.5 * SR):] *= np.linspace(1, 0, int(.5 * SR))[:, None]; y = y / np.abs(y).max() * .94
w = wave.open(f"{O}/mix.wav", "w"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes()); w.close(); vv = np.abs(vo) > .03; print(sys.argv[1], "声/伴奏", round(20 * np.log10(np.sqrt((1.25 * vo[vv]) ** 2).mean() / np.sqrt(((m[vv] * 1.05) ** 2).mean())), 1), "dB")
