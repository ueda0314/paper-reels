"""script.json -> out/vo*.wav（VOICEVOX 青山龍星。前半は張りつめて、後半はやわらかく）"""
import json, os, urllib.parse, urllib.request, wave
from shots import SHOTS, FPS
H = os.path.dirname(os.path.abspath(__file__)); URL = os.environ.get("VOICEVOX_URL", "http://localhost:50021"); op = urllib.request.build_opener(urllib.request.ProxyHandler({}))
post = lambda p, b=b"": op.open(urllib.request.Request(URL + p, data=b, headers={"Content-Type": "application/json"}, method="POST")).read()
S = json.load(open(f"{H}/script.json")); os.makedirs(f"{H}/out", exist_ok=True); prev = 0
for i, l in enumerate(S["lines"]):
    n, dt = l["at"]; t = SHOTS[n][0] / FPS + dt; soft = l["kind"] in ("soft", "title")
    q = json.loads(post(f"/audio_query?speaker={S['speaker']}&text=" + urllib.parse.quote(l.get("yomi", l["say"])))); q.update(speedScale=l["speed"], pitchScale=.0 if soft else -.035, intonationScale=.95 if soft else 1.15, prePhonemeLength=.02, postPhonemeLength=.1, outputSamplingRate=48000, outputStereo=False)
    p = f"{H}/out/vo{i}.wav"; open(p, "wb").write(post(f"/synthesis?speaker={S['speaker']}", json.dumps(q).encode())); w = wave.open(p); d = w.getnframes() / w.getframerate()
    print(i, f"{t:.2f}-{t + d:.2f} カットの終わり {SHOTS[n][1] / FPS:.2f}", "" if t >= prev else "  ! 前の声と重なる", "".join(m["text"] for a in q["accent_phrases"] for m in a["moras"]), [a["accent"] for a in q["accent_phrases"]]); prev = t + d
