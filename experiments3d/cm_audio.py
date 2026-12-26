"""会話劇のCM用: eps/<ep>/script.json（cast と lines）-> out/timed.json, out/mix.wav
声は Google Chirp3-HD（無料枠の中だけ。voice.py の仕組みで文字数を数える）。音楽と効果音は全部ここで合成する（外部の音源は使わない）。
usage: python3 cm_audio.py <ep>"""
import json, sys, os, subprocess, wave
import numpy as np
from voice import Narrator
SR = 48000; FPS = 30
ep = sys.argv[1]; d = f"eps/{ep}"; out = f"{d}/out"; os.makedirs(out, exist_ok=True)
sp = json.load(open(f"{d}/script.json"))

def load(p, pitch=1.0):
    """高さを上げる（子どもの声）。声道の長さごと縮めるので、速さだけ元に戻す"""
    af = f"aresample={SR}" + (f",asetrate={int(SR*pitch)},aresample={SR},atempo={1/pitch:.4f}" if pitch != 1 else "")
    b = subprocess.check_output(["ffmpeg", "-v", "error", "-i", p, "-af", af, "-ac", "1", "-f", "f32le", "-"])
    x = np.frombuffer(b, np.float32).astype(float)
    w = 480; e = np.sqrt(np.convolve(x**2, np.ones(w)/w, "same")); on = np.where(e > 0.012)[0]
    x = x[max(0, on[0]-1200): on[-1]+3600].copy()
    k = 480; x[:k] *= np.linspace(0, 1, k); x[-2400:] *= np.linspace(1, 0, 2400)
    e = np.sqrt(np.convolve(x**2, np.ones(w)/w, "same")); r = np.sqrt((x[e > 0.02]**2).mean())
    return x * 0.13 / r

# ---- 声（配役ごとに Narrator を作り、文字数を記録する）
lines = [(s, l) for s in sp["scenes"] for l in s["lines"]]
for who, c in sp["cast"].items():
    mine = [l for _, l in lines if l["who"] == who]
    nar = Narrator(f"{sp['slug']}-{who}", [{"text": l["text"], "speed": l.get("speed", c["speed"])} for l in mine], f"{out}/cache", gvoice=c["gvoice"])
    if nar.engine != "google":
        raise SystemExit("Google の声が使えないので中止（配役の声が変わってしまうため）")
    try:
        for i, l in enumerate(mine):
            p = f"{out}/l_{who}{i}.wav"; nar.synth(i, p); l["x"] = load(p, c.get("pitch", 1.0))
    finally:
        nar.finish()

# ---- 時間割り
t = 0; timed = []
for s in sp["scenes"]:
    end = 0; ls = []
    for l in s["lines"]:
        at = end + float(l["at"]) if isinstance(l["at"], str) else l["at"]
        du = len(l["x"]) / SR; end = max(end, at + du); l["t"] = t + at
        h = SR // FPS; env = [round(float(np.sqrt((l["x"][i:i+h]**2).mean())) / 0.2, 2) for i in range(0, len(l["x"]), h)]
        ls.append({"who": l["who"], "cap": l.get("cap", l["text"]), "at": round(at, 3), "dur": round(du, 3), "env": env})
    ln = s.get("len") or round((end + s["pad"]) * FPS) / FPS
    timed.append({"id": s["id"], "say": "", "head": [], "start": round(t, 4), "dur": round(end, 3), "len": round(ln, 4), "lines": ls}); t += ln
total = t
json.dump({"total": round(total, 3), "voice": "", "credit": "", "citation": sp["citation"], "scenes": timed}, open(f"{out}/timed.json", "w"), ensure_ascii=False)
S = {s["id"]: s for s in timed}
n = int(SR * total) + SR
vo = np.zeros(n); mus = np.zeros((n, 2)); fx = np.zeros(n); rng = np.random.default_rng(3)
for _, l in lines:
    i = int(l["t"] * SR); g = l.get("gain", 1.0); vo[i:i+len(l["x"])] += l["x"] * g

# ---- 音楽: ウクレレ風のはじき＋鉄琴＋ベース＋手拍子。明るい → しょんぼり → 明るい
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def put(b, sig, at, g=1.0, pan=0.0):
    i = int(at * SR)
    if i < 0 or i >= n: return
    sig = sig[: n - i]
    if b.ndim == 2:
        b[i:i+len(sig), 0] += sig * g * (1 - max(0, pan)); b[i:i+len(sig), 1] += sig * g * (1 + min(0, pan))
    else: b[i:i+len(sig)] += sig * g
_pc = {}
def pluck(m, du=1.1):
    if m in _pc: return _pc[m]
    k = np.arange(int(du * SR)) / SR; f = hz(m); y = 0
    for h in range(1, 9): y = y + np.sin(2*np.pi*f*h*k*(1+0.0004*h*h)) * np.sin(np.pi*h*0.22) / h**1.1 * np.exp(-k*(3.2+1.6*h))
    _pc[m] = y * np.minimum(1, k/0.002); return _pc[m]
def bell(m, du=1.4):
    k = np.arange(int(du * SR)) / SR; f = hz(m)
    return (np.sin(2*np.pi*f*k)*np.exp(-k*4) + .35*np.sin(2*np.pi*f*3.93*k)*np.exp(-k*11)) * np.minimum(1, k/0.001)
def bass(m, du=.45):
    k = np.arange(int(du * SR)) / SR; f = hz(m)
    return (np.sin(2*np.pi*f*k) + .3*np.sin(4*np.pi*f*k)) * np.exp(-k*5) * np.minimum(1, k/0.006)
def soft(ms, du):
    k = np.arange(int(du * SR)) / SR; y = 0
    for m in ms:
        for dt in (-.12, .12): y = y + np.sin(2*np.pi*(hz(m)+dt*2)*k) + .2*np.sin(4*np.pi*hz(m)*k)
    return y * np.minimum(1, k/.25) * np.minimum(1, (du-k)/.4)
def clap():
    k = np.arange(int(.12 * SR)) / SR; w = rng.standard_normal(len(k)); w = w - np.convolve(w, np.ones(24)/24, "same")
    return w * np.exp(-k*45)
C, F, G, Am, Dm, Em = [60,64,67,72], [60,65,69,72], [59,62,67,74], [60,64,69,76], [62,65,69,74], [59,64,67,71]
root = {id(C):36, id(F):41, id(G):43, id(Am):45, id(Dm):38, id(Em):40}
def groove(a, b, prog, mel, bpm=116, full=True):
    q = 60 / bpm; bar = 0; tt = a
    while tt < b - 0.05:
        ch = prog[bar % len(prog)]
        for e, (g, up) in enumerate([(1,0),(0,0),(.7,0),(.6,1),(0,0),(.6,1),(.8,0),(.55,1)]):
            at = tt + e*q/2 + (0.02 if e % 2 else 0)
            if g and at < b:
                for j, m in enumerate(ch[::-1] if up else ch): put(mus, pluck(m+12 if m < 60 else m), at + j*0.011, .05*g, .25)
        for e in (0, 2):
            if tt + e*q < b: put(mus, bass(root[id(ch)] + (7 if e else 0)), tt + e*q, .16)
        if full:
            for e in (1, 3):
                if tt + e*q < b: put(mus, clap(), tt + e*q, .05, -.2)
        for e, m in mel[bar % len(mel)]:
            if tt + e*q < b: put(mus, bell(m), tt + e*q, .055, -.3)
        tt += 4*q; bar += 1
st = lambda i: S[i]["start"]; en = lambda i: S[i]["start"] + S[i]["len"]
M1 = [[(0,76),(1,79),(1.5,81),(2,79)], [(0,77),(1,81),(2,84)], [(0,79),(.5,81),(1,79),(2,76)], [(0,74),(1,79),(2,74)]]
groove(0.0, st("dash") - .05, [C, F, C, G], M1)
# しょんぼり: 拍を止めて、短いピチカート
for j, (e, m) in enumerate([(0.1,69),(.55,68),(1.0,67),(1.45,66)]): put(mus, pluck(m-12), st("dad") + e, .13)
for e, ch in [(0, Am), (S["sorry"]["len"]*.5, Dm)]: put(mus, soft(ch[:3], S["sorry"]["len"]*.5+.3), st("sorry") + e, .012)
for j, m in enumerate([62, 60, 57]): put(mus, pluck(m), st("sorry") + .2 + j*.5, .10)
# お母さんが調べる: 期待が上がっていく
a, b = st("wait"), S["phone"]["lines"][1]["at"] + st("phone"); k = int((b - a) / .26)
for j in range(k): put(mus, pluck([60,64,67,72,62,65,69,74][j % 8] + (12 if j > k*.6 else 0)), a + j*.26, .06 + .05*j/k)
M2 = [[(0,84),(.5,83),(1,84),(2,79)], [(0,81),(1,84),(2,86)], [(0,88),(1,84),(1.5,81),(2,79)], [(0,83),(1,86),(2,83)]]
groove(b, st("b2b") + .15, [C, F, Am, G], M2, 120)
# 企業へのひと言とロゴ: 落ち着いた和音で終わる
B = S["b2b"]; q = B["len"] / 4
for j, ch in enumerate([F, G, Em, Am]):
    put(mus, soft(ch[:3], q+.4), st("b2b") + j*q, .011); put(mus, bass(root[id(ch)], 1.2), st("b2b") + j*q, .14)
    for i, m in enumerate(ch): put(mus, pluck(m), st("b2b") + j*q + i*q/4, .07, .2)
t0 = st("brand")
for j, (ch, at, du) in enumerate([(F, 0, 1.2), (G, 1.2, 1.2), (C, 2.4, total - t0 - 2.0)]):
    put(mus, soft(ch[:3], max(.8, du)), t0 + at, .013); put(mus, bass(root[id(ch)], 1.4), t0 + at, .16)
for i, m in enumerate([72, 76, 79, 84]): put(mus, bell(m, 2), t0 + 2.4 + i*.09, .075)

# ---- 効果音
def tone(f0, f1, du, a=.01, dec=6):
    k = np.arange(int(du * SR)) / SR; f = f0 + (f1 - f0) * k / du
    return np.sin(2*np.pi*np.cumsum(f)/SR) * np.minimum(1, k/a) * np.exp(-k*dec)
def noise(du, w, a=.05):
    k = np.arange(int(du * SR)) / SR; y = np.convolve(rng.standard_normal(len(k)), np.ones(w)/w, "same") * np.sqrt(w)
    return y * np.minimum(1, k/a) * np.minimum(1, (du-k)/a)
put(fx, noise(S["drive"]["len"]+.3, 60, .5), 0, .018)                       # 走行音
for j in (0, .22): put(fx, tone(1320, 1320, .3, .003, 12), st("dash") + .3 + j, .14)   # 残量の警告
k = np.arange(int(1.2 * SR)) / SR                                          # ぐぅ〜
gr = np.sin(2*np.pi*np.cumsum(95 + 28*np.sin(2*np.pi*3.1*k) + 25*k)/SR); gr = np.tanh(3*gr*(.6+.4*np.sin(2*np.pi*23*k))) * np.sin(np.pi*k/1.2)**.7
put(fx, np.convolve(gr, np.ones(20)/20, "same"), st("growl") + .3, .22)
for j in range(5): put(fx, tone(1900, 1500, .05, .001, 60), st("phone") + .35 + j*.17, .10)      # 入力
for j, f in enumerate((880, 1175, 1568)): put(fx, bell(69 + [12,17,22][j], 1), st("phone") + S["phone"]["lines"][1]["at"] - .15 + j*.07, .12)
put(fx, noise(1.4, 90, .4), st("arrive"), .02)
put(fx, tone(240, 120, .12, .001, 40), st("arrive") + 1.75, .5); put(fx, noise(.05, 4, .005), st("arrive") + 1.75, .10)  # カチッ
for j, m in enumerate((76, 83)): put(fx, bell(m, 1), st("arrive") + 1.98 + j*.12, .12)   # 充電開始
for j in range(4): put(fx, bell(96 + (j % 2)*2, .3), st("eat") + 1.6 + j*.37, .025)       # 食器
for j in range(5): put(fx, tone(520+90*j, 700+90*j, .12, .004, 18), st("window") + .5 + j*.42, .10)  # 充電が増える
put(fx, noise(.5, 12, .2), st("brand") - .15, .02)

# ---- まとめ: 声が出ているあいだは音楽を下げる
w = SR // 10; e = np.sqrt(np.convolve(vo**2, np.ones(w)/w, "same")); duck = 1 - .55*np.clip(e/.05, 0, 1)
duck = np.convolve(duck, np.ones(w)/w, "same")
mix = mus * duck[:, None] * 1.0 + (vo + fx*.8)[:, None]
N = int(SR * total); mix = mix[:N]; f = int(.7*SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
mix = np.tanh(mix / max(1, np.abs(mix).max()) * 1.05)
with wave.open(f"{out}/raw.wav", "wb") as o:
    o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(mix, -1, 1)*32000).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", f"{out}/raw.wav", "-af", "loudnorm=I=-15:TP=-1.5", "-ar", str(SR), f"{out}/mix.wav"], check=True)
print(ep, round(total, 2))
for s in timed: print(" ", s["id"], s["start"], s["len"], [(l["who"], l["at"], l["dur"]) for l in s["lines"]])
