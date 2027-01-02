"""eps/<ep>/script.json -> eps/<ep>/out/{vo*.wav,timed.json}. Appends cite + outro scenes."""
import json,sys,os,subprocess
import dialog,sws  # sws: サイン波音声の場面 / 会話の場面（ナレーション以外の声を重ねる）
from voice import Narrator,GoogleFailed  # 声: Google の無料枠内なら Google、超えたら VOICEVOX（voice.py）
try:
    import budoux;_bx=budoux.load_default_japanese_parser()  # 字幕を文節で区切る（pip install budoux）
except ImportError:
    _bx=None;print("budoux なし: 字幕は文節区切りなしで作ります")
ep=sys.argv[1];d=f"eps/{ep}";out=f"{d}/out";os.makedirs(out,exist_ok=True)
sp=json.load(open(f"{d}/script.json"))
OUTRO={"id":"outro","say":"このアカウントでは、社会に大きな影響を与えた実験を、紹介していきます。","head":["社会に大きな影響を与えた","実験を紹介していきます"],"hl":1}
OUTRO=sp.get("outro",OUTRO)  # 案件動画・落語など、実験以外は台本で差し替える
CITE={"id":"cite","say":sp["citation"]["say"],"head":[]}
if "pad" in sp["citation"]:CITE["pad"]=sp["citation"]["pad"]  # 短い動画で出典カードを出す長さを変える
# cite_last: 締め（リンクの案内など）を出典の前に置く
scenes=sp["scenes"]+([OUTRO,CITE] if sp.get("cite_last") else [CITE,OUTRO])
if sp.get("no_cite"):scenes=[x for x in scenes if x["id"]!="cite"]  # 出典は読まずに締めの場面の下に表示
if sp.get("brand"):scenes.append(dict(sp["brand"],id="brand",head=[]))  # 最後にブランド名とロゴ
PAD={"hook":0.5,"hook2":0.35,"cite":2.2,"outro":1.6,"brand":1.4}
def item(s):
    hook=s["id"]=="hook"
    vv={"prePhonemeLength":0.05,"postPhonemeLength":0.1}
    if hook:vv["intonationScale"]=1.15
    vv.update(s.get("vv",{}))
    it={"text":s.get("yomi",s["say"]),"speed":s.get("speed",sp.get("hook_speed",1.0) if hook else sp.get("speed",1.12)),"vv":vv}
    if s.get("speaker") is not None and sp.get("gvoice") is None:it["speaker"]=s["speaker"]  # VOICEVOX のスタイル（例: 青山龍星 熱血=81）
    return it
# 会話の場面（"dialog" / "replay"）はナレーションを作らない。nid = 場面の番号 → ナレーションの番号
spoken=[i for i,s in enumerate(scenes) if not dialog.is_dialog(s) and "sws" not in s];nid={i:k for k,i in enumerate(spoken)}
nar=Narrator(ep,[item(scenes[i]) for i in spoken],f"{out}/cache",speaker=sp.get("speaker",13),vv_name=sp.get("voice","青山龍星"),gvoice=sp.get("gvoice"))
def run():
    t=0;timed=[]
    for i,s in enumerate(scenes):
        p=f"{out}/vo{i}.wav"
        if i in nid:nar.synth(nid[i],p)
        elif "sws" in s:s=sws.render(s,sp,f"{out}/cache",p)
        else:s=dialog.render(s,scenes,sp["cast"],f"{out}/cache",p)
        du=float(subprocess.check_output(["ffprobe","-v","0","-show_entries","format=duration","-of","csv=p=0",p]))
        ln=du+s.get("pad",PAD.get(s["id"],0.25))
        if _bx and s["id"]!="cite" and i in nid:s=dict(s,segs=_bx.parse(s.get("cap",s["say"])))
        timed.append(dict(s,start=round(t,3),dur=round(du,3),len=round(ln,3)));t+=ln
    return t,timed
try:t,timed=run()
except GoogleFailed as ex:nar.fallback(ex);t,timed=run()
finally:nar.finish()
cr="、".join(x for x in [nar.credit(),*dialog.credits(scenes,sp.get("cast",{}))] if x)
json.dump({"refs":sp.get("no_cite",False),"tag":sp.get("tag"),"total":round(t,3),"voice":sp.get("voice","青山龍星"),"engine":nar.engine,"credit":cr,"citation":sp["citation"],"sfx":sp.get("sfx",{}),"follow":sp.get("follow"),"capStyle":sp.get("capStyle"),"scenes":timed},open(f"{out}/timed.json","w"),ensure_ascii=False,indent=1)
print(ep,round(t,2));[print(" ",s["id"],s["start"],s["dur"]) for s in timed]
print("キャプションの音声クレジット:",("音声: "+cr) if cr else "（Google の声なので不要。VOICEVOX の行は消す）")
