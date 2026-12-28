"""描いたコマに、寄り・揺れ・文字・音をつけて MP4 にする。usage: compose.py video i n | audio | mux n | stills f,f 出力先。FR=コマの場所"""
import json, math, os, subprocess, sys, wave, glob, bisect
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); O = f"{HERE}/out"; FR = os.environ.get("FR", f"{O}/frames"); W, H = 1080, 1920
TM = json.load(open(f"{O}/timed.json")); T = {s["id"]: s for s in TM["scenes"]}; END = TM["scenes"][-1]["f1"]; A = lambda i, n=0: T[i]["f0"] + n; at = lambda i, s: T[i]["f0"] + round(s * 30)
FONT = f"{HERE}/../../template/assets/fonts/NotoSansJP.ttf"; _f = {}; YE, WH, RD = (255, 206, 10), (255, 255, 255), (255, 74, 40)
sm = lambda u: (lambda v: v * v * (3 - 2 * v))(min(1, max(0, u)))
# カットの順番: (コマの名前, 始まり, 長さ)。長さは scene.py / scene2.py のカットに合わせる
HK = [("m_eyes", 30), ("k_grab", 45), ("k_toss", 45), ("k_shape", 90), ("k_fall", 45), ("k_pile", 45), ("k_garden", 60), ("k_in", 45), ("k_bake", 75), ("k_crack", 45), ("k_yolk", 45), ("k_butter", 90), ("k_fin", 60)]  # 本気モード。15コマ=1拍
S = [("hook2", 0, 72), ("hello", 72, A("flour")), ("g_flour", A("flour"), A("flour", 36)), ("flour", A("flour", 36), A("dough")), ("g_milk", A("dough"), A("dough", 30)), ("milk", A("dough", 30), A("dough", 60)), ("knead", A("dough", 60), A("cheese")), ("g_cheese", A("cheese"), A("cheese", 36)), ("cheese", A("cheese", 36), A("cheese", 63)), ("brine", A("cheese", 63), A("cheese", 124)), ("p_sulg", A("cheese", 124), A("proof")), ("proof", A("proof"), A("switch")), ("pizza", A("switch"), A("switch", 64)), ("black", A("switch", 64), A("h_in"))]
for n_, d_ in HK: S.append((n_, S[-1][2], S[-1][2] + d_))
assert S[-1][2] == A("quiz"), S[-1]
S += [("quizk", A("quiz"), A("ans")), ("tada", A("ans"), A("ans", 48)), ("ph_all", A("ans", 48), A("name")), ("ph_cheese", A("name"), at("name", 2.38)), ("ph_boat", at("name", 2.38), at("name", 4.28)), ("ph_sun", at("name", 4.28), at("name", 7.57)), ("ph_rank", at("name", 7.57), A("eat")), ("dip", A("eat"), A("end")), ("bye", A("end"), END)]
C0 = {n: a for n, a, _ in S}; HON = {n for n, _ in HK}
# 寄り方: (始めの倍率, 終わりの倍率, 中心x, 中心y)。本気モードは3Dのカメラが動くので、ここでは寄らない
Z = dict(hook2=(1.0, 1.10, .5, .5), hello=(1.0, 1.06, .5, .45), g_flour=(1.0, 1.05, .55, .6), g_milk=(1.0, 1.05, .4, .6), g_cheese=(1.0, 1.05, .5, .6), flour=(1.0, 1.08, .5, .55), milk=(1.0, 1.05, .5, .5), knead=(1.04, 1.12, .5, .60), cheese=(1.04, 1.12, .5, .60), brine=(1.0, 1.07, .5, .5), proof=(1.0, 1.08, .5, .55), pizza=(1.0, 1.12, .5, .45), quizk=(1.0, 1.12, .5, .5), tada=(1.08, 1.0, .5, .45), dip=(1.0, 1.08, .5, .5), bye=(1.0, 1.05, .5, .5))
SHAKE = [(C0["cheese"] + 8, 14), (C0["m_eyes"] + 8, 14), (C0["k_toss"] + 15, 14), (C0["k_yolk"] + 9, 7), (C0["k_butter"] + 10, 7), (C0["k_fin"], 6), (A("ans", 2), 8)]
WHIP = {"k_toss": 1, "k_fall": -1, "k_garden": 1, "k_crack": 1}  # 横に振って切り替えるカット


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


def pop(k):
    if k < 0: return 0, 0
    return (.72 + .36 * k / 4 if k < 4 else 1.08 - .08 * min(1, (k - 4) / 4)), min(1, (k + 1) / 3)


# 見出し: (出る, 消える, 行, y, 大きさ[, 中心x])
def ing(no, name, t0, t1, t2, sz=112, y=340): return [(t0, t1, [[(f"材料 {no}", WH)]], 320, 76), (t1, t2, [[(f"材料 {no}", WH)], [(name, YE)]], y, sz)]
HD = [(6, 72, [[("この材料で", WH)], [("何の料理？", YE)]], 330, 118), (72, A("flour"), [[("世界の料理を", WH)], [("当ててみて", YE)]], 300, 112), *ing(1, "小麦粉", A("flour"), at("flour", 1.3), A("dough"), 150),
      (A("dough"), C0["knead"], [[("小麦粉に", WH)], [("牛乳とイースト", YE)]], 330, 108), (C0["knead"], A("cheese"), [[("よく こねる", WH)]], 330, 118), *ing(2, "チーズ", A("cheese"), at("cheese", 1.1), at("cheese", 2.1), 150), (at("cheese", 2.1), C0["p_sulg"], [[("本場では", WH)], [("塩水につけたチーズ", YE)]], 330, 100), (C0["p_sulg"], A("proof"), [[("チーズの名前は", WH)], [("スルグニ", YE)]], 330, 140),
      (A("proof"), at("proof", 2.01), [[("生地を", WH)], [("1時間ほど寝かせる", YE)]], 330, 104), (at("proof", 2.01), A("switch"), [[("ふくらんで", WH)], [("2倍近くに", YE)]], 330, 128), (A("switch"), A("switch", 64), [[("ピザ？", WH)]], 330, 140),
      (A("quiz"), at("quiz", 1.48), [[("ヒント", WH)], [("ジョージア", YE)]], 330, 128), (at("quiz", 1.48), A("ans"), [[("ジョージアの", WH)], [("何の料理？", YE)]], 330, 124), (A("ans"), at("ans", .82), [[("正解は", WH)]], 300, 124), (at("ans", .82), at("name", 1.02), [[("ジョージア料理", WH)], [("ハチャプリ", YE)]], 330, 140),
      (at("name", 1.02), C0["ph_boat"], [[("名前の意味は", WH)], [("チーズ ＋ パン", YE)]], 330, 118), (C0["ph_boat"], C0["ph_sun"], [[("舟の形は", WH)], [("黒海の舟", YE)]], 330, 128), (C0["ph_sun"], C0["ph_rank"], [[("卵は", WH)], [("海にしずむ太陽", YE)]], 330, 118), (C0["ph_rank"], A("eat"), [[("世界の料理ベスト100", WH)], [("65位", YE)]], 330, 100),
      (A("eat"), at("eat", .78), [[("よく まぜて", WH)]], 300, 124), (at("eat", .78), A("end"), [[("パンのはしを", WH)], [("つけて食べる", YE)]], 300, 118), (A("end"), at("end", 1.09), [[("知ってた？", YE)]], 330, 128), (at("end", 1.09), END, [[("食べて", WH)], [("みたい？", YE)]], 300, 128)]
MEMO = [(at("flour", 1.3), "小麦粉"), (at("dough", .03), "牛乳"), (at("dough", .51), "イースト"), (at("cheese", 1.1), "チーズ"), (A("quiz"), "卵"), (A("quiz"), "バター")]
# 本気モードの文字: 明朝体で「何をしているか」を書く（出るカット, 文字, 消えるカット）
TAG = [("k_toss", "生地をのばす", "k_shape"), ("k_shape", "舟の形にする", "k_fall"), ("k_fall", "チーズをつめる", "k_garden"), ("k_garden", "庭の窯へ", "k_in"), ("k_in", "高い温度で焼く", "k_crack"), ("k_crack", "卵を落とす", "k_butter"), ("k_butter", "バターをのせる", "k_fin")]
CAP = {"hook": ["この材料で作る、", "世界の料理。", "何か、わかりますか？"], "flour": ["1つめは、", "小麦粉。"], "dough": ["牛乳とイーストを入れて、", "よく、こねます。"], "cheese": ["2つめは、", "チーズ。", "本場では、", "塩水につけて作る、", "スルグニを使います。"], "proof": ["生地は、", "1時間ほど寝かせると、", "2倍近くに、ふくらみます。"], "switch": ["ピザ？", "いいえ。"],
       "h_shape": ["生地をのばして、", "はしをつまんで、", "舟の形に。"], "h_cheese": ["チーズを、これでもかと、つめます。"], "h_oven": ["庭の窯で、こんがり焼きます。", "高い温度で、一気に。"], "h_egg": ["仕上げに、卵と、", "バター。"],
       "quiz": ["ヒントは、ジョージア。", "何の料理でしょう？"], "ans": ["正解は、", "ハチャプリ！"], "name": ["名前の意味は、チーズと、パン。", "舟の形は、黒海の舟。", "卵は、海にしずむ太陽、", "という言い伝えもあります。", "世界の料理ベスト100の、65位です。"], "eat": ["よくまぜて、", "パンのはしを、つけて食べます。"], "end": ["知っていましたか？", "食べてみたいか、", "コメントで、教えてください。"]}
KEY = {"hook": ["セカイノ", "ナニカ"], "flour": ["コムギコ"], "dough": ["ヨク"], "cheese": ["チイズ", "ホンバデワ", "シオミズニ", "スルグニオ"], "proof": ["イチジカンホド", "ニ"], "switch": ["イイエ"], "h_shape": ["ハシオ", "フネノ"], "h_oven": ["タカイ"], "h_egg": ["バタア"], "quiz": ["ナニノ"], "ans": ["ハチャプリ"], "name": ["フネノ", "タマゴワ", "ト", "セカイノ"], "eat": ["パンノ"], "end": ["タベテ", "コメントデ"]}
SUB = []
for i, ls in CAP.items():
    ts = [0] + [next(t for m, t in T[i]["marks"] if m.startswith(k)) for k in KEY.get(i, [])] + [min(T[i]["dur"] + .35, (T[i]["f1"] - T[i]["f0"]) / 30)]; assert len(ts) == len(ls) + 1, i; SUB += [(at(i, a), at(i, b), l) for a, b, l in zip(ts, ts[1:], ls)]
CNT = [A("quiz", 76 + 29 * i) for i in range(3)]
SRC = [(C0["ph_boat"], C0["ph_rank"], ["ジョージア西部、アジャラ地方の言い伝え"]), (C0["ph_rank"], A("eat"), ["ランキング：TasteAtlas（テイストアトラス）2026/27年版", "世界の伝統料理を集めたサイト。約54万件の評価から平均点順に100品"])]
# 写真: 名前 → (ファイル, 撮った人とライセンス, 横の中心, 横の動き, 寄り)。寄りが 0 のものは、写真の全体を見せて上下をぼかす
PC = {"photo1": "Wil540 art（CC BY 4.0）", "photo2": "Eugene Krasnaok（CC BY 4.0）", "photo3": "Bestalex（CC0）"}
PH = dict(p_sulg=("sulguni", "Wikimedia Commons（CC BY 3.0、くわしくはキャプション）", .5, .3, 1.0), ph_all=("photo1", PC["photo1"], .52, .0, 1.0), ph_cheese=("photo2", PC["photo2"], .52, .12, 1.15), ph_boat=("photo1", PC["photo1"], .52, .0, 1.06), ph_sun=("photo3", PC["photo3"], .36, .10, 1.0), ph_rank=("photo2", PC["photo2"], .5, .0, 0))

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
    return load(f"{FR}/{n}_{L[max(0, bisect.bisect_right(L, k) - 1)]:03d}.jpg") if L else None


y_, x_ = np.mgrid[0:H, 0:W]; e_ = np.clip(((x_ / W - .5) ** 2 * 1.1 + (y_ / H - .5) ** 2) - .16, 0, 1); g_ = np.clip(1 - np.abs(y_ - 290) / 330, 0, 1)
VD = Image.fromarray(np.clip(g_ * 58 + e_ * 150, 0, 255).astype(np.uint8)); VN = Image.fromarray(np.clip(g_ * 30 + e_ * 330, 0, 255).astype(np.uint8))


def base(f):
    n, f0, f1 = next(s for s in S if s[1] <= f < s[2]); k = f - f0; u = k / max(1, f1 - f0 - 1)
    if n == "black": return Image.new("RGB", (W, H), (4, 4, 6)), n, k
    if n in PH:
        fn, _, px, mv, zm = PH[n]; src = load(f"{HERE}/{fn}.jpg")
        if zm:
            r = max(W / src.width, H / src.height) * zm * (1.02 + .09 * u); w, h = W / r, H / r; cx = min(max(0, src.width * (px + mv * (u - .5)) - w / 2), src.width - w); cy = (src.height - h) * .5; im = src.resize((W, H), Image.LANCZOS, (cx, cy, cx + w, cy + h))
        else:
            q = src.width - src.height * W / H; im = src.resize((W // 8, H // 8), Image.BILINEAR, (q / 2, 0, src.width - q / 2, src.height)).filter(ImageFilter.GaussianBlur(5)).resize((W, H), Image.BICUBIC).point(lambda v: int(v * .55)); s = .06 * u; w, h = src.width * (1 - s), src.height * (1 - s); x0, y0 = (src.width - w) / 2, (src.height - h) / 2; b = src.resize((W, round(W * h / w)), Image.LANCZOS, (x0, y0, x0 + w, y0 + h)); im.paste(b, (0, (H - b.height) // 2 - 20))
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
    if k < 3 and n == "quizk": im = Image.blend(Image.new("RGB", (W, H), (4, 4, 6)), im, (k + 1) / 4)
    if (n == "tada" or n in PH) and k < 4: im = Image.blend(im, Image.new("RGB", (W, H), (255, 250, 238)), .7 * (1 - k / 4))
    return im, n, k


def frame(f):
    im, n, k = base(f)
    for a, t, b in TAG:
        if C0[a] <= f < C0[b]: q = serif(t, 118); put(im, q, 540, 1345, min(1, 1010 / q.width), min(1, (f - C0[a] + 1) / 4, (C0[b] - f) / 3))
    if n == "quizk":  # 考える時間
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
    if n in PH: put(im, line([(("写真：" if n == "p_sulg" else "実物の写真：") + PH[n][1], WH)], 25, stroke=4, w=600, sp=0), 540, 1745)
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
    for n in ("g_flour", "g_milk", "g_cheese"): door(Q(n), .8); plop(Q(n, 13), .32, 230); whoosh(Q(n, 26), .4)
    def fizz(t, d, g, m=3): k = K(d); add(lp(nz(d), m) * np.minimum(1, np.minimum(k / .08, (d - k) / .15)), t, g)
    fizz(Q("flour", 10), 1.6, .30, 7); thud(Q("flour", 14), .3); k = K(1.0); add(lp(nz(1.0), 14) * np.minimum(1, np.minimum(k / .1, (1.0 - k) / .2)) * (1 + .4 * np.sin(2 * np.pi * 11 * k)), Q("milk"), .34); [plop(Q("milk", 3 + 5 * j), .12, 300 + 25 * j) for j in range(5)]
    for f in range(3, 50, 6): add(lp(nz(.18), 30) * np.exp(-K(.18) / .05), Q("knead", f), 1.1); plop(Q("knead", f), .07, 150)
    thud(Q("cheese", 8), .9); boing(Q("cheese", 9), .18, 150); fizz(Q("brine", 2), .9, .10, 2)
    for f in (22, 40): plop(Q("brine", f - 2), .5, 170); fizz(Q("brine", f), .5, .5, 10); [plop(Q("brine", f + 4 + 3 * j), .10, 420) for j in range(3)]
    add(mar(1174, 1.0), Q("p_sulg"), .16)
    for f in range(16, 60, 5): add(nz(.02) * np.exp(-K(.02) / .003), Q("proof", f), .16)
    add(mar(1318, .8), Q("proof", 60), .2); add(mar(1568, 1.0), Q("proof", 64), .18); k = K(1.0); add(np.sin(2 * np.pi * (170 * k + 90 * k * k)) * np.sin(np.pi * k) ** 2, Q("proof", 62), .14)
    k = K(.35); add(np.sin(2 * np.pi * (420 * k + 300 * k * k)) * np.exp(-k / .2), P("switch", 3), .12); popn(P("switch", 32), 300, .2); add(lp(nz(.06), 5) * np.exp(-K(.06) / .012), P("switch", 64), 1.2)
    # 本気モード: 料理の音を曲の下に小さく重ねる
    boom(Q("m_eyes", 8), .55); hiss(Q("m_eyes", 12), .6, .10); door(Q("k_grab"), .7); plop(Q("k_grab", 15), .2, 200); whoosh(Q("k_grab", 28), .4)
    for f in (3, 9): swish(Q("k_toss", f), .4, .2, 14)
    thud(Q("k_toss", 15), .9); fizz(Q("k_toss", 15), .8, .35, 6)
    for f in range(4, 62, 11): swish(Q("k_shape", f), .35, .22, 18)
    thud(Q("k_shape", 72), .4); fizz(Q("k_fall"), 2.6, .22, 5); [add(lp(nz(.05), 8) * np.exp(-K(.05) / .012), Q("k_fall") + q, .35) for q in rng.uniform(0, 2.8, 46)]
    k = K(6.0); add(lp(nz(6.0), 70) * np.minimum(1, np.minimum(k / .3, (6.0 - k) / .6)), Q("k_garden"), .9); [add(nz(.02) * np.exp(-K(.02) / .004), Q("k_garden") + q, .16) for q in rng.uniform(0, 5.6, 80)]; whoosh(Q("k_in", 6), .5, .5, 30); thud(Q("k_in", 28), .35); fizz(Q("k_bake", 20), 1.8, .16, 2)
    thud(Q("k_crack", 5), .35); add(nz(.05) * np.exp(-K(.05) / .008), Q("k_crack", 9), .5); clank(Q("k_crack", 9), .05); plop(Q("k_yolk", 9), .45, 160); fizz(Q("k_yolk", 10), 1.0, .14, 2); plop(Q("k_butter", 10), .35, 190); fizz(Q("k_butter", 12), 2.2, .16, 2); boom(Q("k_fin"), .5)
    [add(mar(988, .6), sec(t), .22) for t in CNT]; k = K(1.8)
    for f in (523, 659, 784, 1047): add(np.sin(2 * np.pi * f * k) * np.exp(-k / .5) * np.minimum(1, k / .004), a0, .13)
    add(nz(1.4) * np.exp(-K(1.4) / .35), a0, .035); clank(a0 + .1, .16); popn(Q("ph_boat"), 640, .16); add(mar(1318, .8), at("name", 9.05) / 30, .2); swish(Q("dip", 10), .4, .5, 16); popn(Q("dip", 30), 500, .14); swish(Q("dip", 64), .35, .5, 16)
    for t0, *_ in HD: popn(sec(t0), 640, .07)
    for n, f0, f1 in S[1:]:
        if n in WHIP: whoosh(sec(f0), .6, .3, 16)
        elif n not in HON and n not in ("black", "cheese", "milk"): whoosh(sec(f0), .22)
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
    sys.path.insert(0, f"{HERE}/../cook"); import free_music; return free_music.cut(n, sec_=(C0["k_fin"] - A("h_in")) / 30, len_=(A("quiz") - A("h_in")) / 30)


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
        n = int(sys.argv[2]); open(f"{O}/list.txt", "w").write("".join(f"file part{i}.mp4\n" for i in range(n))); subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-i", f"{O}/list.txt", "-i", f"{O}/mix.wav", "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", f"{O}/khachapuri.mp4"], check=True)
