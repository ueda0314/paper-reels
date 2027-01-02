"""「無言の対比」の音: 低い持続音、心音、シャッター、1秒の秒読み、当選の和音（48kHz ステレオ）
usage: python3 sfx.py timing.json out.wav   ※全部ここで合成している（外部の音源は使わない）"""
import json, sys, wave
import numpy as np

SR = 48000
T = json.load(open(sys.argv[1]))
n = int(SR * T["total"])
t = np.arange(n) / SR
x = np.zeros((n, 2))
rng = np.random.default_rng(3)


def add(sig, at, g=1.0, pan=0.0):
    i = int(at * SR)
    m = min(n - i, len(sig))
    x[i:i + m, 0] += g * (1 - max(0, pan)) * sig[:m]
    x[i:i + m, 1] += g * (1 + min(0, pan)) * sig[:m]


def ks(d):
    return np.arange(int(d * SR)) / SR


def tone(f, d, dec, a=.004):
    k = ks(d)
    return np.sin(2 * np.pi * f * k) * np.exp(-k / dec) * np.minimum(1, k / a) * np.minimum(1, (d - k) / .02)


def boom(at, g):
    k = ks(1.6)
    add(np.sin(2 * np.pi * (72 * k - 14 * k * k)) * np.exp(-k / .4) * np.minimum(1, k / .004), at, g)


def heart(at, g):
    for d, h in ((0, 1), (.2, .65)):
        add(tone(58, .3, .07) + .4 * tone(116, .3, .04), at + d, g * h)


def shutter(at, g):
    for d in (0, .055):
        k = ks(.05)
        add(rng.standard_normal(len(k)) * np.exp(-k / .006) + .5 * np.sin(2 * np.pi * 1900 * k) * np.exp(-k / .008), at + d, g)


def riser(a, b, g):
    k = ks(b - a)
    u = k / k[-1]
    ph = 2 * np.pi * np.cumsum(180 + 520 * u ** 2) / SR
    w = np.convolve(rng.standard_normal(len(k)), np.ones(12) / 12, "same")
    add((.35 * np.sin(ph) + w) * u ** 2.2 * np.minimum(1, (k[-1] - k) / .02), a, g)


# 低い持続音（頭と終わりが同じ高さになるように、ループの長さに合わせた周期で揺らす）
pad = np.zeros(n)
for f, g in ((55, 1), (82.5, .55), (110, .5), (165, .18)):
    f = round(f * T["total"]) / T["total"]
    pad += g * np.sin(2 * np.pi * f * t) * (.75 + .25 * np.cos(2 * np.pi * 2 * t / T["total"] + f))
x += .05 * pad[:, None]

boom(0, .5)
for b in np.arange(.55, T["on"] - .2, .75):
    heart(b, .5)
shutter(T["on"], .4)
add(tone(1320, .5, .12), T["on"], .1)
for i in range(1, 4):
    add(tone(1000, .06, .012), T["on"] + i * .25, .22)
shutter(T["off"], .4)
boom(T["off"], .35)
add(tone(660, .3, .06), T["off"] + .2, .14, -.6)
add(tone(660, .3, .06), T["off"] + .32, .14, .6)
for b in np.arange(T["off"] + .7, T["real"] - .3, .6):
    heart(b, .55)
boom(T["real"], .3)
shutter(T["photo"], .35)
for j in range(40):  # 参加者40人が並ぶ
    add(tone(700 + 12 * j, .04, .01), T["ask"] + .025 * j, .05)
shutter(T["ask"] + 2, .3)
add(tone(520, .3, .06), T["expect"], .12)
add(tone(420, .3, .06), T["half"] + .2, .12)
add(tone(780, .35, .08), T["then"] + .7, .16, -.4)
W = T["num"]  # 「約68%」と言うところ
riser(T["then"] + .3, W, .22)
boom(W, .7)
for j, f in enumerate((261.6, 329.6, 392, 523.3, 784)):  # 当選の和音
    add(tone(f, 3.0, .9, .01) + .3 * tone(2 * f, 3.0, .5, .01), W + j * .035, .13, -.3 + .15 * j)
for j in range(14):  # 数字が上がる音
    add(tone(900 + 45 * j, .05, .012), W + .7 * (1 - (1 - j / 14) ** .5), .06)
for j in range(6):  # 投票用紙
    add(tone(600 + 40 * (j % 3), .06, .015), T["mean"] + .3 + .55 * j, .08, .4 - .15 * j)
add(tone(520, .3, .06), T["caveat"], .12)
add(tone(330, .4, .1), T["caveat"] + .5, .12)
add(tone(440, .5, .12), T["end"], .16)
add(tone(330, .8, .2), T["end"] + .15, .16)
heart(T["total"] - .9, .4)

x = np.tanh(1.3 * x / np.abs(x).max()) * .8
x[-int(.03 * SR):] *= np.linspace(1, 0, int(.03 * SR))[:, None]
w = wave.open(sys.argv[2], "wb")
w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
