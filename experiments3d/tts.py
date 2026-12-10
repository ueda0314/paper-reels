"""eps/<ep>/script.json -> eps/<ep>/out/{vo*.wav,timed.json}. Appends cite + outro scenes."""
import json,re,sys,os,subprocess,urllib.request,urllib.parse
op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
ep=sys.argv[1];d=f"eps/{ep}";out=f"{d}/out";os.makedirs(out,exist_ok=True)
sp=json.load(open(f"{d}/script.json"))
OUTRO={"id":"outro","say":"このアカウントでは、社会に大きな影響を与えた実験を、紹介していきます。","head":["社会に大きな影響を与えた","実験を紹介していきます"],"hl":1}
scenes=sp["scenes"]+[{"id":"cite","say":sp["citation"]["say"],"head":[]},OUTRO]
PAD={"hook":0.5,"hook2":0.35,"cite":2.2,"outro":1.6}
spk=sp.get("speaker",13)
NUM=re.compile(r'(?<![0-9.])[0-9]+(?:\.[0-9]+)?(?![0-9])')
def moras(text):
    q=json.loads(op.open(urllib.request.Request(f"http://localhost:50021/audio_query?speaker={spk}&text="+urllib.parse.quote(text),method="POST")).read())
    out=[];t=0.05
    for ap in q["accent_phrases"]:
        for m in ap["moras"]:out.append(t);t+=(m["consonant_length"] or 0)+m["vowel_length"]
        if ap["pause_mora"]:t+=ap["pause_mora"]["vowel_length"]
    return out
def moralen(say,idx,speed):
    """say[idx:] の読み始めの時刻。先頭部分のモーラ数を数え、全文のモーラ時刻から引く。"""
    n=len(moras(say[:idx]));full=moras(say)
    return full[min(n,len(full)-1)]/speed
def head_at(s,speed):
    """見出しの各行を、ナレーションがその内容を言うタイミングで出す。
    at[j] にキーワードがあればその語の読み始め、無ければ行内の数字が台本に出てくる最初の位置。どちらも無ければ None(場面の頭)。"""
    say=s["say"];at=s.get("at") or [];res=[]
    for j,line in enumerate(s.get("head",[])):
        kw=at[j] if j<len(at) else None;idx=None
        if kw:
            idx=say.find(kw)
            if idx<0:sys.exit(f"{s['id']}: at '{kw}' が say に無い")
        else:
            pos=[m.start() for n in NUM.findall(line) for m in re.finditer(r'(?<![0-9.])'+re.escape(n)+r'(?![0-9])',say)]
            idx=min(pos) if pos else None
        res.append(round(max(0.05,moralen(say,idx,speed)-0.12),2) if idx else None)
    return res
t=0;timed=[]
for i,s in enumerate(scenes):
    q=json.loads(op.open(urllib.request.Request(f"http://localhost:50021/audio_query?speaker={spk}&text="+urllib.parse.quote(s["say"]),method="POST")).read())
    q["speedScale"]=sp.get("speed",1.12);q["prePhonemeLength"]=0.05;q["postPhonemeLength"]=0.1
    if s["id"]=="hook":q["speedScale"]=1.0;q["intonationScale"]=1.15
    w=op.open(urllib.request.Request(f"http://localhost:50021/synthesis?speaker={spk}",data=json.dumps(q).encode(),headers={"Content-Type":"application/json"})).read()
    p=f"{out}/vo{i}.wav";open(p,"wb").write(w)
    du=float(subprocess.check_output(["ffprobe","-v","0","-show_entries","format=duration","-of","csv=p=0",p]))
    ln=du+PAD.get(s["id"],0.25)
    ha=head_at(s,q["speedScale"])
    timed.append(dict(s,head_at=ha,start=round(t,3),dur=round(du,3),len=round(ln,3)));t+=ln
json.dump({"total":round(t,3),"voice":sp.get("voice","青山龍星"),"citation":sp["citation"],"sfx":sp.get("sfx",{}),"scenes":timed},open(f"{out}/timed.json","w"),ensure_ascii=False,indent=1)
print(ep,round(t,2));[print(" ",s["id"],s["start"],s["dur"],"head_at",s["head_at"]) for s in timed]
