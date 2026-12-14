"""eps/<ep>/script.json -> eps/<ep>/out/{vo*.wav,timed.json}. Appends cite + outro scenes."""
import json,sys,os,subprocess,urllib.request,urllib.parse
try:
    import budoux;_bx=budoux.load_default_japanese_parser()  # 字幕を文節で区切る（pip install budoux）
except ImportError:
    _bx=None;print("budoux なし: 字幕は文節区切りなしで作ります")
op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
ep=sys.argv[1];d=f"eps/{ep}";out=f"{d}/out";os.makedirs(out,exist_ok=True)
sp=json.load(open(f"{d}/script.json"))
OUTRO={"id":"outro","say":"このアカウントでは、社会に大きな影響を与えた実験を、紹介していきます。","head":["社会に大きな影響を与えた","実験を紹介していきます"],"hl":1}
OUTRO=sp.get("outro",OUTRO)  # 案件動画などで締めを変えるとき
CITE={"id":"cite","say":sp["citation"]["say"],"head":[]}
# cite_last: 締め（リンクの案内など）を出典の前に置く
scenes=sp["scenes"]+([OUTRO,CITE] if sp.get("cite_last") else [CITE,OUTRO])
if sp.get("no_cite"):scenes=[x for x in scenes if x["id"]!="cite"]  # 出典は読まずに締めの場面の下に表示
if sp.get("brand"):scenes.append(dict(sp["brand"],id="brand",head=[]))  # 最後にブランド名とロゴ
PAD={"hook":0.5,"hook2":0.35,"cite":2.2,"outro":1.6,"brand":1.4}
spk=sp.get("speaker",13)
t=0;timed=[]
for i,s in enumerate(scenes):
    q=json.loads(op.open(urllib.request.Request(f"http://localhost:50021/audio_query?speaker={spk}&text="+urllib.parse.quote(s.get("yomi",s["say"])),method="POST")).read())
    q["speedScale"]=sp.get("speed",1.12);q["prePhonemeLength"]=0.05;q["postPhonemeLength"]=0.1
    if s["id"]=="hook":q["speedScale"]=sp.get("hook_speed",1.0);q["intonationScale"]=1.15
    w=op.open(urllib.request.Request(f"http://localhost:50021/synthesis?speaker={spk}",data=json.dumps(q).encode(),headers={"Content-Type":"application/json"})).read()
    p=f"{out}/vo{i}.wav";open(p,"wb").write(w)
    du=float(subprocess.check_output(["ffprobe","-v","0","-show_entries","format=duration","-of","csv=p=0",p]))
    ln=du+s.get("pad",PAD.get(s["id"],0.25))
    if _bx and s["id"]!="cite":s=dict(s,segs=_bx.parse(s.get("cap",s["say"])))
    timed.append(dict(s,start=round(t,3),dur=round(du,3),len=round(ln,3)));t+=ln
json.dump({"follow":sp.get("follow"),"refs":sp.get("no_cite",False),"tag":sp.get("tag"),"total":round(t,3),"voice":sp.get("voice","青山龍星"),"citation":sp["citation"],"sfx":sp.get("sfx",{}),"scenes":timed},open(f"{out}/timed.json","w"),ensure_ascii=False,indent=1)
print(ep,round(t,2));[print(" ",s["id"],s["start"],s["dur"]) for s in timed]
