"""eps/<ep>/script.json -> eps/<ep>/out/{vo*.wav,timed.json}. Appends cite + outro scenes."""
import json,re,sys,os,subprocess
import dialog  # 会話の場面（ナレーション以外の声を重ねる）
from voice import Narrator,GoogleFailed  # 声: Google の無料枠内なら Google、超えたら VOICEVOX（voice.py）
try:
    import budoux;_bx=budoux.load_default_japanese_parser()  # 字幕を文節で区切る（pip install budoux）
except ImportError:
    _bx=None;print("budoux なし: 字幕は文節区切りなしで作ります")
ep=sys.argv[1];d=f"eps/{ep}";out=f"{d}/out";os.makedirs(out,exist_ok=True)
sp=json.load(open(f"{d}/script.json"))
OUTRO={"id":"outro","say":"このアカウントでは、社会に大きな影響を与えた実験を、紹介していきます。","head":["社会に大きな影響を与えた","実験を紹介していきます"],"hl":1}
OUTRO=sp.get("outro",OUTRO)  # 実験以外（落語など）は台本で差し替える
CITE={"id":"cite","say":sp["citation"]["say"],"head":[]}
if "pad" in sp["citation"]:CITE["pad"]=sp["citation"]["pad"]  # 短い動画で出典カードを出す長さを変える
scenes=sp["scenes"]+[CITE,OUTRO]
PAD={"hook":0.5,"hook2":0.35,"cite":2.2,"outro":1.6}
def item(s):
    hook=s["id"]=="hook"
    vv={"prePhonemeLength":0.05,"postPhonemeLength":0.1}
    if hook:vv["intonationScale"]=1.15
    vv.update(s.get("vv",{}))
    it={"text":s.get("yomi",s["say"]),"speed":s.get("speed",1.0 if hook else sp.get("speed",1.12)),"vv":vv}
    if s.get("speaker") is not None and sp.get("gvoice") is None:it["speaker"]=s["speaker"]  # VOICEVOX のスタイル（例: 青山龍星 熱血=81）
    return it
# 会話の場面（"dialog" / "replay"）はナレーションを作らない。nid = 場面の番号 → ナレーションの番号
spoken=[i for i,s in enumerate(scenes) if not dialog.is_dialog(s)];nid={i:k for k,i in enumerate(spoken)}
nar=Narrator(ep,[item(scenes[i]) for i in spoken],f"{out}/cache",speaker=sp.get("speaker",13),vv_name=sp.get("voice","青山龍星"),gvoice=sp.get("gvoice"))
# ---- ナレーションの中の言葉を言い始める時刻（どの声でも使える見積もり）
# 文字ごとの読みの長さで割り振り、句読点の位置を音声の無音（息つぎ）に合わせて補正する
NUM=re.compile(r'(?<![0-9.])[0-9]+(?:\.[0-9]+)?(?![0-9])')
def _w(ch):
    if ch in "、。？！「」『』（）・ 　":return 0
    if ch in "ゃゅょャュョぁぃぅぇぉァィゥェォ":return 0.2
    if ch.isdigit():return 2.2
    if ch in ".．%％":return 2.0
    return 1.0 if ord(ch)<0x3100 else 1.8
def _silences(p):
    r=subprocess.run(["ffmpeg","-hide_banner","-i",p,"-af","silencedetect=n=-38dB:d=0.09","-f","null","-"],capture_output=True,text=True).stderr
    a=[float(x) for x in re.findall(r"silence_start: (-?[0-9.]+)",r)];b=[float(x) for x in re.findall(r"silence_end: ([0-9.]+)",r)]
    return list(zip(a,b))
def char_times(say,wav,du):
    """say の各文字を読み始める時刻のリスト（長さ len(say)+1）"""
    sil=_silences(wav);t0=0.0;t1=du
    if sil and sil[0][0]<=0.02:t0=sil[0][1];sil=sil[1:]
    if sil and (len(sil)==0 or sil[-1][1]>=du-0.03):t1=sil[-1][0];sil=sil[:-1]
    W=[0]
    for ch in say:W.append(W[-1]+_w(ch))
    tot=W[-1] or 1;speech=(t1-t0)-sum(b-a for a,b in sil)
    knots=[(0,t0,t0)]  # (文字位置, そこまでの終わり, 次の始まり)
    br=[m.end() for m in re.finditer(r"[、。？！]+",say) if m.end()<len(say)];used=-1
    for idx in br:
        ci,_,cs=knots[-1];est=cs+(W[idx]-W[ci])/tot*speech
        c=[(abs(a-est),k) for k,(a,b) in enumerate(sil) if k>used and a>cs]
        if c and min(c)[0]<0.7:used=min(c)[1];knots.append((idx,sil[used][0],sil[used][1]))
    knots.append((len(say),t1,t1));T=[0]*(len(say)+1)
    for (i0,_,s0),(i1,e1,_) in zip(knots,knots[1:]):
        for i in range(i0,i1+1):T[i]=s0+(e1-s0)*((W[i]-W[i0])/((W[i1]-W[i0]) or 1))
    for i,_,s0 in knots[1:-1]:T[i]=s0
    return T
def word_at(s,T,kw):
    i=s["say"].find(kw)
    if i<0:sys.exit(f"{s['id']}: '{kw}' が say に無い")
    return round(max(0.05,T[i]-0.1),2)
def head_at(s,T):
    """見出しの各行を、その内容を言い始めるときに出す。at[j] の言葉、無ければ（横長だけ）行の中の数字。どちらも無ければ None＝場面の頭"""
    at=s.get("at") or [];r=[]
    for j,line in enumerate(s.get("head",[])):
        if j<len(at) and at[j]:r.append(word_at(s,T,at[j]));continue
        pos=[m.start() for n in NUM.findall(line) for m in re.finditer(r'(?<![0-9.])'+re.escape(n)+r'(?![0-9])',s["say"])] if sp.get("wide") and j>=len(at) else []
        r.append(round(max(0.05,T[min(pos)]-0.1),2) if pos and min(pos) else None)
    return r
def run():
    t=0;timed=[]
    for i,s in enumerate(scenes):
        p=f"{out}/vo{i}.wav"
        if i in nid:nar.synth(nid[i],p)
        else:s=dialog.render(s,scenes,sp["cast"],f"{out}/cache",p)
        du=float(subprocess.check_output(["ffprobe","-v","0","-show_entries","format=duration","-of","csv=p=0",p]))
        ln=du+s.get("pad",PAD.get(s["id"],0.25))
        if _bx and s["id"]!="cite" and i in nid:s=dict(s,segs=_bx.parse(s.get("cap",s["say"])))
        if i in nid and (sp.get("wide") or s.get("at") or s.get("cues")):
            T=char_times(s["say"],p,du);s=dict(s,head_at=head_at(s,T),ct=[round(x,2) for x in T],cue={k:word_at(s,T,v) for k,v in s.get("cues",{}).items()})
        timed.append(dict(s,start=round(t,3),dur=round(du,3),len=round(ln,3)));t+=ln
    return t,timed
try:t,timed=run()
except GoogleFailed as ex:nar.fallback(ex);t,timed=run()
finally:nar.finish()
cr="、".join(x for x in [nar.credit(),*dialog.credits(scenes,sp.get("cast",{}))] if x)
json.dump({"total":round(t,3),"wide":sp.get("wide",False),"voice":sp.get("voice","青山龍星"),"engine":nar.engine,"credit":cr,"citation":sp["citation"],"sfx":sp.get("sfx",{}),"follow":sp.get("follow"),"capStyle":sp.get("capStyle"),"scenes":timed},open(f"{out}/timed.json","w"),ensure_ascii=False,indent=1)
print(ep,round(t,2));[print(" ",s["id"],s["start"],s["dur"],*(["head_at",s["head_at"]] if any(s.get("head_at",[])) else []),*([s["cue"]] if s.get("cue") else [])) for s in timed]
print("キャプションの音声クレジット:",("音声: "+cr) if cr else "（Google の声なので不要。VOICEVOX の行は消す）")
