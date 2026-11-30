"""「visual」場面の図解アニメーション（SVG + GSAP）。

実験の様子を想像できるように、よく使う図を部品として用意する。
台本では {"type": "visual", "kind": "<下の名前>", ...} と書く。各 kind の項目は docs/script-format.md を参照。

  dominoes  ドミノ倒し（過去 → 今の行動、のような因果の連鎖）
  fork      分かれ道（どちらの道を選ぶか、片方が塞がれている など）
  thought   人物と吹き出し（心の中の声、2つの欲求 など）
  persons   2人の人物と真ん中の物（2人で1つのマウス など）
  eeg       脳波の波形（準備電位がじわじわ上がる / ゆらぎが積み重なってしきい値を超える）
  timeline  時間軸の上に出来事を並べる（準備電位 → 意図 → 動作 など）
  clock     リベットの時計（点がぐるぐる回る）
  brain     横から見た脳と、光る場所（fMRI・電極・刺激のアイコン付き）
  choice    2つのボタンから1つを選ぶ（予測マーク付きにもできる）
"""
import html as H
import math
import random

e = H.escape
INK, TEAL, RED, YEL, GRAY, GROUND = "#111", "#0f7a70", "#e63946", "#ffe14d", "#9a9a9a", "#fffaf0"
W, HGT = 760, 520  # SVG の大きさ（場面の幅に合わせる）
FONT = 'font-family="NotoJPLocal" font-weight="900"'


def _txt(x, y, s, size=34, fill=INK, anchor="middle", id_=None, extra=""):
    i = f' id="{id_}"' if id_ else ""
    return f'<text{i} x="{x:.0f}" y="{y:.0f}" font-size="{size}" fill="{fill}" text-anchor="{anchor}" {FONT} {extra}>{e(str(s))}</text>'


def _person(x, y, s=1.0, fill="#fff"):
    """簡単な人物（頭と胴）。(x, y) は足元"""
    return (f'<circle cx="{x}" cy="{y-150*s}" r="{38*s}" fill="{fill}" stroke="{INK}" stroke-width="7"/>'
            f'<path d="M{x-62*s},{y} Q{x-62*s},{y-100*s} {x},{y-100*s} Q{x+62*s},{y-100*s} {x+62*s},{y} Z" fill="{fill}" stroke="{INK}" stroke-width="7"/>')


def _bubble(x, y, w, text, id_, tail_x, tail_y, color="#fff"):
    h = 84
    size = min(36, int((w - 30) / max(1, len(text))))
    return (f'<g id="{id_}"><path d="M{x-w/2+20},{y-h/2} h{w-40} q20,0 20,20 v{h-40} q0,20 -20,20 '
            f'H{(x+tail_x)/2+18} L{tail_x},{tail_y} L{(x+tail_x)/2-6},{y+h/2} H{x-w/2+20} q-20,0 -20,-20 v{-(h-40)} q0,-20 20,-20 Z" '
            f'fill="{color}" stroke="{INK}" stroke-width="6"/>' + _txt(x, y + size * 0.36, text, size) + '</g>')


# ---------------------------------------------------------------- 各図の HTML

def dominoes(pid, s):
    labels = s.get("labels", ["過去", "今の行動"])
    n = s.get("n", 6)
    gap = (W - 160) / (n - 1)
    out = [f'<line x1="40" y1="400" x2="{W-40}" y2="400" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>']
    for k in range(n):
        x = 80 + gap * k
        c = TEAL if k == n - 1 else ("#fff" if k else YEL)
        out.append(f'<rect id="{pid}-d{k}" x="{x-22:.0f}" y="230" width="44" height="170" rx="8" fill="{c}" stroke="{INK}" stroke-width="7"/>')
    out.append(_txt(80, 460, labels[0], 34))
    out.append(_txt(80 + gap * (n - 1), 460, labels[-1], 34, TEAL))
    if len(labels) > 2:
        out.append(_txt(W / 2, 460, labels[1], 34))
    out.append(_txt(W / 2, 150, s.get("note", "→ → →"), 38, GRAY, id_=f"{pid}-note"))
    return "".join(out)


def fork(pid, s):
    L, R = s.get("left", "左"), s.get("right", "右")
    out = [f'<path id="{pid}-road" d="M380,500 L380,330 Q380,260 230,200 L120,150 M380,330 Q380,260 530,200 L640,150" '
           f'fill="none" stroke="{INK}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>',
           f'<path d="M380,500 L380,330 Q380,260 230,200 L120,150 M380,330 Q380,260 530,200 L640,150" fill="none" stroke="#fff" stroke-width="10" stroke-dasharray="20 18"/>',
           _txt(130, 110, L, 36, id_=f"{pid}-L"), _txt(630, 110, R, 36, id_=f"{pid}-R")]
    b = s.get("blocked")
    if b in ("left", "right"):
        cx, cy = (175, 175) if b == "left" else (585, 175)
        out.append(f'<g id="{pid}-x"><circle cx="{cx}" cy="{cy}" r="46" fill="{RED}" stroke="{INK}" stroke-width="6"/>'
                   f'<path d="M{cx-20},{cy-20} L{cx+20},{cy+20} M{cx+20},{cy-20} L{cx-20},{cy+20}" stroke="#fff" stroke-width="10" stroke-linecap="round"/></g>')
    out.append(f'<circle id="{pid}-dot" cx="380" cy="490" r="30" fill="{YEL}" stroke="{INK}" stroke-width="7"/>')
    return "".join(out)


def thought(pid, s):
    bubbles = s.get("bubbles", ["…"])
    out = [_person(380, 500, 1.15)]
    pos = [(200, 120, 220, 300), (560, 120, 540, 300)] if len(bubbles) > 1 else [(380, 110, 380, 290)]
    for k, (b, (x, y, tx, ty)) in enumerate(zip(bubbles, pos)):
        w = max(260, min(360, 46 * len(b) + 60))
        out.append(_bubble(x, y, w, b, f"{pid}-b{k}", tx, ty, YEL if k == s.get("hl", -1) else "#fff"))
    return "".join(out)


def persons(pid, s):
    labels = s.get("labels", ["", ""])
    bubbles = s.get("bubbles", ["", ""])
    out = [_person(150, 470, 1.0, "#fff"), _person(610, 470, 1.0, "#dff3ef")]
    out += [_txt(150, 512, labels[0], 32), _txt(610, 512, labels[1], 32)]
    center = s.get("center")
    if center:
        out.append(f'<g id="{pid}-c"><rect x="320" y="330" width="120" height="150" rx="56" fill="#fff" stroke="{INK}" stroke-width="7"/>'
                   f'<line x1="380" y1="330" x2="380" y2="390" stroke="{INK}" stroke-width="6"/>'
                   f'<path d="M210,330 Q300,300 330,360 M550,330 Q460,300 430,360" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/></g>')
        out.append(_txt(380, 512, center, 32, TEAL))
    for k, (b, x) in enumerate(zip(bubbles, (190, 570))):
        if b:
            out.append(_bubble(x, 110, max(240, 44 * len(b) + 60), b, f"{pid}-b{k}", 150 if k == 0 else 610, 270, YEL))
    return "".join(out)


def _eeg_path(mode, seed=3, rise_from=0.45, end=0.85, amp=230):
    """準備電位らしい波形（上向きに描く）。mode=rp: じわじわ上昇, noise: ランダムな積み重ね"""
    rnd = random.Random(seed)
    pts, x0, x1, y0 = [], 40, W - 40, 380
    n = 160
    v = 0.0
    for k in range(n + 1):
        f = k / n
        x = x0 + (x1 - x0) * f
        if mode == "noise":
            v = max(0.0, v + rnd.uniform(-0.9, 1.25)) if f < end else v
            y = y0 - v * 7
        else:
            ramp = 0 if f < rise_from else ((min(f, end) - rise_from) / (end - rise_from)) ** 1.6
            y = y0 - amp * ramp + rnd.uniform(-9, 9) * (1 - ramp * 0.6)
        pts.append((x, y))
    return "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts), pts


def eeg(pid, s):
    mode = s.get("mode", "rp")
    end = 0.85
    out = [f'<rect x="10" y="40" width="{W-20}" height="400" rx="24" fill="#fff" stroke="{INK}" stroke-width="7"/>',
           f'<line x1="40" y1="380" x2="{W-40}" y2="380" stroke="#ddd" stroke-width="4"/>']
    traces = s.get("traces") or [{"label": s.get("trace_label", "")}]
    for k, tr in enumerate(traces):
        d, pts = _eeg_path(mode, seed=3 + k * 7, rise_from=0.45 + 0.06 * k, amp=230 - 40 * k)
        c = tr.get("color", TEAL if k == 0 else GRAY)
        out.append(f'<path id="{pid}-w{k}" d="{d}" fill="none" stroke="{c}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>')
        if tr.get("label"):
            out.append(_txt(60, 90 + 46 * k, "━ " + tr["label"], 32, c, anchor="start", id_=f"{pid}-tl{k}"))
    if mode == "noise" or s.get("threshold"):
        out.append(f'<g id="{pid}-th"><line x1="40" y1="160" x2="{W-40}" y2="160" stroke="{RED}" stroke-width="6" stroke-dasharray="18 12"/>'
                   + _txt(W - 50, 145, s.get("threshold_label", "しきい値"), 30, RED, anchor="end") + '</g>')
    mx = 40 + (W - 80) * end
    out.append(f'<g id="{pid}-mv"><line x1="{mx:.0f}" y1="60" x2="{mx:.0f}" y2="420" stroke="{INK}" stroke-width="6"/>'
               + _txt(mx, 490, s.get("mark", "動いた！"), 38) + '</g>')
    it = s.get("intent")
    if it:
        ix = 40 + (W - 80) * it.get("at", 0.75)
        out.append(f'<g id="{pid}-in"><line x1="{ix:.0f}" y1="60" x2="{ix:.0f}" y2="420" stroke="{RED}" stroke-width="6" stroke-dasharray="14 10"/>'
                   + _txt(ix - 10, 490, it.get("label", "動こうと思った"), 32, RED, anchor="end") + '</g>')
    return "".join(out)


def timeline(pid, s):
    ev = s["events"]
    ts = [v["t"] for v in ev]
    lo, hi = min(ts), max(ts)
    pad = (hi - lo) * 0.12 or 1
    unit = s.get("unit", "秒")
    if s.get("even", unit == "年"):  # 年表は等間隔に並べる（年の差で詰まらないように）
        order = {v: k for k, v in enumerate(ts)}
        X = lambda t: 90 + (W - 200) * order[t] / max(1, len(ts) - 1)
    else:
        X = lambda t: 70 + (W - 140) * (t - lo + pad) / (hi - lo + 2 * pad)
    out = [f'<line id="{pid}-ax" x1="30" y1="280" x2="{W-30}" y2="280" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>',
           f'<path d="M{W-30},280 l-26,-18 v36 Z" fill="{INK}"/>']
    sp = s.get("span")
    if sp:
        a, b = X(sp[0]), X(sp[1])
        out.append(f'<g id="{pid}-sp"><rect x="{a:.0f}" y="252" width="{b-a:.0f}" height="56" fill="{YEL}" opacity=".9"/>'
                   + _txt((a + b) / 2, 505, s.get("span_label", ""), 34, INK) + '</g>')
    for k, v in enumerate(ev):
        x = X(v["t"])
        up = k % 2 == 0
        c = {"teal": TEAL, "red": RED, "ink": INK, "gray": GRAY}.get(v.get("color", ""), TEAL if k == len(ev) - 1 else INK)
        y_lab = 150 if up else 420
        tick = (f'{v["t"]:g}{unit}' if unit != "年" else f'{v["t"]:.0f}{unit}') if s.get("ticks", True) else ""
        lab = v["label"]
        size = min(36, int(300 / max(1, len(lab))))
        out.append(f'<g id="{pid}-e{k}"><circle cx="{x:.0f}" cy="280" r="20" fill="{c}" stroke="{INK}" stroke-width="6"/>'
                   f'<line x1="{x:.0f}" y1="{260 if up else 300}" x2="{x:.0f}" y2="{y_lab + (14 if up else -40)}" stroke="{c}" stroke-width="5"/>'
                   + _txt(x, y_lab, lab, size, c) + (_txt(x, y_lab + (-46 if up else 46), tick, 28, GRAY) if tick else "") + '</g>')
    return "".join(out)


def clock(pid, s):
    cx, cy, r = 380, 260, 200
    out = [f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#fff" stroke="{INK}" stroke-width="9"/>']
    for k in range(60):
        a = math.radians(k * 6 - 90)
        r1 = r - (30 if k % 5 == 0 else 14)
        out.append(f'<line x1="{cx+r1*math.cos(a):.1f}" y1="{cy+r1*math.sin(a):.1f}" x2="{cx+(r-4)*math.cos(a):.1f}" y2="{cy+(r-4)*math.sin(a):.1f}" stroke="{INK}" stroke-width="{5 if k % 5 == 0 else 2}"/>')
        if k % 15 == 0:
            out.append(_txt(cx + (r - 62) * math.cos(a), cy + (r - 62) * math.sin(a) + 12, k, 34))
    out.append(f'<g id="{pid}-hand"><line x1="{cx}" y1="{cy}" x2="{cx}" y2="{cy-r+40}" stroke="{TEAL}" stroke-width="6" opacity=".35"/>'
               f'<circle cx="{cx}" cy="{cy-r+40}" r="22" fill="{RED}" stroke="{INK}" stroke-width="6"/></g>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="12" fill="{INK}"/>')
    out.append(_txt(cx, 510, s.get("note", "点の位置を覚えておく"), 34, TEAL, id_=f"{pid}-note"))
    return "".join(out)


# 横から見た脳（左が前）。region の位置
BRAIN = "M150,300 C120,190 210,95 340,85 C470,70 600,110 640,210 C675,290 640,360 560,370 C540,420 470,430 430,400 C380,420 300,410 260,380 C190,380 160,350 150,300 Z"
REGIONS = {"presma": (330, 120), "sma": (380, 112), "premotor": (275, 150), "parietal": (520, 140),
           "front": (200, 230), "motor": (430, 110), "whole": (400, 240)}


def brain(pid, s):
    rx, ry = REGIONS.get(s.get("region", "sma"), REGIONS["sma"])
    out = [f'<path d="{BRAIN}" fill="#ffd9d0" stroke="{INK}" stroke-width="8"/>',
           f'<path d="M230,250 C300,200 360,280 430,230 M300,330 C360,300 420,350 500,300 M420,170 C470,200 520,170 570,220" fill="none" stroke="#e7a99a" stroke-width="7" stroke-linecap="round"/>',
           f'<path d="M560,370 C560,420 540,470 520,500" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>',
           _txt(170, 470, "← 前", 30, GRAY)]
    tool = s.get("tool")
    if tool == "fmri":
        out.append(f'<g id="{pid}-tool"><rect x="80" y="40" width="600" height="430" rx="60" fill="none" stroke="{GRAY}" stroke-width="6" stroke-dasharray="10 12"/>'
                   + _txt(660, 90, "fMRI", 32, GRAY, anchor="end") + '</g>')
    elif tool == "electrode":
        out.append(f'<g id="{pid}-tool"><line x1="{rx+120}" y1="{ry-90}" x2="{rx+6}" y2="{ry}" stroke="{INK}" stroke-width="6"/>'
                   f'<rect x="{rx+110}" y="{ry-110}" width="40" height="30" rx="6" fill="{GRAY}" stroke="{INK}" stroke-width="5"/></g>')
    elif tool == "stim":
        out.append(f'<path id="{pid}-tool" d="M{rx+70},{ry-110} l-40,60 h30 l-40,60 l90,-80 h-34 l34,-40 Z" fill="{YEL}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>')
    elif tool == "eeg":
        dots = [(250, 120), (330, 95), (420, 88), (510, 105), (590, 160)]
        out.append(f'<g id="{pid}-tool">' + "".join(f'<circle cx="{x}" cy="{y}" r="14" fill="{GRAY}" stroke="{INK}" stroke-width="5"/>' for x, y in dots) + '</g>')
    out.append(f'<circle id="{pid}-glow" cx="{rx}" cy="{ry+20}" r="44" fill="{YEL}" opacity=".75" stroke="{RED}" stroke-width="6"/>')
    if s.get("label"):
        out.append(_txt(rx, ry + 30 + 150 if ry < 200 else ry - 90, s["label"], 36, RED, id_=f"{pid}-lab",
                        extra='paint-order="stroke" stroke="#fff" stroke-width="10"'))
    return "".join(out)


def choice(pid, s):
    opts = s.get("options", ["左", "右"])
    out = []
    for k, o in enumerate(opts[:2]):
        x = 210 + 340 * k
        out.append(f'<g id="{pid}-o{k}"><rect x="{x-130}" y="250" width="260" height="170" rx="36" fill="#fff" stroke="{INK}" stroke-width="8"/>'
                   + _txt(x, 352, o, min(60, int(220 / max(1, len(o))))) + '</g>')
    if s.get("predict"):
        out.append(f'<g id="{pid}-pr"><path d="{BRAIN}" transform="translate(300,20) scale(.26)" fill="#ffd9d0" stroke="{INK}" stroke-width="26"/>'
                   + _txt(380, 200, s.get("predict_label", "予測：こっち？"), 34, RED) + '</g>')
    elif s.get("note"):
        out.append(_txt(380, 170, s["note"], 40, TEAL, id_=f"{pid}-pr"))
    pick = s.get("pick", 1)
    out.append(f'<g id="{pid}-hand"><circle cx="{210+340*pick}" cy="480" r="34" fill="{YEL}" stroke="{INK}" stroke-width="7"/>'
               f'<rect x="{210+340*pick-14}" y="430" width="28" height="56" rx="12" fill="{YEL}" stroke="{INK}" stroke-width="6"/></g>')
    return "".join(out)


KINDS = {"dominoes": dominoes, "fork": fork, "thought": thought, "persons": persons, "eeg": eeg,
         "timeline": timeline, "clock": clock, "brain": brain, "choice": choice}


def visual_html(pid, s):
    k = s.get("kind")
    if k not in KINDS:
        raise ValueError(f"unknown visual kind: {k}")
    kick = f'<div class="kicker" id="{pid}-k">{e(s["kicker"])}</div>' if s.get("kicker") else ""
    cap = (f'<div class="line"><span class="w mid hl" id="{pid}-cap" style="font-size:{min(52, int(740 / max(1, len(s["caption"]))))}px">{e(s["caption"])}</span></div>'
           if s.get("caption") else "")
    return kick + f'<svg class="vis" id="{pid}-svg" viewBox="0 0 {W} {HGT}" width="{W}" height="{HGT}">{KINDS[k](pid, s)}</svg>' + cap


# ---------------------------------------------------------------- 各図の動き

def visual_js(pid, s, a, d):
    """a: 場面の開始秒, d: ナレーションの長さ（秒）"""
    k = s["kind"]
    J = []
    P = lambda sel, at, du=0.45: J.append(f'pop("{sel}",{at:.2f},{du});')
    T = lambda sel, frm, to, at: J.append(f'tl.fromTo("{sel}",{frm},{to},{at:.2f});')
    if s.get("kicker"):
        P(f"#{pid}-k", a)
    T(f"#{pid}-svg", "{opacity:0,scale:.9}", '{opacity:1,scale:1,duration:.4,ease:"back.out(2)"}', a + 0.1)
    span = max(1.2, d - 1.0)
    if k == "dominoes":
        n = s.get("n", 6)
        for j in range(n - 1):
            T(f"#{pid}-d{j}", "{rotation:0}", f'{{rotation:62,transformOrigin:"100% 100%",duration:.35,ease:"power2.in"}}', a + 0.6 + span * 0.7 * j / (n - 1))
        T(f"#{pid}-d{n-1}", "{rotation:0}", '{rotation:8,transformOrigin:"100% 100%",duration:.3,ease:"power2.in",yoyo:true,repeat:1}', a + 0.6 + span * 0.7)
        P(f"#{pid}-note", a + 0.5)
    elif k == "fork":
        side = s.get("chosen", "right")
        tx, ty = (-250, -330) if side == "left" else (250, -330)
        J.append(f'tl.fromTo("#{pid}-dot",{{x:0,y:0}},{{keyframes:[{{x:0,y:-170,duration:{span*0.35:.2f}}},{{x:{tx},y:{ty},duration:{span*0.4:.2f}}}],ease:"none"}},{a+0.6:.2f});')
        P(f"#{pid}-L", a + 0.3); P(f"#{pid}-R", a + 0.45)
        if s.get("blocked"):
            T(f"#{pid}-x", "{scale:0,transformOrigin:'50% 50%'}", '{scale:1,duration:.4,ease:"back.out(3)"}', a + 0.6 + span * 0.3)
    elif k in ("thought", "persons"):
        nb = len(s.get("bubbles", []))
        for j in range(nb):
            if s["bubbles"][j]:
                T(f"#{pid}-b{j}", "{scale:0,transformOrigin:'50% 100%'}", '{scale:1,duration:.4,ease:"back.out(2.5)"}', a + 0.6 + span * 0.45 * j)
        if k == "persons" and s.get("center"):
            T(f"#{pid}-c", "{x:-10}", '{x:10,duration:.25,yoyo:true,repeat:5,ease:"sine.inOut"}', a + 0.8)
    elif k == "eeg":
        ntr = len(s.get("traces") or [1])
        for j in range(ntr):
            J.append(f'(()=>{{const p=document.querySelector("#{pid}-w{j}");const L=p.getTotalLength();tl.fromTo(p,{{strokeDasharray:L,strokeDashoffset:L}},{{strokeDashoffset:0,duration:{span*0.75:.2f},ease:"none"}},{a+0.5:.2f});}})();')
            if (s.get("traces") or [{}])[0].get("label") or s.get("trace_label"):
                P(f"#{pid}-tl{j}", a + 0.4 + 0.3 * j)
        if s.get("mode") == "noise" or s.get("threshold"):
            P(f"#{pid}-th", a + 0.4)
        if s.get("intent"):
            P(f"#{pid}-in", a + 0.5 + span * 0.75 * s["intent"].get("at", 0.75) / 0.85)
        P(f"#{pid}-mv", a + 0.5 + span * 0.75)
    elif k == "timeline":
        T(f"#{pid}-ax", "{scaleX:0,transformOrigin:'0% 50%'}", '{scaleX:1,duration:.5,ease:"power2.out"}', a + 0.2)
        ev = s["events"]
        for j in range(len(ev)):
            P(f"#{pid}-e{j}", a + 0.6 + span * 0.8 * j / max(1, len(ev) - 1))
        if s.get("span"):
            T(f"#{pid}-sp", "{opacity:0}", "{opacity:1,duration:.5}", a + 0.6 + span * 0.85)
    elif k == "clock":
        laps = max(1, round(d / 2.56))
        J.append(f'tl.fromTo("#{pid}-hand",{{rotation:0}},{{rotation:{360*laps},svgOrigin:"380 260",duration:{2.56*laps:.2f},ease:"none"}},{a+0.3:.2f});')
        P(f"#{pid}-note", a + 0.8)
    elif k == "brain":
        if s.get("tool"):
            P(f"#{pid}-tool", a + 0.4)
        T(f"#{pid}-glow", "{scale:0,opacity:0,transformOrigin:'50% 50%'}", '{scale:1,opacity:.75,duration:.5,ease:"back.out(2)"}', a + 0.8)
        T(f"#{pid}-glow", "{scale:1}", f'{{scale:1.25,transformOrigin:"50% 50%",duration:.5,yoyo:true,repeat:{max(1, int(span))},ease:"sine.inOut"}}', a + 1.3)
        if s.get("label"):
            P(f"#{pid}-lab", a + 1.0)
    elif k == "choice":
        P(f"#{pid}-o0", a + 0.3); P(f"#{pid}-o1", a + 0.45)
        if s.get("predict") or s.get("note"):
            P(f"#{pid}-pr", a + 0.7)
        T(f"#{pid}-hand", "{y:120,opacity:0}", '{y:0,opacity:1,duration:.5,ease:"power2.out"}', a + 0.6 + span * 0.4)
        pick = s.get("pick", 1)
        T(f"#{pid}-o{pick} rect", "{fill:'#ffffff'}", f'{{fill:"{YEL}",duration:.2}}', a + 1.1 + span * 0.4)
        T(f"#{pid}-o{pick}", "{scale:1}", '{scale:.92,transformOrigin:"50% 50%",duration:.12,yoyo:true,repeat:1}', a + 1.1 + span * 0.4)
    if s.get("caption"):
        P(f"#{pid}-cap", a + 0.5 + span * 0.55)
    return J
