"""script.json -> out/vo*.wav（VOICEVOX 青山龍星。予告編らしく、低めで抑揚をつける）"""
import json, os, urllib.parse, urllib.request, wave
H = os.path.dirname(os.path.abspath(__file__)); URL = os.environ.get("VOICEVOX_URL", "http://localhost:50021"); op = urllib.request.build_opener(urllib.request.ProxyHandler({}))
post = lambda p, b=b"": op.open(urllib.request.Request(URL + p, data=b, headers={"Content-Type": "application/json"}, method="POST")).read()
S = json.load(open(f"{H}/script.json")); os.makedirs(f"{H}/out", exist_ok=True)
for i, l in enumerate(S["lines"]):
    q = json.loads(post(f"/audio_query?speaker={S['speaker']}&text=" + urllib.parse.quote(l["yomi"]))); q.update(speedScale=l["speed"], pitchScale=-.045, intonationScale=1.15, prePhonemeLength=.02, postPhonemeLength=.08, outputSamplingRate=48000, outputStereo=False)
    p = f"{H}/out/vo{i}.wav"; open(p, "wb").write(post(f"/synthesis?speaker={S['speaker']}", json.dumps(q).encode())); w = wave.open(p); d = w.getnframes() / w.getframerate()
    print(i, l["t"], "->", round(l["t"] + d, 2), "".join(m["text"] for a in q["accent_phrases"] for m in a["moras"]), [a["accent"] for a in q["accent_phrases"]])
