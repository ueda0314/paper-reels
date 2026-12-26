"""料理クイズ用の音: 軽いマリンバの伴奏 + 調理音（台本の sfx.cook = [場面, 秒, 種類, 長さ]）。sfx.py から呼ばれる"""
import wave, numpy as np
SR = 48000
def render(T, path):
    total = T["total"]; S = {s["id"]: s for s in T["scenes"]}; n = int(SR * (total + .5)); x = np.zeros(n); rng = np.random.default_rng(2)
    K = lambda d: np.arange(int(d * SR)) / SR
    def add(sig, at, g=1.):
        i = max(0, int(at * SR)); j = min(n, i + len(sig))
        if j > i: x[i:j] += g * sig[:j - i]
    def noise(d, w):  # w: ならし幅（大きいほど低い音）
        return np.convolve(rng.standard_normal(int(d * SR)), np.ones(w) / w ** .5, "same")
    def mar(f, d=.5):
        k = K(d); return (np.sin(2*np.pi*f*k) + .35*np.sin(2*np.pi*f*3.9*k)*np.exp(-k/.04)) * np.exp(-k/.16) * np.minimum(1, k/.002)
    quiz, ans = S["quiz"]["start"], S["ans"]["start"]
    # 伴奏 112bpm、C-Am-F-G。クイズのカウント中は止める
    b = 60 / 112 / 2; ch = [[262,330,392,523],[220,262,330,440],[175,220,262,349],[196,247,294,392]]
    pat = [0,2,1,3,2,1,3,2]; i = 0
    while i * b < total:
        t = i * b
        if not (quiz + .2 <= t < ans):
            c = ch[(i // 8) % 4]; add(mar(c[pat[i % 8]] * 2), t, .10)
            if i % 4 == 0: k = K(.35); add(np.sin(2*np.pi*c[0]/2*k)*np.exp(-k/.15), t, .16)
            if i % 2 == 1: add(noise(.04, 2) * np.exp(-K(.04)/.01), t, .02)
        i += 1
    # ドラムロールと正解のジャーン
    t = quiz + .2
    while t < ans - .12:
        g = .05 + .13 * (t - quiz) / (ans - quiz); add(noise(.06, 14) * np.exp(-K(.06)/.018), t, g); t += .052
    for c in ("c3", "c2", "c1"):  # 数えない台本もある
        if c in S: add(mar(880, .4), S[c]["start"], .35)
    k = K(1.8)
    for f in (523, 659, 784, 1047): add(np.sin(2*np.pi*f*k)*np.exp(-k/.5)*np.minimum(1,k/.004), ans, .13)
    add(noise(1.4, 3) * np.exp(-K(1.4)/.35), ans, .12)
    def one(kind, at, d):
        if kind == "thud": k = K(.25); add(np.sin(2*np.pi*(120-150*k)*k)*np.exp(-k/.06), at, .5); add(noise(.05,20)*np.exp(-K(.05)/.012), at, .15)
        elif kind == "plop": k = K(.16); add(np.sin(2*np.pi*(260+1500*k)*k)*np.exp(-k/.045), at, .35)
        elif kind in ("pops", "plops"):
            for a in np.arange(0, d, .15): one("plop", at + a, 0)
        else:
            d = d or 1; k = K(d); fade = np.minimum(1, np.minimum(k/.08, (d-k)/.2)).clip(0)
            if kind == "pour": add(noise(d, 22) * fade * (1+.4*np.sin(2*np.pi*9*k)), at, .10)
            elif kind == "sizzle": add(noise(d, 2) * fade * (.6+.4*np.abs(noise(d, 900)).clip(0,1)), at, .09)
            elif kind == "fire": add(noise(d, 70) * fade, at, .12); [add(noise(.02,2)*np.exp(-K(.02)/.004), at+a, .2) for a in rng.uniform(0, d, int(d*9))]
            elif kind == "bubble": [add(np.sin(2*np.pi*(180+rng.uniform(0,160)+900*K(.09))*K(.09))*np.exp(-K(.09)/.025), at+a, .16) for a in rng.uniform(0, d, int(d*12))]
            elif kind == "rustle": add(noise(d, 4) * fade * np.abs(np.sin(2*np.pi*5*k)), at, .08)
            elif kind == "shake":
                for a in np.arange(0, d, .13): add(noise(.07,2)*np.exp(-K(.07)/.02), at+a, .11)
            elif kind == "dirt":
                for a in np.arange(0, d, .28): add(noise(.22,40)*np.exp(-K(.22)/.06), at+a, .32)
            elif kind == "night": m = (np.sin(2*np.pi*2.2*k) > .2) * (np.sin(2*np.pi*28*k) > 0); add(np.sin(2*np.pi*4200*k) * m * fade, at, .035)
    for c in T["sfx"]["cook"]: one(c[2], S[c[0]]["start"] + c[1], c[3] if len(c) > 3 else 0)
    for s in T["scenes"][1:]:
        if s["id"] in ("c3", "c2", "c1"): continue
        k = K(.3); add(noise(.3, 26) * np.sin(np.pi*k/.3)**2, s["start"] - .1, .10)
    x = np.tanh(x * 3.2)  # 正解のジャーンだけが大きくならないよう、小さい調理音を持ち上げる
    x = x / max(1e-9, np.abs(x).max()) * .9
    w = wave.open(path, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype(np.int16).tobytes()); w.close()
