"""描いたコマに、寄り・揺れ・文字・音をつけて MP4 にする。usage: compose.py video i n | audio | mux n | stills f,f 出力先。FR=コマの場所"""
import json, math, os, subprocess, sys, wave, glob, bisect
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); O = f"{HERE}/out"; FR = os.environ.get("FR", f"{O}/frames"); W, H = 1080, 1920
TM = json.load(open(f"{O}/timed.json")); T = {s["id"]: s for s in TM["scenes"]}; END = TM["scenes"][-1]["f1"]; A = lambda i, n=0: T[i]["f0"] + n; at = lambda i, s: T[i]["f0"] + round(s * 30)
FONT = f"{HERE}/../../template/assets/fonts/NotoSansJP.ttf"; _f = {}; YE, WH, RD = (255, 206, 10), (255, 255, 255), (255, 74, 40)
sm = lambda u: (lambda v: v * v * (3 - 2 * v))(min(1, max(0, u)))
# カットの順番: (コマの名前, 始まり, 長さ)。長さは scene.py / scene2.py のカットに合わせる
HK = [("m_eyes", 30), ("m_grab", 45), ("m_chop", 45), ("m_pickle", 45), ("m_sear", 30), ("m_wrap", 75), ("m_tie", 30), ("m_hole", 60), ("m_lower", 60), ("m_bury", 45), ("night", 30), ("m_dig", 30), ("m_open", 60), ("m_shred", 45), ("m_place", 30), ("m_finish", 60)]  # 本気モード。15コマ=1拍
S = [("hook2", 0, 72), ("hello", 72, A("pork")), ("g_pork", A("pork"), A("pork", 36)), ("pork", A("pork", 36), A("seed")), ("g_seed", A("seed"), A("seed", 36)), ("p_seeds", A("seed", 36), A("seed", 66)), ("p_open", A("seed", 66), A("paste")), ("mortar", A("paste"), A("paste", 54)), ("paint", A("paste", 54), A("orange")), ("g_orange", A("orange"), A("orange", 34)), ("orange", A("orange", 34), A("rub")), ("g_garlic", A("rub"), A("rub", 32)), ("rub", A("rub", 32), A("switch")), ("wonder", A("switch"), A("switch", 64)), ("black", A("switch", 64), A("h_in"))]
for n_, d_ in HK: S.append((n_, S[-1][2], S[-1][2] + d_))
assert S[-1][2] == A("quiz"), S[-1]
S += [("quiz2", A("quiz"), A("ans")), ("tada", A("ans"), A("ans", 48)), ("photo2", A("ans", 48), A("name")), ("photo1", A("name"), A("name", 78)), ("photo3", A("name", 78), A("end")), ("bye", A("end"), END)]
C0 = {n: a for n, a, _ in S}; HON = {n for n, _ in HK}
# 寄り方: (始めの倍率, 終わりの倍率, 中心x, 中心y)。本気モードは3Dのカメラが動くので、ここでは寄らない
Z = dict(hook2=(1.0, 1.10, .5, .5), hello=(1.0, 1.06, .5, .45), g_pork=(1.0, 1.05, .5, .55), g_seed=(1.0, 1.05, .45, .6), g_orange=(1.0, 1.05, .45, .6), g_garlic=(1.0, 1.05, .5, .6), pork=(1.04, 1.12, .5, .60), mortar=(1.0, 1.10, .5, .55), paint=(1.0, 1.08, .45, .5), orange=(1.0, 1.10, .5, .42), rub=(1.06, 1.14, .5, .58), wonder=(1.0, 1.12, .5, .40), quiz2=(1.0, 1.12, .5, .45), tada=(1.08, 1.0, .5, .45), bye=(1.0, 1.05, .5, .5))
SHAKE = [(C0["pork"] + 12, 16), (C0["m_eyes"] + 8, 14), (C0["m_tie"] + 14, 12), (C0["m_bury"], 8), (C0["m_finish"], 6), (A("ans", 2), 8)]
WHIP = {"m_chop": 1, "m_sear": 1, "m_hole": -1, "m_shred": 1}  # 横に振って切り替えるカット


def font(sz, w=900):
    if (sz, w) not in _f: f = ImageFont.truetype(FONT, sz); f.set_variation_by_axes([w]); _f[sz, w] = f
    return _f[sz, w]


_c = {}
def line(parts, sz, stroke=None, w=900, sp=2):
    k = (tuple(parts), sz, w, stroke)
    if k in _c: return _c[k]
    st = stroke if stroke is not None else max(3, round(sz * .13)); f = font(sz, w); xs = []; x = 0
    for t, c in parts:
        for ch in t: xs.append((x, ch, c)); x += f.getlength(ch) + sp
    P = st + 26; im = Image.new("RGBA", (int(x) + 2 * P, int(sz * 1.35) + 2 * P)); sh = Image.new("L", im.size); ds = ImageDraw.Draw(sh)
    for x, ch, c in xs: ds.text((P + x, P + 5), ch, 150, f, stroke_width=st, stroke_fill=150)
    im.putalpha(sh.filter(ImageFilter.GaussianBlur(9))); d = ImageDraw.Draw(im)
    for x, ch, c in xs: d.text((P + x, P), ch, (10, 10, 10, 255), f, stroke_width=st, stroke_fill=(10, 10, 10, 255))
    for x, ch, c in xs: d.text((P + x, P), ch, (*c, 255), f)
    _c[k] = im; return im


def pill(t, sz, bg=(196, 48, 28), fg=WH):
    k = ("pill", t, sz, bg)
    if k in _c: return _c[k]
    f = font(sz); w = f.getlength(t); px, py = int(sz * .6), int(sz * .28); q = (int(w) + 2 * px, int(sz * 1.12) + 2 * py); im = Image.new("RGBA", q); d = ImageDraw.Draw(im); d.rounded_rectangle((1, 1, q[0] - 2, q[1] - 2), q[1] // 2, (*bg, 255), (255, 255, 255, 235), max(2, sz // 14)); d.text((q[0] / 2, q[1] / 2), t, (*fg, 255), f, anchor="mm"); _c[k] = im; return im


def put(fr, im, cx, cy, s=1.0, a=1.0):
    if a <= 0: return
    if abs(s - 1) > .004: im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.BICUBIC)
    if a < 1: im = im.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * a)))
    fr.paste(im, (round(cx - im.width / 2), round(cy - im.height / 2)), im)


def serif(t, sz=118):
    if ("s", t) not in _c:
        f = ImageFont.truetype(f"{HERE}/ShipporiMincho-SemiBold.ttf", sz); gap = 10; w = sum(f.getlength(c) + gap for c in t); im = Image.new("RGBA", (int(w) + 60, sz * 2)); sh = Image.new("L", im.size); x = 30
        for c in t: ImageDraw.Draw(sh).text((x, sz * .3), c, 255, f, stroke_width=12, stroke_fill=255); x += f.getlength(c) + gap
        im.putalpha(sh.filter(ImageFilter.GaussianBlur(9))); x = 30
        for c in t: ImageDraw.Draw(im).text((x, sz * .3), c, (255, 252, 244, 255), f); x += f.getlength(c) + gap
        _c["s", t] = im
    return _c["s", t]


def inset(k, w=560, h=560):
    im = cel("m_hole", k); r = im.width / 1.0; y = int(im.height * .36); q = im.crop((0, y, im.width, y + int(r))).resize((w, h), Image.LANCZOS).convert("RGBA"); m = Image.new("L", (w, h)); ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), 48, 255); q.putalpha(m); ImageDraw.Draw(q).rounded_rectangle((3, 3, w - 4, h - 4), 46, None, (255, 255, 255, 255), 8); return q


def pop(k):
    if k < 0: return 0, 0
    return (.72 + .36 * k / 4 if k < 4 else 1.08 - .08 * min(1, (k - 4) / 4)), min(1, (k + 1) / 3)


# 見出し: (出る, 消える, 行, y, 大きさ[, 中心x])
def ing(no, name, t0, t1, t2, sz=112, y=340): return [(t0, t1, [[(f"材料 {no}", WH)]], 320, 76), (t1, t2, [[(f"材料 {no}", WH)], [(name, YE)]], y, sz)]
HD = [(6, 72, [[("この材料で", WH)], [("何の料理？", YE)]], 330, 118), (72, A("pork"), [[("世界の料理を", WH)], [("当ててみて", YE)]], 300, 112), *ing(1, "豚のかたまり肉", A("pork"), at("pork", 1.3), A("seed")), *ing(2, "赤い種", A("seed"), at("seed", 1.1), A("seed", 66), 128),
      (A("seed", 66), A("paste"), [[("アチョーテ", WH)], [("ベニノキの実の種", YE)]], 330, 104), (A("paste"), C0["paint"], [[("すりつぶして", WH)], [("ペーストに", YE)]], 1328, 104), (C0["paint"], A("orange"), [[("お肉にぬる", YE)]], 1345, 112), *ing(3, "すっぱいオレンジ", A("orange"), at("orange", 1.3), A("rub"), 104),
      (A("rub"), at("rub", 3.3), [[("材料 4", WH)], [("にんにく・オレガノ・塩", YE)]], 330, 82), (at("rub", 3.3), A("switch"), [[("よく もみこむ", WH)]], 330, 108), (A("switch"), A("switch", 64), [[("チャーシュー？", WH)]], 330, 118),
      (A("quiz"), at("quiz", 1.43), [[("ヒント", WH)], [("メキシコ", YE)]], 330, 128), (at("quiz", 1.43), A("ans"), [[("メキシコの", WH)], [("何の料理？", YE)]], 330, 124), (A("ans"), at("ans", .85), [[("正解は", WH)]], 300, 124), (at("ans", .85), A("name"), [[("メキシコ料理", WH)], [("コチニータ・ピビル", YE)]], 330, 100),
      (at("name", .7), A("name", 78), [[("ピビル ＝", WH)], [("地面の窯で焼いた", YE)]], 330, 104), (at("name", 2.64), A("end"), [[("世界の料理ベスト100", WH)], [("30位", YE)]], 330, 100), (A("end"), at("end", 1.09), [[("知ってた？", YE)]], 330, 128), (at("end", 1.09), END, [[("食べて", WH)], [("みたい？", YE)]], 300, 128)]
MEMO = [(at("pork", 1.3), "豚肉"), (at("seed", 1.1), "赤い種"), (at("orange", 1.3), "オレンジ"), (at("rub", 1.4), "にんにく等"), (A("quiz"), "紫玉ねぎ"), (A("quiz"), "バナナの葉")]
# 本気モードの文字: 明朝体で「何をしているか」を書く（出るカット, 文字, 消えるカット）
TAG = [("m_chop", "紫玉ねぎ", "m_pickle"), ("m_pickle", "酢漬けにする", "m_sear"), ("m_sear", "バナナの葉", "m_wrap"), ("m_wrap", "葉で包む", "m_hole"), ("m_hole", "地面の穴で蒸し焼き", "m_bury"), ("m_bury", "土に埋める", "night"), ("night", "ひと晩", "m_dig"), ("m_dig", "掘り出す", "m_open"), ("m_open", "葉をひらく", "m_shred"), ("m_shred", "手でほぐす", "m_place"), ("m_place", "紫玉ねぎをのせる", "m_finish")]
CAP = {"hook": ["この材料で作る、", "世界の料理。", "何か、わかりますか？"], "pork": ["1つめは、", "豚の、かたまり肉。"], "seed": ["2つめは、", "赤い種。", "ベニノキという木の、", "実の中に、入っています。"], "paste": ["すりつぶして、ペーストに。", "お肉に、ぬります。"], "orange": ["3つめは、", "すっぱいオレンジ。"], "rub": ["にんにくと、オレガノ、塩も入れて、", "よく、もみこみます。"], "switch": ["チャーシュー？", "いいえ。"],
       "h_onion": ["紫玉ねぎは、", "酢漬けに。"], "h_wrap": ["バナナの葉で包んで、", "水分をのがさず、", "香りをうつします。"], "h_hole": ["昔ながらの作り方では、", "地面の穴で、蒸し焼きに。"], "h_night": ["土に埋めて、", "ひと晩。"], "h_open": ["掘り出して、", "葉をひらいて、", "手で、ほぐします。"],
       "quiz": ["ヒントは、メキシコ。", "何の料理でしょう？"], "ans": ["正解は、", "コチニータ・ピビル！"], "name": ["ピビルは、地面の窯で焼いた、という意味。", "世界の料理ベスト100の、30位です。"], "end": ["知っていましたか？", "食べてみたいか、", "コメントで、教えてください。"]}
KEY = {"hook": ["セカイノ", "ナニカ"], "h_onion": ["スズケ"], "h_wrap": ["スイブン", "カオリ"], "h_hole": ["ジメンノ"], "h_night": ["ヒトバン"], "h_open": ["ハオ", "テデ"], "quiz": ["ナニノ"], "pork": ["ブタノ"], "seed": ["アカイタネ", "ベニ", "ミノ"], "paste": ["オニク"], "orange": ["スッパイ"], "rub": ["ヨク"], "switch": ["イイエ"], "ans": ["コチニイタピビル"], "name": ["セカイノ"], "end": ["タベテ", "コメントデ"]}
SUB = []
for i, ls in CAP.items():
    ts = [0] + [next(t for m, t in T[i]["marks"] if m.startswith(k)) for k in KEY.get(i, [])] + [min(T[i]["dur"] + .35, (T[i]["f1"] - T[i]["f0"]) / 30)]; assert len(ts) == len(ls) + 1, i; SUB += [(at(i, a), at(i, b), l) for a, b, l in zip(ts, ts[1:], ls)]
CNT = [A("quiz", 76 + 29 * i) for i in range(3)]
SRC = [(A("name", 78), END, ["ランキング：TasteAtlas（テイストアトラス）2026/27年版", "世界の伝統料理を集めたサイト。約54万件の評価から平均点順に100品"])]
# 写真: 名前 → (ファイル, 撮った人とライセンス, 横の中心, 横の動き)
PH = dict(photo1=("photo2", "Ryan Snyder（CC BY 2.0）", .5, .18), photo2=("photo1", "Jennifer Woodard Maderazo（CC BY 2.0）", .5, -.18), photo3=("photo1", "Jennifer Woodard Maderazo（CC BY 2.0）", .5, .18), p_seeds=("annatto1", "Misterneedlemouse（CC0）", .5, .1), p_open=("annatto2", "Jyotsna Nag（CC BY 4.0）", .56, .1))

_im = {}
def load(p):
    if p not in _im:
        if len(_im) > 6: _im.clear()
        _im[p] = Image.open(p).convert("RGB")
    return _im[p]
_ls = {}
def cel(n, k):
    if n not in _ls: _ls[n] = sorted(int(os.path.basename(p)[len(n) + 1:-4]) for p in glob.glob(f"{FR}/{n}_???.jpg"))
    L = _ls[n]
    if n == "night": k %= 30
    return load(f"{FR}/{n}_{L[max(0, bisect.bisect_right(L, k) - 1)]:03d}.jpg") if L else None


y_, x_ = np.mgrid[0:H, 0:W]; e_ = np.clip(((x_ / W - .5) ** 2 * 1.1 + (y_ / H - .5) ** 2) - .16, 0, 1); g_ = np.clip(1 - np.abs(y_ - 290) / 330, 0, 1)
VD = Image.fromarray(np.clip(g_ * 58 + e_ * 150, 0, 255).astype(np.uint8)); VN = Image.fromarray(np.clip(g_ * 30 + e_ * 330, 0, 255).astype(np.uint8))


def base(f):
    n, f0, f1 = next(s for s in S if s[1] <= f < s[2]); k = f - f0; u = k / max(1, f1 - f0 - 1)
    if n == "black": return Image.new("RGB", (W, H), (4, 4, 6)), n, k
    if n in PH:
        im = load(f"{HERE}/{PH[n][0]}.jpg"); r = max(W / im.width, H / im.height) * (1.04 + (.42 * sm(u) if n == "p_open" else .10 * u)); w, h = W / r, H / r; cx = (im.width - w) * (PH[n][2] + PH[n][3] * (u - .5)); cy = (im.height - h) * .5
        im = im.resize((W, H), Image.LANCZOS, (cx, cy, cx + w, cy + h))
    else:
        im = cel(n, k)
        if im is None: return Image.new("RGB", (W, H), (60, 60, 66)), n, k
        a, b, cx, cy = Z.get(n, (1.02, 1.02, .5, .5)); s = a + (b - a) * u; dx = dy = 0
        for t, amp in SHAKE:
            q = f - t
            if 0 <= q < 16: v = amp * math.exp(-q / 4.5); dx += v * math.sin(q * 2.6); dy += v * math.cos(q * 3.1); s = max(s, 1.02 + amp * .0016)
        w, h = im.width / s, im.height / s; j = im.width / W; x0 = min(max(0, (im.width - w) * cx + dx * j), im.width - w); y0 = min(max(0, (im.height - h) * cy + dy * j), im.height - h); im = im.resize((W, H), Image.LANCZOS, (x0, y0, x0 + w, y0 + h))
        im = im.filter(ImageFilter.UnsharpMask(1.6, 45, 2))
    if n in HON:  # 本気モードの色: 少し緑がかった影と、あたたかい光。カットの頭と終わりを横に振る
        im = im.convert("RGB", (1.05, .02, 0, -3, .02, 1.0, 0, 0, 0, .03, .90, 0)); i = [a for a, *_ in HK].index(n); nx = HK[i + 1][0] if i + 1 < len(HK) else None; q = 0
        if n in WHIP and k < 5: q = (1 - k / 5) ** 2 * WHIP[n]
        elif nx in WHIP and f1 - f <= 4: q = -((4 - (f1 - f) + 1) / 4) ** 2 * WHIP[nx]
        if q: v = abs(q); sh = int(260 * q); b = Image.new("RGB", (W, H)); b.paste(im, (sh, 0)); b.paste(im.crop((0, 0, 1, H)).resize((max(1, sh), H)) if sh > 0 else im.crop((W - 1, 0, W, H)).resize((max(1, -sh), H)), (0 if sh > 0 else W + sh, 0)); im = b.filter(ImageFilter.BoxBlur((70 * v, 0))).filter(ImageFilter.BoxBlur((35 * v, 0)))
    im.paste((6, 6, 10), (0, 0), VN if n in HON else VD)
    if k < 3 and n in ("quiz2", "night"): im = Image.blend(Image.new("RGB", (W, H), (4, 4, 6)), im, (k + 1) / 4)
    if n in ("tada", "photo1", "photo2", "photo3", "p_seeds", "p_open") and k < 4: im = Image.blend(im, Image.new("RGB", (W, H), (255, 250, 238)), .7 * (1 - k / 4))
    return im, n, k


def frame(f):
    im, n, k = base(f)
    if n == "night":  # 眠りの Z
        for i in range(3):
            q = (f * .022 + i / 3) % 1; put(im, line([("Z", WH)], 60 + 22 * i), 760 + 130 * q + 20 * math.sin(q * 9), 560 - 260 * q, .5 + .7 * q, .85 * math.sin(math.pi * q))
    for a, t, b in TAG:
        if C0[a] <= f < C0[b]: q = serif(t, 118); put(im, q, 540, 1345, min(1, 1010 / q.width), min(1, (f - C0[a] + 1) / 4, (C0[b] - f) / 3))
    if n == "photo1" and k >= 18:  # 「地面の窯」の言葉に合わせて、穴の場面を小さく見せる
        s, a = pop(k - 18); put(im, inset(min(58, 2 + k - 18)), 540, 1130, s, a)
    if n == "quiz2":  # 考える時間
        for i, t in enumerate(CNT):
            if t <= f < t + 29: s, a = pop(f - t); put(im, pill(str(3 - i), 120), 900, 620, s, a)
    for t0, t1, ls, y, sz, *cx in HD:
        if t0 <= f < t1:
            s, a = pop(f - t0); lh = sz * 1.32
            for j, l in enumerate(ls):
                z = round(sz * .72) if len(ls) == 2 and j == 0 else sz; q = line(l, z); fit = min(1, 1010 / q.width); put(im, q, cx[0] if cx else 540, y + (j - (len(ls) - 1) / 2) * lh * (.6 + .4 * s), s * fit, a)
    if MEMO[0][0] <= f < A("ans") and n != "black" and n not in HON:  # 材料メモ: 画面の上に1列でたまる
        L = [(t, pill(m, 32, (52, 46, 40))) for t, m in MEMO if f >= t]; tot = sum(p.width for _, p in L) + 8 * (len(L) - 1); r = min(1, 1040 / tot); x = 540 - tot * r / 2
        for t, p in L: s, a = pop(f - t); put(im, p, x + p.width * r / 2, 158, s * r, a); x += (p.width + 8) * r
    for t0, t1, l in SUB:
        if t0 <= f < t1: q = line([(l, WH)], 50, stroke=7, w=800, sp=0); put(im, q, 540, 1560, min(1, 1000 / q.width))
    for t0, t1, ls in SRC:
        if ls and t0 <= f < t1:
            for j, l in enumerate(ls): q = line([(l, WH)], 27, stroke=4, w=700, sp=0); put(im, q, 540, 1655 + j * 40, min(1, 1030 / q.width))
    if n in PH: put(im, line([(("写真：" if n.startswith("p_") else "実物の写真：") + PH[n][1], WH)], 25, stroke=4, w=600, sp=0), 540, 1745)
    if n == "bye":
        put(im, line([("曲：“Your Call” Kevin MacLeod (incompetech.com)　CC BY 4.0", WH)], 21, stroke=4, w=600, sp=0), 540, 1790)
        put(im, line([("音声：" + TM["credit"] + "　※3DとAIで制作したイメージです", WH)], 25, stroke=4, w=600, sp=0), 540, 1745)
    return im


# ---------- 音 ----------
SR = 48000
def audio():
    N = int(SR * END / 30); x = np.zeros(N); mu = np.zeros(N); rng = np.random.default_rng(2); K = lambda d: np.arange(int(d * SR)) / SR
    def add(s, t, g=1.0, b=None):
        b = x if b is None else b; i = int(t * SR); s = s[-i:] if i < 0 else s; i = max(0, i); j = min(N, i + len(s))
        if j > i: b[i:j] += g * s[:j - i]
    def lp(s, m): c = np.cumsum(np.r_[np.zeros(m), s]); q = (c[m:] - c[:-m]) / m; return np.r_[q, np.zeros(len(s) - len(q))]
    nz = lambda d: rng.standard_normal(int(d * SR)); sec = lambda f: f / 30
    def mar(f, d=.5): k = K(d); return (np.sin(2 * np.pi * f * k) + .35 * np.sin(2 * np.pi * f * 3.9 * k) * np.exp(-k / .04)) * np.exp(-k / .16) * np.minimum(1, k / .002)
    def thud(t, g=.8): k = K(.4); add(np.sin(2 * np.pi * (95 * k - 70 * k * k)) * np.exp(-k / .07), t, g); add(lp(nz(.09), 9) * np.exp(-K(.09) / .016), t, g * 1.2)
    def plop(t, g=.3, f=260): k = K(.16); add(np.sin(2 * np.pi * (f + 1500 * k) * k) * np.exp(-k / .045), t, g)
    def boing(t, g=.25, f=180): k = K(.45); add(np.sin(2 * np.pi * (f * k + 60 * np.sin(2 * np.pi * 3 * k) / 9 + 260 * k * k)) * np.exp(-k / .14), t, g)
    def clank(t, g=.16): k = K(.5); add(sum(np.sin(2 * np.pi * f * k) * np.exp(-k / d) for f, d in ((1230, .10), (2110, .07), (3370, .05), (820, .12))), t, g)
    def whoosh(t, g=.4, d=.34, m=26): add(lp(nz(d), m) * np.sin(np.pi * K(d) / d) ** 2 * 3, t - d * .5, g)
    def popn(t, f=720, g=.12): k = K(.1); add(np.sin(2 * np.pi * (f + 1400 * k) * k) * np.exp(-k / .022), t, g)
    def hiss(t, d, g=.10, m=2): k = K(d); add((nz(d) - lp(nz(d), 6)) * np.minimum(1, k / .02) * np.exp(-k / (d * .35)), t, g)
    def boom(t, g=.9): k = K(1.8); add(np.sin(2 * np.pi * (58 * k - 7 * k * k)) * np.exp(-k / .5), t, g); add(lp(nz(.7), 40) * np.exp(-K(.7) / .15), t, g * 2)
    # ふだんの曲: 軽いマリンバ（自作）。本気モードの曲は cook/music.py
    sw0, q0, a0, h0 = sec(A("switch", 32)), sec(A("quiz")), sec(A("ans")), sec(A("h_in")); b = 60 / 126 / 2; ch = [[262, 330, 392, 523], [220, 262, 330, 440], [175, 220, 262, 349], [196, 247, 294, 392]]; pat = [0, 2, 1, 3, 2, 1, 3, 2]
    for st, en in ((0, sw0), (q0, sec(END))):
        i = 0
        while st + i * b < en - .05:
            t = st + i * b; c = ch[(i // 8) % 4]; add(mar(c[pat[i % 8]] * 2), t, .10, mu)
            if i % 4 == 0: k = K(.35); add(np.sin(np.pi * c[0] * k) * np.exp(-k / .15), t, .17, mu)
            if i % 2: add(nz(.04) * np.exp(-K(.04) / .01), t, .018, mu)
            i += 1
    P = lambda i, f=0: sec(A(i, f)); Q = lambda n, f=0: sec(C0[n] + f); swish = lambda t, g=.32, d=.22, m=9: add(lp(nz(d), m) * np.sin(np.pi * K(d) / d), t, g)
    def door(t, g=1.0): add(lp(nz(.06), 6) * np.exp(-K(.06) / .012), t, .8 * g); whoosh(t + .15, .55 * g, .35, 40); clank(t + .03, .07 * g)
    door(.02); boing(P("hook", 74), .22); clank(P("hook", 86), .14)
    for n in ("g_pork", "g_seed", "g_orange", "g_garlic"): door(Q(n), .8); plop(Q(n, 15), .32, 230); whoosh(Q(n, 26), .4)
    p = Q("pork"); thud(p + 12 / 30, 1.0); clank(p + 26 / 30, .18); boing(p + 14 / 30, .18, 140); thud(p + 21 / 30, .3)
    add(mar(1174, 1.0), Q("p_seeds"), .16); add(mar(1568, 1.0), Q("p_open"), .16)
    for f in range(4, 54, 8): swish(P("paste", f), .30, .20, 5)
    for f in range(0, 76, 11): swish(Q("paint", f + 2))
    thud(Q("paint", 34), .35); popn(Q("paint", 36), 900, .2); p = lambda f: Q("orange", f)
    for f in (6, 20, 34): hiss(p(f), .22, .10); [plop(p(f + 6 + j * 3), .10, 420) for j in range(3)]
    k = K(.25); add(np.sin(2 * np.pi * (500 * k + 2400 * k * k)) * np.exp(-k / .1), p(40), .2); plop(p(46), .4, 200); boing(p(48), .3, 240); clank(p(54), .14); p = lambda f: Q("rub", f)
    for i in range(12): plop(p(6 + i), .08, 200 + 15 * i)
    for i in range(16): add(nz(.05) * np.exp(-K(.05) / .014), p(24 + i * 2.3), .045)
    for f in range(74, 116, 12): swish(p(f), .7, .2, 22)
    k = K(.35); add(np.sin(2 * np.pi * (420 * k + 300 * k * k)) * np.exp(-k / .2), P("switch", 3), .12); popn(P("switch", 32), 300, .2); add(lp(nz(.06), 5) * np.exp(-K(.06) / .012), P("switch", 64), 1.2)
    # 本気モード: 料理の音を曲の下に小さく重ねる
    boom(Q("m_eyes", 8), .55); hiss(Q("m_eyes", 12), .6, .10); door(Q("m_grab"), .7); plop(Q("m_grab", 15), .2, 200); whoosh(Q("m_grab", 28), .4)
    for f in range(0, 45, 5): add(nz(.03) * np.exp(-K(.03) / .004), Q("m_chop", f), .24); k = K(.10); add(np.sin(2 * np.pi * 190 * k) * np.exp(-k / .02), Q("m_chop", f), .42)
    whoosh(Q("m_dig", 4), .5); [thud(Q("m_dig", f), .4) for f in (3, 9, 14)]; hiss(Q("m_open", 10), 1.2, .12); swish(Q("m_open", 12), .4, .4, 14)
    k = K(1.4); add(lp(nz(1.4), 14) * np.minimum(1, np.minimum(k / .1, (1.4 - k) / .2)) * (1 + .4 * np.sin(2 * np.pi * 11 * k)), Q("m_pickle"), .30); [plop(Q("m_pickle", 4 + 6 * j), .10, 300 + 20 * j) for j in range(6)]
    k = K(1.5); add((lp(nz(1.5), 50) * 1.6 + (nz(1.5) - lp(nz(1.5), 5)) * .10) * np.minimum(1, np.minimum(k / .06, (1.5 - k) / .15)), Q("m_sear"), .75)
    for f in (4, 18, 32): add(nz(.3) * np.abs(np.sin(2 * np.pi * 7 * K(.3))) * np.sin(np.pi * K(.3) / .3), Q("m_wrap", f), .10)
    k = K(.22); add(np.sin(2 * np.pi * (240 * k + 700 * k * k)) * (k / .22), Q("m_tie", 8), .12); thud(Q("m_tie", 14), .6); hiss(Q("m_tie", 15), .5, .12)
    k = K(4.0); add(lp(nz(4.0), 70) * np.minimum(1, np.minimum(k / .1, (4.0 - k) / 1.2)), Q("m_hole"), 1.0); [add(nz(.02) * np.exp(-K(.02) / .004), Q("m_hole") + q, .16) for q in rng.uniform(0, 2.6, 40)]
    for f in range(0, 44, 7): add(lp(nz(.24), 34) * np.exp(-K(.24) / .06), Q("m_bury", f), 1.5)
    q = K(.8); add(lp(nz(.8), 30) * np.sin(np.pi * q / .8) ** 2 * (1 + .6 * np.sin(2 * np.pi * 24 * q)), Q("night", 2), .8); swish(Q("m_shred", 4), .35, .5, 12); hiss(Q("m_shred"), 1.2, .05); add(mar(1174, 1.2), Q("m_place", 24), .14); boom(Q("m_finish"), .5)
    [add(mar(988, .6), sec(t), .22) for t in CNT]; k = K(1.8)
    for f in (523, 659, 784, 1047): add(np.sin(2 * np.pi * f * k) * np.exp(-k / .5) * np.minimum(1, k / .004), a0, .13)
    add(nz(1.4) * np.exp(-K(1.4) / .35), a0, .035); clank(a0 + .1, .16); popn(P("name", 80), 640, .16); add(mar(1318, .8), P("name", 122), .2)
    for t0, *_ in HD: popn(sec(t0), 640, .07)
    for n, f0, f1 in S[1:]:
        if n in WHIP: whoosh(sec(f0), .6, .3, 16)
        elif n not in HON and n not in ("black", "photo3"): whoosh(sec(f0), .22)
    vo = np.zeros(N)
    for i, s in enumerate(TM["scenes"]):
        r = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{O}/vo{i}.wav", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout; a = np.frombuffer(r, np.float32); p = int(s["start"] * SR); q = min(N, p + len(a)); vo[p:q] += a[:q - p]
    env = lp(np.abs(vo), 6000); duck = 1 - .5 * np.clip(env / (np.percentile(env[env > 1e-4], 60) + 1e-9), 0, 1); y = vo / np.abs(vo).max() * .88 + np.tanh(x * 1.1) * (.35 + .65 * duck) * .55 + mu * duck * .75
    m = np.asarray(tune_cut(os.environ.get("TUNE", "Your Call"))); L = np.zeros((N, 2)); i0 = int(h0 * SR); e = min(N, i0 + len(m)); L[i0:e] = m[:e - i0]; k = np.arange(N) / SR; L *= np.clip((q0 + .35 - k) / .4, 0, 1)[:, None]
    dk = np.ones(N)  # 本気モードの曲は、声のある間だけ下げる（声が曲より 8 dB ほど大きくなる）
    for c in TM["scenes"]:
        if c["say"]: dk = np.minimum(dk, 1 - .66 * np.clip(np.minimum(k - c["start"] + .12, c["start"] + c["dur"] + .2 - k) / .15, 0, 1))
    y = np.tanh((y[:, None] + L * .62 * dk[:, None]) * 1.05); y = y / np.abs(y).max() * .95
    w = wave.open(os.environ.get("MIX", f"{O}/mix.wav"), "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes()); w.close()


def tune_cut(n):
    """フリー音源を本気モードの長さに合わせる（最後の決めが仕上げのカットの頭に来る）"""
    sys.path.insert(0, f"{HERE}/../cook"); import free_music; return free_music.cut(n, sec_=(C0["m_finish"] - A("h_in")) / 30, len_=(A("quiz") - A("h_in")) / 30)


def video(i, n):
    a, b = END * i // n, END * (i + 1) // n; p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", "30", "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-threads", "2", "-pix_fmt", "yuv420p", "-profile:v", "high", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-vf", "scale=out_color_matrix=bt709", f"{O}/part{i}.mp4"], stdin=subprocess.PIPE)
    for f in range(a, b): p.stdin.write(frame(f).tobytes())
    p.stdin.close(); assert p.wait() == 0


if __name__ == "__main__":
    m = sys.argv[1]
    if m == "video": video(int(sys.argv[2]), int(sys.argv[3]))
    elif m == "audio": audio()
    elif m == "cover":  # 表紙。一覧（3:4）で上下が切れても文字が残る位置に置く
        im = load(sys.argv[2]).resize((W, H), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 45, 2)); im.paste((6, 6, 10), (0, 0), VN)
        for t, c, y, sz in (("冷蔵庫の食材で", WH, 335, 104), ("何ができる？", YE, 505, 168)): q = line([(t, c)], sz, stroke=round(sz * .15)); put(im, q, 540, y, min(1, 1030 / q.width))
        put(im, pill("世界の料理クイズ", 54), 540, 1590); im.save(sys.argv[3], quality=93)
    elif m == "stills":
        for f in map(int, sys.argv[2].split(",")): frame(f).save(f"{sys.argv[3]}/{f:05d}.jpg", quality=90)
    elif m == "mux":
        n = int(sys.argv[2]); open(f"{O}/list.txt", "w").write("".join(f"file part{i}.mp4\n" for i in range(n))); subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-i", f"{O}/list.txt", "-i", f"{O}/mix.wav", "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", f"{O}/cochinita.mp4"], check=True)
