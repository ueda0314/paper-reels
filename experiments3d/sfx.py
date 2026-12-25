"""ambient pad + sound effects synced to timed.json -> out/sfx.wav (48k mono)"""
import json, sys, wave, numpy as np
SR = 48000
T = json.load(open(sys.argv[1])); total = T["total"]; S = {s["id"]: s for s in T["scenes"]}
n = int(SR * (total + 0.5)); x = np.zeros(n)
t = np.arange(n) / SR
rng = np.random.default_rng(1)

def add(sig, at, g=1.0):
    i = int(at * SR); j = min(n, i + len(sig)); x[i:j] += g * sig[: j - i]

def env(d, a=0.005, r=None):
    k = np.arange(int(d * SR)) / SR
    e = np.minimum(1, k / a)
    return e * np.exp(-k / (r or d / 4))

CUE = T.get("sfx", {})
RK = CUE.get("rakugo")  # 落語: パッド・ドーン・場面ごとのシュッを使わず、拍子木と三味線ふうの音にする

def hyoshigi(at, g=.5):  # 拍子木: 堅い木を打つ短い高音
    d = .25; k = np.arange(int(d * SR)) / SR
    sig = (np.sin(2 * np.pi * 1850 * k) + .6 * np.sin(2 * np.pi * 2730 * k) + .3 * np.sin(2 * np.pi * 4100 * k)) * np.exp(-k / .035)
    add(sig + .4 * rng.standard_normal(len(k)) * np.exp(-k / .004), at, g)

def pluck(at, f, g=.25, d=1.4):  # 三味線ふうの撥音（Karplus-Strong）
    N = int(SR / f); buf = rng.uniform(-1, 1, N); out = np.zeros(int(d * SR))
    for i in range(len(out)):
        out[i] = buf[i % N]; buf[i % N] = .5 * (buf[i % N] + buf[(i + 1) % N]) * .996
    add(out * np.minimum(1, np.arange(len(out)) / 40), at, g)

if RK:
    hyoshigi(0.0); hyoshigi(0.32, .45)
    if "title" in S:
        st = S["title"]["start"]
        for j, f in enumerate([330, 440, 494, 659, 494, 440]):
            pluck(st + 0.05 + j * 0.22, f, .22)
    if "yawn" in S:  # のんびりした川の音（やわらかいノイズ）
        s = S["yawn"]; s0 = S.get("shisho2", s)
        d = s["start"] + s["len"] - s0["start"]; w = rng.standard_normal(int(d * SR))
        w = np.convolve(w, np.ones(400) / 400, "same") * np.sin(np.pi * np.arange(len(w)) / len(w)) ** .5
        add(w, s0["start"], 1.2)
    if "cite" in S:
        hyoshigi(S["cite"]["start"] + .05); hyoshigi(S["cite"]["start"] + .4, .45); hyoshigi(S["cite"]["start"] + .6, .4)

CHIP = CUE.get("chip")  # 昔のゲーム風: パッドとドーンの代わりに、矩形波の曲と短い合図音
def beep(at, f, d=.09, g=.1, duty=.5):
    k = np.arange(int(d * SR)) / SR
    sig = np.where((f * k) % 1 < duty, 1.0, -1.0) * np.minimum(1, k / .002) * np.minimum(1, (d - k) / .01)
    add(np.convolve(sig, np.ones(5) / 5, "same"), at, g)
if CHIP:
    A = [220, 261.6, 329.6, 440, 329.6, 261.6]; F = [174.6, 220, 261.6, 349.2, 261.6, 220]; G = [196, 246.9, 293.7, 392, 293.7, 246.9]
    for sid, step, g in CHIP.get("bgm", []):  # [場面, 1音の秒数, 音量]
        if sid not in S: continue
        s = S[sid]
        for j in range(int(s["len"] / step)):
            ch = [A, A, F, G][(j // 12) % 4]
            beep(s["start"] + j * step, ch[j % 6], step * .7, g, .25)
            if j % 3 == 0: beep(s["start"] + j * step, ch[0] / 2, step * 1.6, g * 1.3)
    for sid, at, kind in CHIP.get("cues", []):
        if sid not in S: continue
        b = S[sid]["start"] + at
        seq = {"start": [(0, 523, .1), (.14, 523, .1), (.28, 1047, .3)], "stop": [(0, 660, .12), (.13, 440, .25)],
               "clear": [(0, 523, .1), (.11, 659, .1), (.22, 784, .1), (.33, 1047, .35)],
               "alert": [(0, 880, .08), (.12, 880, .08), (.24, 880, .16)],
               "rewind": [(j * .035, 1400 - 45 * j, .03) for j in range(20)]}[kind]
        for o, f, d in seq: beep(b + o, f, d, .13)

# ambient pad: soft minor chord, slow swell; darker during dark scenes
pad = np.zeros(n)
for f, g in [(110, 1), (130.8, .6), (164.8, .7), (220, .35), (329.6, .15)]:
    pad += g * np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 0.11 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * t + f))
x += 0 if RK or CHIP else 0.035 * pad * np.minimum(1, t / 0.4)

# hook impact: sub drop + noise burst at 0
d = 1.6; k = np.arange(int(d * SR)) / SR
boom = np.sin(2 * np.pi * (70 * k - 12 * k * k)) * np.exp(-k / 0.45)
add(boom, 0.0, 0 if RK or CHIP else 0.55)
add(rng.standard_normal(int(.4 * SR)) * env(.4, .002, .06), 0.0, 0 if RK or CHIP else 0.12)

# heartbeat during hook2 (tension)
def thump(at, g):
    d = .25; k = np.arange(int(d * SR)) / SR
    add(np.sin(2 * np.pi * 55 * k) * np.exp(-k / .06), at, g)
h = None if CHIP else S.get("hook2")
for b in (np.arange(h["start"] + 0.2, h["start"] + h["len"], 0.85) if h else []):
    thump(b, .35); thump(b + .22, .22)

# whoosh on every scene change
for s in ([] if RK else T["scenes"][1:]):
    d = .35; w = rng.standard_normal(int(d * SR))
    w = np.convolve(w, np.ones(30) / 30, "same") * np.sin(np.pi * np.arange(len(w)) / len(w)) ** 2
    add(w, s["start"] - 0.12, 0.25)

# pop for labels / bubbles
def pop(at, f=880, g=.18):
    d = .12; k = np.arange(int(d * SR)) / SR
    add(np.sin(2 * np.pi * (f + 900 * k) * k) * np.exp(-k / .03), at, g)
for sid, at, f in CUE.get("pops", []):
    if sid in S: pop(S[sid]["start"] + at, f)
for sid in CUE.get("ticks", []):
    if sid not in S: continue
    s = S[sid]
    for b in np.arange(s["start"], s["start"] + s["len"], CUE.get("tick_every", 0.64)):
        add(rng.standard_normal(int(.02 * SR)) * env(.02, .0005, .004), b, .25)
for sid, at in CUE.get("buzz", []):  # harsh buzzer
    if sid in S:
        d = .5; k = np.arange(int(d * SR)) / SR
        add(np.sign(np.sin(2 * np.pi * 120 * k)) * np.exp(-k / .25) * (k < .45), S[sid]["start"] + at, .12)
# telephone ring: [scene, at, dur] -> 440+480Hz bursts, 20Hz warble
for sid, at, du in CUE.get("rings", []):
    if sid not in S: continue
    k = np.arange(int(du * SR)) / SR
    r = (np.sin(2*np.pi*440*k)+np.sin(2*np.pi*480*k)) * (0.6+0.4*np.sign(np.sin(2*np.pi*20*k))) * ((k % 1.2) < 0.8) * np.minimum(1, k/0.01)
    add(r, S[sid]["start"] + at, .07)
for sid, at in CUE.get("whooshes", []):  # long whoosh (object passing)
    if sid in S:
        d = 1.1; w = rng.standard_normal(int(d * SR))
        w = np.convolve(w, np.ones(60) / 60, "same") * np.sin(np.pi * np.arange(len(w)) / len(w)) ** 3
        add(w, S[sid]["start"] + at, 0.5)
for sid, at, dur in CUE.get("thumps", []):  # chest thumps (gorilla)
    if sid in S:
        for b in np.arange(0, dur, 0.17):
            d = .12; k = np.arange(int(d * SR)) / SR
            add(np.sin(2 * np.pi * 95 * k) * np.exp(-k / .035), S[sid]["start"] + at + b, .3)
for sid, t0, per, cnt in CUE.get("hooves", []):  # hoof taps on sand: [scene, first tap start, period, count]
    if sid not in S: continue
    for j in range(int(cnt)):
        d = .18; k = np.arange(int(d * SR)) / SR
        sig = np.sin(2 * np.pi * (140 - 200 * k) * k) * np.exp(-k / .04) + 0.35 * rng.standard_normal(len(k)) * np.exp(-k / .012)
        add(sig, S[sid]["start"] + t0 + per * (j + 0.6), .32)
for sid, at in CUE.get("coins", []):  # coin shower: bright metallic clinks
    if sid in S:
        for j in range(9):
            d = .18; k = np.arange(int(d * SR)) / SR; f = 2400 + 700 * rng.random()
            add((np.sin(2 * np.pi * f * k) + .5 * np.sin(2 * np.pi * f * 2.76 * k)) * np.exp(-k / .04), S[sid]["start"] + at + j * 0.07 + 0.03 * rng.random(), .07)
# outro chime
if "outro" in S:
    for j, f in enumerate([784, 988, 1175]):
        d = 1.2; k = np.arange(int(d * SR)) / SR
        add(np.sin(2 * np.pi * f * k) * np.exp(-k / .35), S["outro"]["start"] + 1.2 + j * .09, .12)

# ducking handled in ffmpeg; normalize
x = x / max(1e-9, np.abs(x).max()) * 0.5
w = wave.open(sys.argv[2], "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()
