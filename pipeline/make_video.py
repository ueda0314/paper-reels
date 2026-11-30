"""台本JSON -> ナレーション(VOICEVOX) -> HyperFrames HTML -> MP4 + キャプション

usage:
  python3 -I pipeline/make_video.py scripts/queue/peanut.json --out out/
  (--no-render: HTMLまで作って止める / --work DIR: 作業フォルダ)

出力: out/<slug>.mp4, out/<slug>.caption.txt
"""
import json, os, re, shutil, subprocess, sys, urllib.parse, urllib.request, html as H

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import visuals  # noqa: E402

VOICEVOX = os.environ.get("VOICEVOX_URL", "http://localhost:50021")
SPEAKER = int(os.environ.get("VOICEVOX_SPEAKER", "3"))  # ずんだもん
HF = "hyperframes@0.9.104"
PAD = 0.3
CITE_HOLD = 3.0

_op = urllib.request.build_opener(urllib.request.ProxyHandler({}))


def tts(text, path):
    q = _op.open(urllib.request.Request(f"{VOICEVOX}/audio_query?speaker={SPEAKER}&text=" + urllib.parse.quote(text), method="POST")).read()
    j = json.loads(q)
    j["speedScale"] = 1.15
    w = _op.open(urllib.request.Request(f"{VOICEVOX}/synthesis?speaker={SPEAKER}", data=json.dumps(j).encode(), headers={"Content-Type": "application/json"})).read()
    open(path, "wb").write(w)
    return float(subprocess.check_output(["ffprobe", "-v", "0", "-show_entries", "format=duration", "-of", "csv=p=0", path]))


e = H.escape


BASE = {"w": 76, "w big": 88, "w mid hl": 52}


def fit(text, base, width=740):
    """shrink font so one line never wraps (full-width chars = 1em, ASCII ~0.55em)"""
    units = sum(1 if ord(ch) > 255 else 0.55 for ch in text)
    return min(base, int(width / max(units, 1)))


def lines_html(pid, lines, hl=None, cls="w"):
    out = []
    for i, ln in enumerate(lines):
        c = cls + (" hl" if hl == i else "")
        out.append(f'<div class="line"><span class="{c}" id="{pid}-l{i}" style="font-size:{fit(ln, BASE[cls])}px">{e(ln)}</span></div>')
    return "".join(out)


def scene_html(i, s, cit):
    pid = f"s{i}"
    t = s["type"]
    k = f'<div class="kicker" id="{pid}-k">{e(s["kicker"])}</div>' if s.get("kicker") else ""
    if t == "hook":
        return f'<div class="tag" id="{pid}-k">{e(s["kicker"])}</div>' + lines_html(pid, s["lines"], s.get("hl"), "w big")
    if t == "myth":
        stamp = e(s.get("stamp", "本当？"))
        return (f'<div class="kicker gray" id="{pid}-k">{e(s["label"])}</div>' + lines_html(pid, s["lines"]) +
                f'<div class="stamp" id="{pid}-stamp">{stamp}</div>')
    if t == "point":
        return k + lines_html(pid, s["lines"], s.get("hl"))
    if t == "stat":
        return (k + f'<div class="stat"><span id="{pid}-n" data-to="{s["value"]}">0</span><small>{e(s["suffix"])}</small></div>' +
                f'<div class="line"><span class="w mid hl" id="{pid}-l0" style="font-size:{fit(s["label"], 52)}px">{e(s["label"])}</span></div>')
    if t == "compare":
        mx = max(b["value"] for b in s["bars"])
        bars = "".join(
            f'<div class="bar"><div class="bv" id="{pid}-v{j}">{b["value"]}{e(s["unit"])}</div>'
            f'<div class="bf" id="{pid}-b{j}" style="height:{int(240*b["value"]/mx)+8}px;background:{b["color"]}"></div>'
            f'<div class="bl">{e(b["label"])}</div></div>' for j, b in enumerate(s["bars"]))
        foot = f'<div class="foot">{e(s.get("foot",""))}</div>' if s.get("foot") else ""
        return k + f'<div class="bars" id="{pid}-bars">{bars}</div>' + foot
    if t == "visual":
        return visuals.visual_html(pid, s)
    if t == "cite":
        return (f'<div class="card" id="{pid}-card"><div class="ch">出典</div>{cit["text"]}'
                f'<div class="warn">{e(cit.get("note",""))}</div>'
                f'<div class="small">音声：VOICEVOX:ずんだもん</div></div>')
    raise ValueError(t)


def scene_js(i, s, a):
    pid = f"s{i}"
    t = s["type"]
    js = []
    P = lambda sel, at, d=0.45: js.append(f'pop("{sel}",{at:.2f},{d});')
    if t == "visual":
        return visuals.visual_js(pid, s, a, s.get("dur", 3.0))
    if t == "hook":
        # frame 0 is the thumbnail: everything is already on screen, it just bounces in quickly
        js.append(f'tl.fromTo("#{pid}-k",{{scale:.8}},{{scale:1,duration:.3,ease:"back.out(3)"}},{a});')
        for j in range(len(s["lines"])):
            js.append(f'tl.fromTo("#{pid}-l{j}",{{y:40,scale:.92}},{{y:0,scale:1,duration:.4,ease:"back.out(2.5)"}},{a+0.1*j:.2f});')
        return js
    if t != "cite":
        P(f"#{pid}-k", a)
    if t in ("myth", "point"):
        for j in range(len(s["lines"])):
            P(f"#{pid}-l{j}", a + 0.5 + 0.6 * j)
        if t == "myth":
            js.append(f'tl.fromTo("#{pid}-stamp",{{opacity:0,scale:3,rotation:-30}},{{opacity:1,scale:1,rotation:-12,duration:.35,ease:"power4.in"}},{a+0.5+0.6*len(s["lines"])+0.4:.2f});')
    elif t == "stat":
        js.append(f'count("#{pid}-n",{s["value"]},{a+0.3:.2f},1.6);')
        P(f"#{pid} .stat", a + 0.3)
        P(f"#{pid}-l0", a + 2.0, .6)
    elif t == "compare":
        for j, _ in enumerate(s["bars"]):
            js.append(f'tl.fromTo("#{pid}-b{j}",{{scaleY:0}},{{scaleY:1,duration:.9,ease:"power3.out"}},{a+0.8+0.9*j:.2f});')
            P(f"#{pid}-v{j}", a + 1.5 + 0.9 * j)
        P(f"#{pid} .foot", a + 1.2)
    elif t == "cite":
        js.append(f'tl.fromTo("#{pid}-card",{{opacity:0,y:300}},{{opacity:1,y:0,duration:.6,ease:"power3.out"}},{a});')
    return js


def caption_chunks(text, start, dur, length, maxc=30):
    """split narration into <=maxc-char chunks at punctuation; time them by character count"""
    import re
    parts = [p for p in re.split(r"(?<=[、。？！])", text) if p]
    chunks, cur = [], ""
    for p in parts:
        if cur and len(cur) + len(p) > maxc:
            chunks.append(cur); cur = p
        else:
            cur += p
    if cur: chunks.append(cur)
    total = sum(len(c) for c in chunks)
    out, t = [], start
    for k, c in enumerate(chunks):
        d = dur * len(c) / total
        ln = (start + length - t) if k == len(chunks) - 1 else d
        out.append((round(t, 3), round(ln, 3), c)); t += d
    return out


CSS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "style.css")).read()


def build(script_path, work, tmpl):
    sp = json.load(open(script_path))
    os.makedirs(work, exist_ok=True)
    shutil.copytree(os.path.join(tmpl, "assets"), os.path.join(work, "assets"), dirs_exist_ok=True)
    for f in ("hyperframes.json", "package.json"):
        if os.path.exists(os.path.join(tmpl, f)):
            shutil.copy(os.path.join(tmpl, f), work)
    cit = sp["citation"]
    t = 0.0
    timed = []
    for i, s in enumerate(sp["scenes"]):
        say = s["say"] + (cit["say"] + s.get("after", "") if s["type"] == "cite" else "")
        d = tts(say, os.path.join(work, "assets", f"vo{i}.wav"))
        ln = d + PAD + (CITE_HOLD if s["type"] == "cite" else 0)
        timed.append(dict(s, say=say, start=round(t, 3), dur=round(d, 3), len=round(ln, 3)))
        t += ln
    total = round(t, 3)
    body, js, caps, auds = [], [], [], []
    for i, s in enumerate(timed):
        body.append(f'<div id="s{i}" class="clip scene t-{s["type"]}" data-start="{s["start"]}" data-duration="{s["len"]}" data-track-index="1">{scene_html(i, s, cit)}</div>')
        js += scene_js(i, s, s["start"])
        if s["type"] != "cite":
            for j, (cs, cl, ct) in enumerate(caption_chunks(s["say"], s["start"], s["dur"], s["len"])):
                caps.append(f'<div id="cap{i}-{j}" class="clip cap" data-start="{cs}" data-duration="{cl}" data-track-index="2">{e(ct)}</div>')
        auds.append(f'<audio id="vo{i}" src="assets/vo{i}.wav" data-start="{s["start"]}" data-duration="{s["dur"]}" data-track-index="{4+i}" data-volume="1"></audio>')
    script = f"""
const tl = gsap.timeline({{ paused: true }});
const pop=(sel,at,d)=>tl.fromTo(sel,{{opacity:0,y:80,scale:.7}},{{opacity:1,y:0,scale:1,duration:d,ease:"back.out(2.2)"}},at);
const count=(sel,to,at,d)=>{{const el=document.querySelector(sel);const o={{v:0}};tl.fromTo(o,{{v:0}},{{v:to,duration:d,ease:"power3.out",onUpdate:()=>{{el.textContent=(to%1?o.v.toFixed(1):Math.round(o.v).toLocaleString())}}}},at);}};
tl.fromTo("#bgdots",{{backgroundPosition:"0px 0px"}},{{backgroundPosition:"0px 600px",duration:{total},ease:"none"}},0);
{chr(10).join(js)}
document.querySelectorAll('.cap').forEach(c=>{{const s=parseFloat(c.dataset.start);tl.fromTo(c,{{opacity:0,y:20}},{{opacity:1,y:0,duration:.2}},s);}});
window.__timelines["main"]=tl; tl.seek(0);
"""
    page = f"""<!doctype html><html lang="ja"><head><meta charset="UTF-8"/><meta name="viewport" content="width=1080, height=1920"/>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script><style>{CSS}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{total}" data-width="1080" data-height="1920">
<div id="bgdots"></div><div class="series">{e(sp.get("series",""))}</div>
{''.join(body)}{''.join(caps)}{''.join(auds)}</div><script>{script}</script></body></html>"""
    open(os.path.join(work, "index.html"), "w").write(page)
    json.dump(timed, open(os.path.join(work, "timed.json"), "w"), ensure_ascii=False, indent=1)
    return total


def render(work, out):
    env = dict(os.environ, HYPERFRAMES_NO_TELEMETRY="1", DO_NOT_TRACK="1")
    subprocess.run(["npx", "--yes", HF, "check", "--json"], cwd=work, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    subprocess.run(["npx", "--yes", HF, "render", "-o", os.path.abspath(out), "-q", "delivery"], cwd=work, env=env, check=True, stdout=subprocess.DEVNULL)


# 健康系の台本で使わない表現（言い切り・効能の断定）
BANNED = ["必ず治る", "絶対", "治ります", "効きます", "効果があります", "確実に", "100%"]
TYPES = {"hook", "myth", "point", "stat", "compare", "visual", "cite"}


def validate(sp):
    errs = []
    for k in ("slug", "citation", "scenes"):
        if k not in sp:
            errs.append(f"missing '{k}'")
    if errs:
        return errs
    for k in ("text", "say", "doi"):
        if not sp["citation"].get(k):
            errs.append(f"citation.{k} is required")
    sc = sp["scenes"]
    if sc[0]["type"] != "hook":
        errs.append("first scene must be 'hook'")
    if sc[-1]["type"] != "cite":
        errs.append("last scene must be 'cite'")
    for i, s in enumerate(sc):
        if s.get("type") not in TYPES:
            errs.append(f"scene {i}: unknown type {s.get('type')}")
        if s.get("type") == "visual" and s.get("kind") not in visuals.KINDS:
            errs.append(f"scene {i}: unknown visual kind {s.get('kind')}")
        if not s.get("say"):
            errs.append(f"scene {i}: 'say' is required")
        txt = json.dumps(s, ensure_ascii=False)
        for b in BANNED:
            if b in txt:
                errs.append(f"scene {i}: 断定表現『{b}』は使わない")
    return errs


def caption(sp):
    c = sp["citation"]
    plain = re.sub(r"<[^>]+>", " ", c["text"])
    plain = re.sub(r"\s+", " ", plain).strip()
    tags = " ".join("#" + t for t in sp.get("hashtags", ["論文", "健康", "科学", "雑学"]))
    hook = "".join(sp["scenes"][0].get("lines", []))
    return (f"{sp.get('caption') or hook}\n\n"
            f"📄 出典: {plain}\nhttps://doi.org/{c['doi']}\n\n"
            f"{c.get('note', '')}\n音声: VOICEVOX:ずんだもん\n\n{tags}\n")


if __name__ == "__main__":
    import argparse, tempfile
    ap = argparse.ArgumentParser()
    ap.add_argument("script")
    ap.add_argument("--out", default="out")
    ap.add_argument("--work")
    ap.add_argument("--template", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "template"))
    ap.add_argument("--no-render", action="store_true")
    a = ap.parse_args()
    sp = json.load(open(a.script))
    errs = validate(sp)
    if errs:
        print("台本エラー:\n  " + "\n  ".join(errs), file=sys.stderr)
        sys.exit(1)
    slug = sp["slug"]
    work = a.work or tempfile.mkdtemp(prefix=f"reel-{slug}-")
    os.makedirs(a.out, exist_ok=True)
    total = build(a.script, work, a.template)
    open(os.path.join(a.out, f"{slug}.caption.txt"), "w").write(caption(sp))
    print(f"built {work} ({total:.1f}s)")
    if not a.no_render:
        out = os.path.join(a.out, f"{slug}.mp4")
        render(work, out)
        print("rendered", out)
