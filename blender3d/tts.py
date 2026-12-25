"""<ep>/script.json -> <ep>/out/{vo*.wav,timed.json}（声は experiments3d/voice.py: Google の無料枠 → VOICEVOX）"""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "experiments3d"))
from voice import GoogleFailed, Narrator

ep = sys.argv[1]; d = os.path.join(HERE, ep); out = os.path.join(d, "out"); os.makedirs(out, exist_ok=True)
sp = json.load(open(os.path.join(d, "script.json")))
items = [{"text": s.get("yomi", s["say"]), "speed": s.get("speed", sp["speed"]),
          "vv": {"prePhonemeLength": 0.05, "postPhonemeLength": 0.1}} for s in sp["scenes"]]
nar = Narrator(sp["slug"], items, os.path.join(out, "cache"), speaker=sp["speaker"], vv_name=sp["voice"], gvoice=sp["gvoice"])


def run():
    t, timed = 0, []
    for i, s in enumerate(sp["scenes"]):
        raw, p = os.path.join(out, f"raw{i}.wav"), os.path.join(out, f"vo{i}.wav")
        nar.synth(i, raw)  # 前後の無音を切って、場面のつなぎを詰める
        trim = "silenceremove=start_periods=1:start_threshold=-45dB"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-af", f"{trim},areverse,{trim},areverse", p], check=True)
        dur = float(subprocess.check_output(["ffprobe", "-v", "0", "-show_entries", "format=duration", "-of", "csv=p=0", p]))
        f0 = round(t * 30); t = round((t + dur + s.get("pad", 0.22)) * 30) / 30  # 場面の切れ目をコマにそろえる
        timed.append(dict(s, start=f0 / 30, dur=round(dur, 3), f0=f0, f1=round(t * 30)))
    return t, timed


try:
    total, timed = run()
except GoogleFailed as ex:
    nar.fallback(ex); total, timed = run()
finally:
    nar.finish()
json.dump({"total": total, "credit": nar.credit(), "scenes": timed}, open(os.path.join(out, "timed.json"), "w"), ensure_ascii=False, indent=1)
print(ep, total, nar.engine)
for s in timed:
    print(" ", s["id"], s["f0"], s["f1"], s["dur"])
