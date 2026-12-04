import json,sys,subprocess,urllib.request,urllib.parse
op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
sp=json.load(open(sys.argv[1])); out=sys.argv[2]
PAD={"hook":0.5,"hook2":0.35,"cite":3.0}
t=0;timed=[]
for i,s in enumerate(sp["scenes"]):
    q=json.loads(op.open(urllib.request.Request("http://localhost:50021/audio_query?speaker=%d&text="%sp["speaker"]+urllib.parse.quote(s["say"]),method="POST")).read())
    q["speedScale"]=sp["speed"]; q["prePhonemeLength"]=0.05; q["postPhonemeLength"]=0.1
    if s["id"]=="hook": q["speedScale"]=1.0; q["intonationScale"]=1.15
    w=op.open(urllib.request.Request("http://localhost:50021/synthesis?speaker=%d"%sp["speaker"],data=json.dumps(q).encode(),headers={"Content-Type":"application/json"})).read()
    p=f"{out}/vo{i}.wav"; open(p,"wb").write(w)
    d=float(subprocess.check_output(["ffprobe","-v","0","-show_entries","format=duration","-of","csv=p=0",p]))
    ln=d+PAD.get(s["id"],0.25)
    timed.append(dict(s,start=round(t,3),dur=round(d,3),len=round(ln,3))); t+=ln
json.dump({"total":round(t,3),"scenes":timed},open(f"{out}/timed.json","w"),ensure_ascii=False,indent=1)
print(round(t,2)); [print(s["id"],s["start"],s["dur"]) for s in timed]
