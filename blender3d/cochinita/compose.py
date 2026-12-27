"""描いたコマに、寄り・揺れ・文字・音をつけて MP4 にする。usage: compose.py video i n | audio | mux n | stills f,f 出力先。FR=コマの場所"""
import json, math, os, subprocess, sys, wave, glob, bisect
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); O = f"{HERE}/out"; FR = os.environ.get("FR", f"{O}/frames"); W, H = 1080, 1920
TM = json.load(open(f"{O}/timed.json")); T = {s["id"]: s for s in TM["scenes"]}; END = TM["scenes"][-1]["f1"]; A = lambda i, n=0: T[i]["f0"] + n; at = lambda i, s: T[i]["f0"] + round(s * 30)
FONT = f"{HERE}/../../template/assets/fonts/NotoSansJP.ttf"; _f = {}; YE, WH, RD = (255, 206, 10), (255, 255, 255), (255, 74, 40)
sm = lambda u: (lambda v: v * v * (3 - 2 * v))(min(1, max(0, u)))
# カットの順番は scene.py と同じ（Blender なしで動くよう、ここにも書く）
S = [("fridge", 0, 72), ("hello", 72, A("pork")), ("pork", A("pork"), A("paste")), ("mortar", A("paste"), A("paste", 60)), ("paint", A("paste", 60), A("orange")), ("orange", A("orange"), A("rub")), ("rub", A("rub"), A("switch")), ("wonder", A("switch"), A("switch", 64)), ("black", A("switch", 64), A("switch", 70)), ("awake", A("switch", 70), A("onion")), ("chop", A("onion"), A("onion", 44)), ("pickle", A("onion", 44), A("leaf")), ("wrap", A("leaf"), A("leaf", 70)), ("tie", A("leaf", 70), A("pit")),
     ("lower", A("pit"), A("pit", 92)), ("bury", A("pit", 92), A("night")), ("night", A("night"), A("plate")), ("place", A("plate"), A("plate", 80)), ("finish", A("plate", 80), A("quiz")), ("quiz", A("quiz"), A("ans")), ("tada", A("ans"), A("ans", 48)), ("photo1", A("ans", 48), A("name", 45)), ("photo2", A("name", 45), A("end")), ("bye", A("end"), END)]
# 寄り方: (始めの倍率, 終わりの倍率, 中心x, 中心y)。中心は画面の割合
Z = dict(fridge=(1.0, 1.10, .5, .5), hello=(1.0, 1.06, .5, .45), pork=(1.04, 1.12, .5, .60), mortar=(1.0, 1.10, .5, .55), paint=(1.0, 1.08, .45, .5), orange=(1.0, 1.10, .5, .42), rub=(1.06, 1.14, .5, .58), wonder=(1.0, 1.12, .5, .40), awake=(1.0, 1.16, .5, .42), chop=(1.10, 1.0, .5, .5), pickle=(1.0, 1.10, .5, .55), wrap=(1.0, 1.08, .5, .5), tie=(1.10, 1.0, .5, .55), lower=(1.0, 1.14, .5, .62), bury=(1.08, 1.0, .5, .6), night=(1.0, 1.06, .5, .5), place=(1.0, 1.12, .5, .62), finish=(1.0, 1.10, .5, .45), quiz=(1.0, 1.08, .5, .45), tada=(1.08, 1.0, .5, .45), bye=(1.0, 1.05, .5, .5))
SHAKE = [(A("pork", 12), 16), (A("switch", 96), 14), (at("leaf", 0) + 117, 9), (A("pit", 92), 6), (A("ans", 2), 8)]
DARK = {"awake", "chop", "pickle", "wrap", "tie", "lower", "bury", "night", "place", "finish"}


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


def pop(k):
    if k < 0: return 0, 0
    return (.72 + .36 * k / 4 if k < 4 else 1.08 - .08 * min(1, (k - 4) / 4)), min(1, (k + 1) / 3)


# 見出し: (出る, 消える, 行, y, 大きさ)
HD = [(6, 72, [[("この食材で", WH)], [("何を作る？", YE)]], 330, 118), (72, A("pork"), [[("材料だけで", WH)], [("料理を当てて", YE)]], 340, 112),
      (A("pork"), at("pork", .8), [[("材料 1", WH)]], 320, 76), (at("pork", .8), A("paste"), [[("材料 1", WH)], [("豚のかたまり肉", YE)]], 340, 112),
      (A("paste"), at("paste", .81), [[("材料 2", WH)]], 1330, 76), (at("paste", .81), A("paste", 62), [[("材料 2", WH)], [("赤い種のペースト", YE)]], 1328, 104), (at("paste", 2.2), A("orange"), [[("チーズの", YE)], [("色づけにも", YE)]], 1345, 104, 370),
      (A("orange"), at("orange", .76), [[("材料 3", WH)]], 320, 76), (at("orange", .76), A("rub"), [[("材料 3", WH)], [("すっぱいオレンジ", YE)]], 340, 104),
      (A("rub"), at("rub", 2.44), [[("材料 4", WH)], [("にんにく・オレガノ・塩", YE)]], 330, 82), (at("rub", 2.44), A("switch"), [[("よく もみこむ", WH)]], 290, 108),
      (A("switch"), A("switch", 64), [[("チャーシュー？", WH)]], 290, 118), (at("switch", 3.75), A("onion"), [[("本気モード", RD)]], 300, 150),
      (A("onion"), at("onion", 1.5), [[("材料 5", WH)], [("紫玉ねぎ", YE)]], 1332, 112), (at("onion", 1.5), A("leaf"), [[("酢漬け", YE), ("にする", WH)]], 290, 112),
      (A("leaf"), at("leaf", 1.07), [[("材料 6", WH)]], 1330, 76), (at("leaf", 1.07), A("leaf", 70), [[("材料 6", WH)], [("バナナの葉", YE)]], 1332, 112), (A("leaf", 70), A("pit"), [[("水分をのがさず", WH)], [("香りをうつす", YE)]], 340, 104),
      (A("pit"), at("pit", 3.35), [[("熱い石の穴", YE), ("に", WH)]], 280, 108), (at("pit", 3.35), A("night"), [[("土に", WH), ("埋める", YE)]], 310, 124), (at("night", .7), A("plate"), [[("そのまま", WH)], [("ひと晩", YE)]], 350, 118),
      (A("quiz"), A("ans"), [[("何の料理", YE), ("でしょう？", WH)]], 340, 104), (A("ans"), at("ans", 1.6), [[("正解は", WH)]], 300, 124), (at("ans", 1.6), A("name"), [[("メキシコ料理", WH)], [("コチニータ・ピビル", YE)]], 330, 100),
      (at("name", .7), A("name", 78), [[("ピビル ＝", WH)], [("地面の窯で焼いた", YE)]], 330, 104), (at("name", 2.65), A("end"), [[("世界の料理ベスト100", WH)], [("30位", YE)]], 330, 100), (A("end"), END, [[("どこで", WH)], [("わかった？", YE)]], 300, 124)]
MEMO = [(at("pork", .8), "豚肉"), (at("paste", .81), "赤い種"), (at("orange", .76), "オレンジ"), (at("rub", 2.0), "にんにく等"), (at("onion", 1.5), "紫玉ねぎ"), (at("leaf", 1.07), "バナナの葉")]
CAP = {"hook": ["冷蔵庫の食材だけで、", "何の料理か、わかりますか？"], "pork": ["1つめは、豚の、かたまり肉。"], "paste": ["2つめは、赤い種のペースト。", "チーズの色づけにも、使われます。"], "orange": ["3つめは、すっぱいオレンジ。"], "rub": ["にんにくと、オレガノ、塩も入れて、", "よく、もみこみます。"], "switch": ["チャーシュー？", "いいえ。", "ここから、本気です。"], "onion": ["紫玉ねぎは、", "酢漬けに。"],
       "leaf": ["肉を包むのは、バナナの葉。", "水分をのがさず、香りをうつします。"], "pit": ["昔ながらの作り方では、", "熱い石の穴に入れて、土に埋めます。"], "night": ["そのまま、ひと晩。"], "plate": ["ほぐして、", "紫玉ねぎを、", "そっと。"], "quiz": ["さあ、何の料理でしょう？"], "ans": ["正解は、メキシコの、", "コチニータ・ピビル！"], "name": ["ピビルは、地面の窯で焼いた、という意味。", "世界の料理ベスト100の、30位です。"], "end": ["どこで、わかりましたか？", "コメントで、教えてください。"]}
KEY = {"hook": ["ナニノ"], "paste": ["チイズノ"], "rub": ["ヨク"], "switch": ["イイエ", "ココカラ"], "onion": ["スズケニ"], "leaf": ["スイブンオ"], "pit": ["アツイ"], "plate": ["ムラサキタマネギオ", "ソット"], "ans": ["コチニイタピビル"], "name": ["セカイノ"], "end": ["コメントデ"]}
SUB = []
for i, ls in CAP.items():
    m = dict((k, t) for k, t in reversed(T[i]["marks"])); ts = [0] + [m[k] for k in KEY.get(i, [])] + [min(T[i]["dur"] + .35, (T[i]["f1"] - T[i]["f0"]) / 30)]; assert len(ts) == len(ls) + 1, i; SUB += [(at(i, a), at(i, b), l) for a, b, l in zip(ts, ts[1:], ls)]
SRC = [(A("name", 78), END, ["ランキング：TasteAtlas（テイストアトラス）2026/27年版", "世界の伝統料理を集めたサイト。約54万件の評価から平均点順に100品"]), (A("end"), END, None)]
PH = {"photo1": "photo2", "photo2": "photo1"}  # 全体がわかる鍋の写真を先に出す
CRED = {"photo1": "実物の写真：Jennifer Woodard Maderazo（CC BY 2.0）", "photo2": "実物の写真：Ryan Snyder（CC BY 2.0）"}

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
    if n.startswith("photo"):
        im = load(f"{HERE}/{PH[n]}.jpg"); r = max(W / im.width, H / im.height) * (1.04 + .10 * u); w, h = W / r, H / r; cx = (im.width - w) * (.5 + (.18 if n == "photo1" else -.18) * (u - .5)); cy = (im.height - h) * .5
        im = im.resize((W, H), Image.LANCZOS, (cx, cy, cx + w, cy + h))
    else:
        im = cel(n, k)
        if im is None: return Image.new("RGB", (W, H), (60, 60, 66)), n, k
        a, b, cx, cy = Z[n]; s = a + (b - a) * (sm(u) if n in ("awake", "lower", "place") else u); dx = dy = 0
        if n == "awake" and k > 26: s += .07 * math.exp(-(k - 26) / 6)
        for t, amp in SHAKE:
            q = f - t
            if 0 <= q < 16: v = amp * math.exp(-q / 4.5); dx += v * math.sin(q * 2.6); dy += v * math.cos(q * 3.1); s = max(s, 1.02 + amp * .0016)
        w, h = im.width / s, im.height / s; j = im.width / W; x0 = min(max(0, (im.width - w) * cx + dx * j), im.width - w); y0 = min(max(0, (im.height - h) * cy + dy * j), im.height - h); im = im.resize((W, H), Image.LANCZOS, (x0, y0, x0 + w, y0 + h))
        im = im.filter(ImageFilter.UnsharpMask(1.6, 45, 2))
    im.paste((6, 6, 10), (0, 0), VN if n in DARK else VD)
    if f0 and k < 3 and n in ("lower", "night", "place", "quiz"): im = Image.blend(Image.new("RGB", (W, H), (4, 4, 6)), im, (k + 1) / 4)
    if n in ("tada", "photo1", "photo2") and k < 4: im = Image.blend(im, Image.new("RGB", (W, H), (255, 250, 238)), .7 * (1 - k / 4))
    return im, n, k


def frame(f):
    im, n, k = base(f)
    if n == "night":  # 眠りの Z
        for i in range(3):
            q = (f * .022 + i / 3) % 1; put(im, line([("Z", WH)], 60 + 22 * i), 760 + 130 * q + 20 * math.sin(q * 9), 560 - 260 * q, .5 + .7 * q, .85 * math.sin(math.pi * q))
    if n in DARK:  # 本気モードは上下に黒い帯（ドラマ風）
        a = sm((f - A("switch", 70)) / 10) * (1 - sm((f - A("quiz") + 6) / 6)); h = int(96 * a); d = ImageDraw.Draw(im); d.rectangle((0, 0, W, h), fill=(0, 0, 0)); d.rectangle((0, H - h, W, H), fill=(0, 0, 0))
    for t0, t1, ls, y, sz, *cx in HD:
        if t0 <= f < t1:
            s, a = pop(f - t0); lh = sz * 1.32
            for j, l in enumerate(ls):
                z = round(sz * .72) if len(ls) == 2 and j == 0 else sz; q = line(l, z); fit = min(1, 1010 / q.width); put(im, q, cx[0] if cx else 540, y + (j - (len(ls) - 1) / 2) * lh * (.6 + .4 * s), s * fit, a)
    if MEMO[0][0] <= f < A("ans") and n != "black":  # 材料メモ: 画面の上に1列でたまる
        L = [(t, pill(m, 32, (52, 46, 40))) for t, m in MEMO if f >= t]; tot = sum(p.width for _, p in L) + 8 * (len(L) - 1); r = min(1, 1040 / tot); x = 540 - tot * r / 2
        for t, p in L: s, a = pop(f - t); put(im, p, x + p.width * r / 2, 158, s * r, a); x += (p.width + 8) * r
    for t0, t1, l in SUB:
        if t0 <= f < t1: q = line([(l, WH)], 50, stroke=7, w=800, sp=0); put(im, q, 540, 1560, min(1, 1000 / q.width))
    for t0, t1, ls in SRC:
        if ls and t0 <= f < t1:
            for j, l in enumerate(ls): q = line([(l, WH)], 27, stroke=4, w=700, sp=0); put(im, q, 540, 1655 + j * 40, min(1, 1030 / q.width))
    if n in CRED: put(im, line([(CRED[PH[n]], WH)], 25, stroke=4, w=600, sp=0), 540, 1745)
    if n == "bye": put(im, line([("音声：" + TM["credit"] + "　※3DとAIで制作したイメージです", WH)], 25, stroke=4, w=600, sp=0), 540, 1745)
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
    # ふだんの曲: 軽いマリンバ / 本気の曲: 低い弦の刻みと太鼓（どちらも自作）
    sw0, sw1, q0, a0 = sec(A("switch", 32)), sec(A("switch", 96)), sec(A("quiz")), sec(A("ans", 0)); b = 60 / 126 / 2; ch = [[262, 330, 392, 523], [220, 262, 330, 440], [175, 220, 262, 349], [196, 247, 294, 392]]; pat = [0, 2, 1, 3, 2, 1, 3, 2]
    for st, en in ((0, sw0), (q0, sec(END))):
        i = 0
        while st + i * b < en - .05:
            t = st + i * b; c = ch[(i // 8) % 4]; add(mar(c[pat[i % 8]] * 2), t, .10, mu)
            if i % 4 == 0: k = K(.35); add(np.sin(np.pi * c[0] * k) * np.exp(-k / .15), t, .17, mu)
            if i % 2: add(nz(.04) * np.exp(-K(.04) / .01), t, .018, mu)
            i += 1
    n0, n1 = sec(A("night")), sec(A("plate")); B = 60 / 104; prog = [73.4, 73.4, 58.3, 65.4]; mel = [293.7, 349.2, 440, 349.2, 293.7, 349.2, 466.2, 440]; t = sw1; i = 0
    while t < q0 - .1:
        r = prog[(i // 16) % 4]; quiet = t >= n0; soft = .25 if quiet else 1
        if not (n0 <= t < n1):
            k = K(B / 4 * 1.6); saw = sum(np.sin(2 * np.pi * r * h * k * (1 + .002 * h)) / h for h in range(1, 9)); add(saw * np.minimum(1, k / .006) * np.exp(-k / .09), t, .085 * soft * (1.35 if i % 4 == 0 else 1), mu)
            if i % 8 == 0 and not quiet: k = K(.5); add(np.sin(2 * np.pi * (70 * k - 45 * k * k)) * np.exp(-k / .12), t, .5, mu); add(lp(nz(.12), 14) * np.exp(-K(.12) / .03), t, .5, mu)
            if i % 8 == 6 and not quiet: add(lp(nz(.10), 5) * np.exp(-K(.10) / .025), t, .22, mu)
            if i % 4 == 0: f = mel[(i // 4) % 8]; k = K(B * 1.5); add((np.sin(2 * np.pi * f * k + .6 * np.sin(2 * np.pi * 5.5 * k) * np.minimum(1, k / .3)) + .35 * np.sin(4 * np.pi * f * k)) * np.minimum(1, k / .08) * np.exp(-k / .6), t, .055 * (1 if not quiet else 1.2), mu)
        t += B / 4; i += 1
    for j, f in enumerate((587, 440, 349, 294)): k = K(1.2); add(np.sin(2 * np.pi * f * k) * np.exp(-k / .4), n0 + .3 + j * .55, .07, mu)
    P = lambda i, f=0: sec(A(i, f))
    whoosh(.25, .8, .5, 40); add(lp(nz(.05), 6) * np.exp(-K(.05) / .01), .14, .8); clank(P("hook", 26), .10); boing(P("hook", 74), .22); clank(P("hook", 86), .14)
    thud(P("pork", 12), 1.0); clank(P("pork", 26), .18); boing(P("pork", 14), .18, 140); thud(P("pork", 21), .3)
    for f in range(4, 58, 8): add(lp(nz(.20), 5) * np.sin(np.pi * K(.20) / .20), P("paste", f), .30)
    for f in range(62, 138, 11): add(lp(nz(.22), 9) * np.sin(np.pi * K(.22) / .22), P("paste", f), .32)
    thud(P("paste", 94), .35); popn(P("paste", 96), 900, .2)
    for f in (6, 20, 34): hiss(P("orange", f), .22, .10); [plop(P("orange", f + 6 + j * 3), .10, 420) for j in range(3)]
    k = K(.25); add(np.sin(2 * np.pi * (500 * k + 2400 * k * k)) * np.exp(-k / .1), P("orange", 40), .2); plop(P("orange", 46), .4, 200); boing(P("orange", 48), .3, 240); clank(P("orange", 54), .14)
    for i in range(12): plop(P("rub", 6 + i), .08, 200 + 15 * i)
    for i in range(16): add(nz(.05) * np.exp(-K(.05) / .014), P("rub", 24 + i * 2.3), .045)
    for f in range(74, 122, 12): add(lp(nz(.2), 22) * np.sin(np.pi * K(.2) / .2), P("rub", f), .7)
    k = K(.35); add(np.sin(2 * np.pi * (420 * k + 300 * k * k)) * np.exp(-k / .2), P("switch", 3), .12); popn(P("switch", 32), 300, .2)
    add(lp(nz(.06), 5) * np.exp(-K(.06) / .012), P("switch", 64), 1.2); k = K(.85); add((np.sin(2 * np.pi * (60 * k + 90 * k * k)) + lp(nz(.85), 8)) * (k / .85) ** 2, P("switch", 96) - .85, .22); boom(P("switch", 96), 1.0); clank(P("switch", 96), .2)
    for f in (108, 112): whoosh(P("switch", f), .6); add(lp(nz(.04), 3) * np.exp(-K(.04) / .008), P("switch", f + 5), .5)
    hiss(P("switch", 112), 1.2, .16); hiss(P("switch", 134), .8, .10)
    for f in range(2, 44, 5): add(nz(.03) * np.exp(-K(.03) / .004), P("onion", f + 3), .22); k = K(.10); add(np.sin(2 * np.pi * 190 * k) * np.exp(-k / .02), P("onion", f + 3), .4)
    whoosh(P("onion", 44), .6); k = K(1.5); add(lp(nz(1.5), 14) * np.minimum(1, k / .1) * (1 + .4 * np.sin(2 * np.pi * 11 * k)), P("onion", 52), .26); [plop(P("onion", 58 + 5 * j), .12, 300 + 20 * j) for j in range(8)]
    for f in (16, 34, 52): add(nz(.35) * np.abs(np.sin(2 * np.pi * 7 * K(.35))) * np.sin(np.pi * K(.35) / .35), P("leaf", f), .10)
    for f in (78, 88, 98): whoosh(P("leaf", f), .3, .2, 12)
    k = K(.22); add(np.sin(2 * np.pi * (240 * k + 700 * k * k)) * (k / .22), P("leaf", 111), .14); thud(P("leaf", 117), .6); hiss(P("leaf", 117), .8, .14)
    d = (T["pit"]["f1"] - T["pit"]["f0"]) / 30; k = K(d); fade = np.minimum(1, np.minimum(k / .3, (d - k) / 2.0)).clip(0); add(lp(nz(d), 70) * fade, P("pit"), 1.3); [add(nz(.02) * np.exp(-K(.02) / .004), P("pit") + q, .16) for q in rng.uniform(0, d * .8, 45)]; thud(P("pit", 82), .6)
    for f in range(100, 160, 6): add(lp(nz(.24), 34) * np.exp(-K(.24) / .06), P("pit", f), 1.5)
    k = K(3.0); add(np.sin(2 * np.pi * 4200 * k) * (np.sin(2 * np.pi * 2.2 * k) > .2) * (np.sin(2 * np.pi * 28 * k) > 0) * np.minimum(1, np.minimum(k / .2, (3.0 - k) / .3)), P("night"), .022)
    for f in (8, 38, 68): q = K(.7); add(lp(nz(.7), 30) * np.sin(np.pi * q / .7) ** 2 * (1 + .6 * np.sin(2 * np.pi * 24 * q)), P("night", f), .7)
    add(mar(1174, 1.2), P("plate", 56), .22); add(mar(1568, 1.2), P("plate", 104), .18); hiss(P("plate", 2), 2.0, .02); [add(nz(.03) * np.exp(-K(.03) / .006), P("plate", 112 + i * 1.6), .02) for i in range(16)]
    boing(P("quiz", 14), .10, 260); boing(P("quiz", 44), .10, 220); k = K(1.8)
    for f in (523, 659, 784, 1047): add(np.sin(2 * np.pi * f * k) * np.exp(-k / .5) * np.minimum(1, k / .004), a0, .13)
    add(nz(1.4) * np.exp(-K(1.4) / .35), a0, .035); clank(a0 + .1, .16); popn(P("name", 80), 640, .16); add(mar(1318, .8), P("name", 122), .2)
    for t0, *_ in HD: popn(sec(t0), 640, .07)
    for n, f0, f1 in S[1:]:
        if n not in ("black", "awake", "photo2"): whoosh(sec(f0), .22)
    vo = np.zeros(N)
    for i, s in enumerate(TM["scenes"]):
        r = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{O}/vo{i}.wav", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout; a = np.frombuffer(r, np.float32); p = int(s["start"] * SR); q = min(N, p + len(a)); vo[p:q] += a[:q - p]
    env = lp(np.abs(vo), 6000); duck = 1 - .5 * np.clip(env / (np.percentile(env[env > 1e-4], 60) + 1e-9), 0, 1); y = vo / np.abs(vo).max() * .88 + np.tanh(x * 1.1) * (.35 + .65 * duck) * .55 + mu * duck * .75; y = np.tanh(y * 1.05); y = y / np.abs(y).max() * .95
    w = wave.open(f"{O}/mix.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes()); w.close()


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
