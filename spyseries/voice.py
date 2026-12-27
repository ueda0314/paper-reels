"""声を作り、1話を90秒に合わせて全カットの時刻を決める -> out/ep<N>/timed.json。usage: voice.py <話> ..."""
import json, os, re, sys, urllib.parse, urllib.request
import numpy as np
from script import EPS, READ, WHO
H = os.path.dirname(os.path.abspath(__file__)); TOTAL, FPS = 90.0, 24
op = urllib.request.build_opener(urllib.request.ProxyHandler({})); URL = "http://localhost:50021"
def post(p, q, body=None): return op.open(urllib.request.Request(f"{URL}/{p}?{urllib.parse.urlencode(q)}", json.dumps(body).encode() if body is not None else b"", {"Content-Type": "application/json"})).read()
def kana(s):
    for a in sorted(READ, key=len, reverse=True): s = s.replace(a, READ[a])
    return s.replace("|", "").lstrip("…")
def line(who, text, path, k):
    sp, v, pi, it = WHO[who][:4]; q = json.loads(post("audio_query", {"text": kana(text), "speaker": sp})); q.update(speedScale=v * k, pitchScale=pi, intonationScale=it, prePhonemeLength=.04, postPhonemeLength=.08, outputSamplingRate=48000, outputStereo=False)
    for a in q["accent_phrases"]:
        if a["pause_mora"]: a["pause_mora"]["vowel_length"] = min(a["pause_mora"]["vowel_length"], .30)
    w = post("synthesis", {"speaker": sp}, q); open(path, "wb").write(w); t = [.04]  # 字幕の切れ目は、読点ごとの長さから出す
    for a in q["accent_phrases"]:
        n = sum((m["consonant_length"] or 0) + m["vowel_length"] for m in a["moras"]); t[-1] += n / (v * k)
        if a["pause_mora"]: t[-1] += a["pause_mora"]["vowel_length"] / (v * k); t.append(0)
    d = (len(w) - 44) / 96000; ph = [p for p in re.split("(?<=[、。？！])", kana(text)) if p]; parts = text.split("|"); out = []; i = 0; at = 0.0; t = [x for x in t if x > 0]; ok = len(ph) == len(t)
    for p in parts:
        n = len([x for x in re.split("(?<=[、。？！])", kana(p)) if x]); clean = p.lstrip("…"); s = sum(t[i:i + n]) if ok and re.search("[、。？！]$", p) else None
        out.append([p, s]); i += n if s is not None else 0
        if s is None: ok = False
    if any(s is None for _, s in out): L = [len(kana(p)) for p in parts]; out = [[p, d * l / sum(L)] for p, l in zip(parts, L)]
    c = []
    for p, s in out: c.append([round(at, 3), round(at + s, 3), re.sub("[、。]$", "", p).replace("、", " ").replace("。", " ")]); at += s
    c[-1][1] = d; return d, c
for n in map(int, sys.argv[1:]):
    ep = EPS[n - 1]; O = f"{H}/out/ep{n}"; os.makedirs(O, exist_ok=True); k = 1.0
    while True:
        S = []
        for name, dmin, say, tm, sfx in ep["shots"]:
            L = [] if not say else [say] if isinstance(say, tuple) else say; t = .22; ls = []
            for j, (w, x) in enumerate(L): p = f"{O}/{name}{j}.wav"; d, c = line(w, x, p, k); ls.append({"who": w, "text": x.replace("|", ""), "wav": p, "at": t, "dur": d, "cap": c}); t += d + .22
            S.append({"id": name, "need": t + .12 if L else dmin, "min": dmin, "lines": ls, "timer": tm, "sfx": sfx})
        base = sum(max(s["need"], s["min"]) for s in S); need = sum(s["need"] for s in S); print(n, "速さ", k, "せりふに必要", round(need, 1), "合計", round(base, 1))
        if need <= TOTAL - 1.5 or k > 1.2: break
        k += .05
    if base > TOTAL: u = (TOTAL - need) / (base - need); f = lambda s: s["need"] + u * (max(s["need"], s["min"]) - s["need"])
    else: r = (TOTAL - base) / sum(s["id"] not in ("title", "end") for s in S); f = lambda s: max(s["need"], s["min"]) + (r if s["id"] not in ("title", "end") else 0)
    fr = 0; acc = 0.0
    for s in S: acc += f(s); e = round(acc * FPS); s["f0"], s["f1"] = fr, e; fr = e
    S[-1]["f1"] = round(TOTAL * FPS); json.dump({"ep": n, "title": ep["title"], "next": ep["next"], "fps": FPS, "frames": S[-1]["f1"], "shots": S}, open(f"{O}/timed.json", "w"), ensure_ascii=False, indent=1)
