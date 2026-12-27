"""<名前>/script.json -> <名前>/out/{vo*.wav,timed.json}。声は VOICEVOX 青山龍星。

場面に "frames"（長さのコマ数）があるときは、映像を描き直さずに済むよう、その長さに声を合わせる。
"cue": {"最初の文字": 秒} は、読点のあとの言葉を、カットや文字が出る時刻に合わせる指定（間の長さで調整する）。
"""
import json, os, subprocess, sys, urllib.parse, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
URL = os.environ.get("VOICEVOX_URL", "http://localhost:50021"); PRE, GAP = 0.03, 0.09
_op = urllib.request.build_opener(urllib.request.ProxyHandler({}))
post = lambda path, body=b"": _op.open(urllib.request.Request(URL + path, data=body, headers={"Content-Type": "application/json"}, method="POST")).read()
mlen = lambda m: (m["consonant_length"] or 0) + m["vowel_length"]


def layout(q, sp, cue):
    """間を決めて [(読み, 始まる秒)] と全体の長さを返す"""
    t, marks, left = PRE, [], dict(cue); ps = q["accent_phrases"]; prev = None
    for p in ps:
        kana = "".join(m["text"] for m in p["moras"])
        if prev is not None:
            nat = prev["_p"] / sp * .75; key = next((k for k in left if kana.startswith(k)), None)
            g = max(GAP, left.pop(key) - t) if key else max(GAP, nat)
            prev["pause_mora"]["vowel_length"] = g * sp; t += g
        marks.append((kana, round(t, 2))); t += sum(map(mlen, p["moras"])) / sp; prev = p if p["pause_mora"] else None
    if left: print("   ! 使われなかった cue:", left)
    return marks, t


def main(ep):
    d = os.path.join(HERE, ep); out = os.path.join(d, "out"); os.makedirs(out, exist_ok=True); sp = json.load(open(os.path.join(d, "script.json"))); timed, f = [], 0
    for i, s in enumerate(sp["scenes"]):
        if not s["say"]:  # ナレーションのない場面
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", "0.1", f"{out}/vo{i}.wav"], check=True); timed.append(dict(s, start=f / 30, dur=.1, f0=f, f1=f + s["frames"], marks=[])); f += s["frames"]; print(f"{s['id']:8}（声なし）"); continue
        q = json.loads(post(f"/audio_query?speaker={sp['speaker']}&text=" + urllib.parse.quote(s.get("yomi", s["say"]))))
        for p in q["accent_phrases"]:
            if p["pause_mora"]: p["_p"] = p["pause_mora"]["vowel_length"]
        v = s.get("speed", sp["speed"]); lim = s["frames"] / 30 - .06 if "frames" in s else 1e9
        marks, end = layout(q, v, s.get("cue", {}))
        while end > lim and v < 1.4: v += .01; marks, end = layout(q, v, s.get("cue", {}))
        for p in q["accent_phrases"]: p.pop("_p", None)
        q.update(speedScale=v, prePhonemeLength=PRE * v, postPhonemeLength=.05, outputSamplingRate=48000, outputStereo=False)
        if i == 0: q["intonationScale"] = 1.15
        open(f"{out}/vo{i}.wav", "wb").write(post(f"/synthesis?speaker={sp['speaker']}", json.dumps(q).encode()))
        du = float(subprocess.check_output(["ffprobe", "-v", "0", "-show_entries", "format=duration", "-of", "csv=p=0", f"{out}/vo{i}.wav"])); n = s.get("frames") or round((du + .2) * 30)
        timed.append(dict(s, start=f / 30, dur=round(du, 3), f0=f, f1=f + n, marks=marks)); f += n
        print(f"{s['id']:8}{f - n:5}{f:5} 枠{n / 30:.2f} 声{end:.2f} 速さ{v:.2f}", " ".join(f"{k}@{t}" for k, t in marks))
    json.dump({"total": f / 30, "credit": f"VOICEVOX:{sp['voice']}", "scenes": timed}, open(f"{out}/timed.json", "w"), ensure_ascii=False, indent=1)


main(sys.argv[1])
