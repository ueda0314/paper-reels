"""声を作り、せりふの長さに合わせて全カットの時刻を決める -> out/timed.json（VOICEVOX を localhost:50021 で動かしておく）"""
import json, os, re, time, urllib.parse, urllib.request
import numpy as np
from script import READ, SHOTS, WHO
H = os.path.dirname(os.path.abspath(__file__)); O = f"{H}/out"; os.makedirs(O, exist_ok=True); FPS, MAX = 24, 89.5
op = urllib.request.build_opener(urllib.request.ProxyHandler({})); URL = "http://localhost:50021"


def post(p, q, body=None):
    return op.open(urllib.request.Request(f"{URL}/{p}?{urllib.parse.urlencode(q)}", json.dumps(body).encode() if body is not None else b"", {"Content-Type": "application/json"})).read()


def kana(s):
    for a in sorted(READ, key=len, reverse=True): s = s.replace(a, READ[a])
    return s.lstrip("…")


def line(who, text, path):
    """字幕のまとまりごとに声を作ってつなぐ（字幕の切れ目が声とずれない）"""
    sp, v, pi, it = WHO[who][:4]; full = kana(text.replace("|", ""))
    q = json.loads(post("audio_query", {"text": full, "speaker": sp})); q.update(speedScale=v, pitchScale=pi, intonationScale=it, prePhonemeLength=.03, postPhonemeLength=.08, outputSamplingRate=48000, outputStereo=False)
    ph, t = [], 0.03
    for a in q["accent_phrases"]:
        if a["pause_mora"]: a["pause_mora"]["vowel_length"] = min(a["pause_mora"]["vowel_length"], .34)
        t += (sum((m["consonant_length"] or 0) + m["vowel_length"] for m in a["moras"]) + (a["pause_mora"]["vowel_length"] if a["pause_mora"] else 0)) / v
        if a["pause_mora"]: ph.append(t)
    w = post("synthesis", {"speaker": sp}, q); open(path, "wb").write(w)
    x = np.frombuffer(w[44:], np.int16).astype(float) / 32768; d = len(x) / 48000; ph.append(d)
    parts = text.split("|"); segs = [len([y for y in re.split("(?<=[、。？！])", kana(p)) if y]) for p in parts]; assert sum(segs) == len(ph), (text, segs, ph)
    cap, at, i = [], 0.0, 0
    for p, n in zip(parts, segs): i += n; cap.append([round(at, 3), round(ph[i - 1], 3), re.sub("[、。]$", "", p).replace("、", " ")]); at = ph[i - 1]
    n = 48000 // FPS; e = [float(np.sqrt(np.mean(x[k:k + n] ** 2))) for k in range(0, len(x), n)]; m = max(e)
    print(who, text, round(d, 2), "".join(q["kana"].split("'"))); return d, cap, [round(min(1, y / m * 1.3), 2) for y in e]


for _ in range(60):
    try: op.open(URL + "/version").read(); break
    except OSError: time.sleep(1)
S = []
for name, dmin, say in SHOTS:
    L = None; need = 0
    if say:
        w, x, live = say; d, c, e = line(w, x, f"{O}/{name}.wav"); L = {"who": w, "text": x.replace("|", ""), "wav": f"{name}.wav", "at": .22, "dur": d, "cap": c, "env": e if live else []}; need = d + .5
    S.append({"id": name, "d": max(need, dmin), "need": need, "line": L})
tot = sum(s["d"] for s in S); print("合計", round(tot, 1))
if tot > MAX:
    sl = sum(s["d"] - s["need"] for s in S if s["line"]); k = (tot - MAX) / sl; assert k < 1, "せりふが長すぎる"
    for s in S:
        if s["line"]: s["d"] -= k * (s["d"] - s["need"])
acc = f = 0
for s in S: acc += s.pop("d"); s.pop("need"); s["f0"], f = f, round(acc * FPS); s["f1"] = f
json.dump({"fps": FPS, "frames": f, "shots": S}, open(f"{O}/timed.json", "w"), ensure_ascii=False, indent=1); print(f / FPS, "秒")
for s in S: print(s["id"], round(s["f0"] / FPS, 1), round((s["f1"] - s["f0"]) / FPS, 1))
