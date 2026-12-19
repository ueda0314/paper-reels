"""ストーリー動画のセリフ音声と時間割を作る。
usage: python3 tts.py <name>    （<name>/script.json -> <name>/out/{lines/*.wav, timed.json}）

声は Google Cloud TTS（Chirp3-HD）。experiments3d/voice.py と同じ無料枠の数え方を使い、
送った文字数は usage/google-tts/ に記録する（動画と一緒にコミットする）。
"""
import json, os, subprocess, sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "experiments3d"))
from voice import FREE, _cache_path, _google, record, tier, used_this_month  # noqa: E402

name = sys.argv[1]
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), name)
out = os.path.join(d, "out")
os.makedirs(os.path.join(out, "lines"), exist_ok=True)
os.makedirs(os.path.join(out, "cache"), exist_ok=True)
sp = json.load(open(os.path.join(d, "script.json")))
cast = sp["cast"]


def job(x):
    c = cast.get(x.get("who"), {})
    return dict(id=x["id"], text=x["say"], voice=x.get("voice", c.get("voice")), rate=x.get("rate", c.get("rate", 1.0)), fx=c.get("fx"))


jobs = [job(b) for b in sp["beats"] if "say" in b] + [job(e) for e in sp["extra"]]
cp = lambda j: _cache_path(os.path.join(out, "cache"), "google", j["voice"], j["rate"], j["text"])

need = sum(len(j["text"]) for j in jobs if not os.path.exists(cp(j)))
t = tier(jobs[0]["voice"])
used = used_this_month(t)
limit = int(FREE[t] * 0.9)
if used + need > limit:
    sys.exit(f"Google {t} の無料枠が足りません（使用 {used:,} + 今回 {need:,} > {limit:,}）")
print(f"Google {t}: 使用 {used:,} + 今回 {need:,} / 上限 {limit:,}")

sent = 0
try:
    for j in jobs:
        c = cp(j)
        if not os.path.exists(c):
            sent += len(j["text"])
            open(c, "wb").write(_google(j["text"], j["voice"], j["rate"], os.environ.get("GOOGLE_TTS_API_KEY", "")))
        dst = os.path.join(out, "lines", j["id"] + ".wav")
        # 前後の無音を詰める。怪物の声は低く、ざらつかせて残響をつける
        af = "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse"
        if j["fx"] == "monster":
            af += ",asetrate=48000*0.72,aresample=48000,atempo=1.18,lowshelf=g=6:f=120,acrusher=bits=10:mix=0.25,aecho=0.8:0.7:60|140:0.45|0.3"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", c, "-af", af, "-ac", "1", "-ar", "48000", dst], check=True)
finally:
    p = record("story-" + name, jobs[0]["voice"], sent)
    if p:
        print("Google に送った文字数", sent, "->", os.path.relpath(p, os.path.join(d, "..", "..")))

dur = lambda p: float(subprocess.check_output(["ffprobe", "-v", "0", "-show_entries", "format=duration", "-of", "csv=p=0", p]))


def mouth(p):
    """口の開き（30fpsごとの音量 0〜1）。口パクに使う"""
    import numpy as np
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "s16le", "-ac", "1", "-ar", "48000", "-"], capture_output=True, check=True)
    x = np.frombuffer(r.stdout, np.int16).astype(float) / 32768
    k = 1600
    e = np.sqrt(np.array([np.mean(x[i:i + k] ** 2) for i in range(0, len(x), k)]))
    return [round(float(v), 2) for v in np.clip(e / (np.percentile(e, 90) + 1e-9), 0, 1)]


tm, beats = 0.0, []
for b in sp["beats"]:
    b = dict(b)
    if "say" in b:
        b["vo"] = dur(os.path.join(out, "lines", b["id"] + ".wav"))
        b["env"] = mouth(os.path.join(out, "lines", b["id"] + ".wav"))
        b["voAt"] = round(tm + b.get("pre", 0), 3)
        b["len"] = round(b.get("pre", 0) + b["vo"] + b.get("post", 0.3), 3)
        c = cast[b["who"]]
        b["name"], b["color"] = c["name"], c["color"]
    else:
        b["len"] = b["dur"]
    b["start"] = round(tm, 3)
    tm += b["len"]
    beats.append(b)
extra = {e["id"]: dur(os.path.join(out, "lines", e["id"] + ".wav")) for e in sp["extra"]}
json.dump({"total": round(tm, 3), "title": sp["title"], "end": sp["end"], "beats": beats, "extra": extra},
          open(os.path.join(out, "timed.json"), "w"), ensure_ascii=False, indent=1)
print("total", round(tm, 2))
for b in beats:
    print(f"  {b['id']:10s} {b['start']:6.2f} {b['len']:5.2f}")
