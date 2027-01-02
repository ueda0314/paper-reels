"""聞き取りの音を作る（VOICEVOX が要る）: python3 eps/cough/stim.py
「日曜日の朝、…メロンパンを買いました。」の「ロ」を完全に消し、せき（合成音）に替えた cough.wav と、消しただけの gap.wav。
*_tail.wav は種明かし用に「焼きたての」から切り出したもの。stim.json はモーラごとの時刻（scene.js が使う）。"""
import json, os, urllib.request, urllib.parse, io
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
B = "http://127.0.0.1:50021"; SR = 48000; SPK = 13; SPEED = 1.05  # 青山龍星
D = os.path.dirname(os.path.abspath(__file__)); _open = urllib.request.build_opener(urllib.request.ProxyHandler({})).open
TEXT, WORD, K = "日曜日の朝、駅前のパン屋さんで、焼きたてのメロンパンを買いました。", "メロンパン", 1
def post(p, body=b""):
    return _open(urllib.request.Request(B + p, data=body, headers={"Content-Type": "application/json"}, method="POST"), timeout=120).read()
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
def cough(dur, seed=3):  # せき: 破裂 → 息の雑音 → 短い声
    r = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR; w = r.standard_normal(n)
    noise = bp(w, 350, 900) * 1.3 + bp(w, 1100, 2200) * 1.2 + bp(w, 2500, 6500) * .9
    env = np.minimum(t / .004, 1) * (np.exp(-t / .045) + .55 * np.exp(-((t - .09) / .07) ** 2))
    f = 190 * np.exp(-t * 1.6); src = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .5
    voc = bp(src + .4 * w, 400, 1300) * np.exp(-((t - .13) / .06) ** 2)
    y = (noise * env + .9 * voc) * np.minimum((dur - t) / .04, 1); return y / np.abs(y).max()
rms = lambda v: float(np.sqrt((v ** 2).mean()))
q = json.loads(post("/audio_query?speaker=%d&text=%s" % (SPK, urllib.parse.quote(TEXT))))
q.update(speedScale=SPEED, outputSamplingRate=SR, outputStereo=False, prePhonemeLength=0.1, postPhonemeLength=0.3)
x = wavfile.read(io.BytesIO(post("/synthesis?speaker=%d" % SPK, json.dumps(q).encode())))[1].astype(float) / 32768
ms, t = [], 0.1
for ap in q["accent_phrases"]:
    for m in ap["moras"] + ([ap["pause_mora"]] if ap.get("pause_mora") else []):
        d = ((m["consonant_length"] or 0) + m["vowel_length"]) / SPEED; ms.append((m["text"], t, t + d)); t += d
kana = "".join(m[0] for m in ms); i = kana.index(WORD); c = j = 0
while c < i: c += len(ms[j][0]); j += 1
lab, a, b = ms[j + K]; assert lab == "ロ"; a -= .01; b += .005
ia, ib = int(a * SR), int(b * SR); f = int(.004 * SR)
g = np.ones(len(x)); g[ia:ib] = 0; g[ia - f:ia] = np.linspace(1, 0, f); g[ib:ib + f] = np.linspace(0, 1, f)
gap = x * g; y = gap.copy(); c1 = cough(b - a + .07); s = ia - int(.015 * SR)
y[s:s + len(c1)] += c1 * rms(x[ia:ib]) / rms(c1[ia - s:ib - s]) * 10 ** (8 / 20)  # 消した音より 8dB 大きく
n = .6 / max(np.abs(y).max(), np.abs(x).max())
pz = [m for m in ms if m[0] == "、"][-1]; cut = pz[2] - .06; ic = int(cut * SR)
def save(name, z): wavfile.write(f"{D}/{name}.wav", SR, (z * n * 32767).astype(np.int16))
save("cough", y); save("gap", gap); save("cough_tail", y[ic:]); save("gap_tail", gap[ic:])
json.dump({"gap": [round(a, 3), round(b, 3)], "cut": round(cut, 3), "moras": [[m[0], round(m[1], 3), round(m[2], 3)] for m in ms]},
          open(f"{D}/stim.json", "w"), ensure_ascii=False)
print("rms", rms(y * n), "peak", np.abs(y * n).max(), "len", len(x) / SR, "gap rms", rms(gap[ia:ib]))
