"""script.json → out/vo.wav（ナレーション）と timing.json（場面の切れ目・字幕）。前半は無言、silent.start 秒から声が入る"""
import json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", ".."))
import budoux
os.environ.setdefault("TTS_ENGINE", "voicevox")  # この動画の声は青山龍星
from voice import GoogleFailed, Narrator

sp = json.load(open(f"{HERE}/script.json"))
S, out = sp["scenes"], f"{HERE}/out"
os.makedirs(out, exist_ok=True)
nar = Narrator(sp["slug"], [{"text": s.get("yomi", s["say"]), "speed": s.get("speed", sp["speed"])} for s in S],
               f"{out}/cache", speaker=sp["speaker"], vv_name=sp["voice"], gvoice=sp.get("gvoice"))
bx = budoux.load_default_japanese_parser()


def captions(text, a, dur, maxc=15):
    """句読点で切り、長い所は文節の切れ目のうち真ん中に近い所で2つに分ける。短い切れ端は前後とまとめる"""
    parts = re.findall(r"[^、。？]+[、。？]?", text)
    lines = []
    for p in parts:
        if lines and lines[-1][-1] == "、" and len(lines[-1]) + len(p) <= maxc + 1:
            lines[-1] += p
        else:
            lines.append(p)
    res = []
    for ln in lines:
        if len(ln) > maxc + 2:
            seg, cut = bx.parse(ln), []
            for k in range(1, len(seg)):
                cut.append(len("".join(seg[:k])))
            c = min(cut, key=lambda x: abs(x - len(ln) / 2))
            res += [ln[:c], ln[c:]]
        else:
            res.append(ln)
    tot, t, out_ = sum(map(len, res)), a, []
    for ln in res:
        d = dur * len(ln) / tot
        out_.append([round(t, 3), round(t + d, 3), ln.rstrip("、。").replace("、", " ")]); t += d
    return out_


def run():
    t, T, caps, wavs = sp["silent"]["start"], {"on": sp["silent"]["on"], "off": sp["silent"]["off"]}, [], []
    for i, s in enumerate(S):
        p = f"{out}/vo{i}.wav"; nar.synth(i, p)
        d = float(subprocess.check_output(["ffprobe", "-v", "0", "-show_entries", "format=duration", "-of", "csv=p=0", p]))
        T[s["id"]] = round(t, 3)
        if s["id"] == "win": T["num"] = round(t + .27 * d, 3)  # 「約68%」と言いはじめる所
        wavs.append((p, t)); caps += captions(s["say"], t, d); t += d + s["pad"]
    T["half"] = next(c[0] for c in caps if c[2].startswith("普通なら"))  # 予想を言いはじめる所
    T["total"] = round(t * 30) / 30
    for a, b in zip(caps, caps[1:]):
        if b[0] - a[1] < .4: a[1] = b[0]
    T["caps"] = caps
    return T, wavs


try:
    T, wavs = run()
except GoogleFailed as ex:
    nar.fallback(ex); T, wavs = run()
finally:
    nar.finish()
json.dump(T, open(f"{HERE}/timing.json", "w"), ensure_ascii=False, indent=1)
f = ";".join(f"[{i}:a]aresample=48000,adelay={int(t * 1000)}:all=1[a{i}]" for i, (_, t) in enumerate(wavs))
f += ";" + "".join(f"[a{i}]" for i in range(len(wavs))) + f"amix=inputs={len(wavs)}:normalize=0,apad=whole_dur={T['total']}[o]"
subprocess.run(["ffmpeg", "-y", "-v", "error", *sum((["-i", p] for p, _ in wavs), []), "-filter_complex", f,
                "-map", "[o]", "-ac", "1", "-ar", "48000", f"{out}/vo.wav"], check=True)
print(T["total"], "秒 / クレジット:", nar.credit() or "不要（Google の声）")
