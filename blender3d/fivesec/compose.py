"""描いたコマに文字を重ね、音をつけて MP4 にする。usage: compose.py video | sheet | audio | mux"""
import json, math, os, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); O = f"{HERE}/out"; FR = f"{O}/frames"
sys.path.insert(0, HERE); sys.dont_write_bytecode = True
from scene import SHOTS, STILL, A, T, END, LAND, MX, MY
W, H = 1080, 1920
FONT = f"{HERE}/../../template/assets/fonts/NotoSansJP.ttf"; _f = {}
YE, WH, RD, GR = (255, 206, 10), (255, 255, 255), (255, 66, 48), (70, 220, 90)
sm = lambda u: (lambda v: v * v * (3 - 2 * v))(min(1, max(0, u)))


def font(sz, w=900):
    if (sz, w) not in _f: f = ImageFont.truetype(FONT, sz); f.set_variation_by_axes([w]); _f[sz, w] = f
    return _f[sz, w]


_c = {}
def line(parts, sz, stroke=None, w=900, sp=2):
    """[(文字, 色)] を1行の画像に。太い黒フチと、やわらかい影つき"""
    k = (tuple(parts), sz, w, stroke)
    if k in _c: return _c[k]
    st = stroke if stroke is not None else max(3, round(sz * .13)); f = font(sz, w); xs = []; x = 0
    for t, c in parts:
        for ch in t: xs.append((x, ch, c)); x += f.getlength(ch) + sp
    P = st + 26; im = Image.new("RGBA", (int(x) + 2 * P, int(sz * 1.35) + 2 * P)); sh = Image.new("L", im.size); ds = ImageDraw.Draw(sh); d = ImageDraw.Draw(im)
    for x, ch, c in xs: ds.text((P + x, P + 5), ch, 150, f, stroke_width=st, stroke_fill=150)
    im.putalpha(sh.filter(ImageFilter.GaussianBlur(9))); d = ImageDraw.Draw(im)
    for x, ch, c in xs: d.text((P + x, P), ch, (10, 10, 10, 255), f, stroke_width=st, stroke_fill=(10, 10, 10, 255))
    for x, ch, c in xs: d.text((P + x, P), ch, (*c, 255), f)
    _c[k] = im; return im


def pill(parts, sz, bg=(214, 40, 34)):
    k = ("pill", tuple(parts), sz, bg)
    if k in _c: return _c[k]
    f = font(sz); w = sum(f.getlength(t) for t, _ in parts); px, py = int(sz * .62), int(sz * .30); S = (int(w) + 2 * px + 12, int(sz * 1.12) + 2 * py + 12)
    im = Image.new("RGBA", S); d = ImageDraw.Draw(im); d.rounded_rectangle((3, 3, S[0] - 4, S[1] - 4), S[1] // 2, (*bg, 255), (255, 255, 255, 255), 5); x = px + 6
    for t, c in parts: d.text((x, S[1] / 2), t, (*c, 255), f, anchor="lm"); x += f.getlength(t)
    _c[k] = im; return im


def put(fr, im, cx, cy, s=1.0, a=1.0):
    if a <= 0: return
    if abs(s - 1) > .004: im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.BICUBIC)
    if a < 1: im = im.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * a)))
    fr.paste(im, (round(cx - im.width / 2), round(cy - im.height / 2)), im)


def pop(k):  # 出るときに小さくはねる（k = 出てからのコマ数）
    if k < 0: return 0, 0
    return (.72 + .36 * k / 4 if k < 4 else 1.08 - .08 * min(1, (k - 4) / 4)), min(1, (k + 1) / 3)


# ---------- 画面の文字: (出るコマ, 消えるコマ, [行], 位置y, 大きさ) ----------
at = lambda sid, sec: T[sid]["f0"] + round(sec * 30)
TX = [
    (at("rule", 0), A("rule", .5), [[("いわゆる", WH)], [("5秒ルール", YE)]], 520, 104),
    (A("rule", .5), A("study"), [[("見た目は", WH)], [("きれいなまま", YE)]], 520, 104),
    (A("study"), A("study", .55), [[("本気で調べた", YE)], [("研究がある", WH)]], 520, 104),
    (at("study", 2.65), A("floors"), [[("2016年", YE)], [("アメリカの大学で実験", WH)]], 520, 92),
    (A("floors"), at("floors", 1.15), [[("床は ", WH), ("4種類", YE)]], 520, 112),
    (A("germs"), A("foods"), [[("無害な菌", GR), ("を", WH)], [("床につける", WH)]], 520, 104),
    (A("count"), at("count", 1.9), [[("1秒未満", YE), ("から", WH)], [("5分", YE), ("まで置く", WH)]], 520, 100),
    (at("count", 1.95), A("predict"), [[("測った回数", WH)]], 480, 92),
    (A("predict"), at("predict", 2.10), [[("予想", YE)], [("5秒以内に拾えば…", WH)]], 520, 96),
    (at("predict", 2.10), A("result"), [[("菌は ほとんど", WH)], [("移らないはず", YE)]], 520, 104),
    (A("result"), at("result", 1.25), [[("ところが", WH)], [("実際は…", WH)]], 420, 104),
    (at("result", 1.25), A("max"), [[("1秒未満", RD), ("でも", WH)], [("もう移っていた", YE)]], 420, 112),
    (A("max"), A("max", .40), [[("いちばん移ったのは", WH)]], 420, 88),
    (A("max", .40), A("wet"), [[("床の菌の 最大", WH)]], 420, 92),
    (at("wet", .75), A("wet", .45), [[("カギは ", WH), ("水分", YE)]], 480, 118),
    (A("wet", .45), A("gummy"), [[("ぬれた食べ物", YE), ("ほど", WH)], [("移りやすい", WH)]], 420, 100),
    (A("gummy"), A("carpet"), [[("いちばん移りにくい", WH)]], 420, 88),
    (at("carpet", .65), A("carpet", .45), [[("カーペット", YE), ("は", WH)]], 440, 108),
    (A("carpet", .45), A("half"), [[("タイルより", WH)], [("移りにくい", YE)]], 460, 108),
    (A("half"), A("half", .56), [[("長く置くほど", YE)], [("増える傾向", WH)]], 480, 108),
    (A("half", .56), at("half", 4.07), [[("だから", WH)], [("5秒ルールは…", WH)]], 480, 104),
    (at("half", 4.07), A("zero"), [[("5秒ルールは", WH)], [("半分ホント", YE)]], 480, 112),
    (A("zero"), A("zero", .5), [[("でも すぐ拾っても", WH)]], 460, 100),
    (at("zero", 1.52), A("loop"), [[("ゼロ", RD), ("とは", WH)], [("限らない", WH)]], 460, 116),
    (A("loop"), END - 12, [[("それでも", WH)], [("食べる？", YE)]], 470, 124),
]
SRC = "出典：Miranda & Schaffner（2016）Appl Environ Microbiol"
NOTE = [("study", [SRC]), ("floors", [SRC]), ("germs", ["※緑の菌と液はイメージです", SRC]), ("foods", [SRC]), ("count", [SRC]), ("result", ["※菌の大きさや数はイメージです", SRC]),
        ("max", ["※菌を約1000万個つけた床での最大値（条件により約0.2〜97%）", SRC]), ("wet", [SRC]), ("gummy", ["※グミも条件により約0.1〜62%が移りました", SRC]), ("carpet", ["※カーペットなら安全、という意味ではありません", SRC]),
        ("half", ["※食べ物や床の種類の影響も大きく、差が出ない組み合わせもあります", SRC]), ("zero", ["※菌が移ること＝病気になること、ではありません", SRC]), ("loop", ["音声：" + json.load(open(f"{O}/timed.json"))["credit"]])]
PL = [  # ラベル（丸いふだ）: 出る, 消える, 文字, x, y, 大きさ
    (at("fall", 3.2), A("rule"), [("食べる？", YE)], 540, 530, 84), (A("rule") + 16, A("rule", .5), [("ここ", WH)], None, None, 50),
    (at("floors", 1.15), A("floors", .45), [("タイル", WH)], 540, 520, 96), (A("floors", .45), A("floors", .68), [("ステンレス", WH)], 540, 520, 96),
    (A("floors", .68), A("floors", .80), [("木", WH)], 540, 520, 96), (A("floors", .80), A("germs"), [("カーペット", WH)], 540, 520, 96),
    (A("foods"), A("foods", .20), [("スイカ", WH)], 540, 520, 96), (A("foods", .20), A("foods", .37), [("パン", WH)], 540, 520, 96), (A("foods", .37), A("foods", .67), [("バターを塗ったパン", WH)], 540, 520, 80), (A("foods", .67), A("count"), [("グミ", WH)], 540, 520, 96),
    (at("max", 1.25), A("max", .40), [("1位 ", YE), ("スイカ", WH)], 540, 570, 100), (at("gummy", 1.55), A("carpet"), [("最下位 ", YE), ("グミ", WH)], 540, 570, 92)]


def zoom(im, u, i):
    """1枚絵にゆっくり寄る（向きはカットごとに変える）"""
    s0, s1 = (1.0, 1.085) if i % 3 != 1 else (1.085, 1.0); s = s0 + (s1 - s0) * u; dx = (-1) ** i * 14 * (u - .5) * min(1, (s - 1) / .02); w, h = W / s, H / s; k = im.width / W
    x0 = (W - w) / 2 + dx; y0 = (H - h) / 2; x0 = min(max(0, x0), W - w)
    return im.transform((W, H), Image.AFFINE, (k * w / W, 0, k * x0, 0, k * h / H, k * y0), Image.BICUBIC), (s, x0, y0)


def project(p, t, q, lens):
    p, t, q = map(np.array, (p, t, q)); z = (t - p) / np.linalg.norm(t - p); r = np.cross(z, (0, 0, 1)); r = r / np.linalg.norm(r); up = np.cross(r, z); d = q - p; f = lens / 36 * H
    return W / 2 + f * d @ r / (d @ z), H / 2 - f * d @ up / (d @ z)


VIG = None
def base(f):
    global VIG
    i, (n, f0, f1, _) = next((i, s) for i, s in enumerate(SHOTS) if s[1] <= f < s[2]); tr = (1, 0, 0)
    p = f"{FR}/{n}.jpg" if n in STILL else f"{FR}/{f:05d}.jpg"
    if not os.path.exists(p): return Image.new("RGB", (W, H), (60, 60, 66)), n, tr
    im = Image.open(p).convert("RGB")
    if n in STILL: im, tr = zoom(im, (f - f0) / max(1, f1 - f0 - 1), i)
    else: im = im.resize((W, H), Image.LANCZOS)
    if VIG is None:
        y, x = np.mgrid[0:H, 0:W]; g = np.clip(1 - np.abs(y - 500) / 420, 0, 1) * 62; e = np.clip(((x / W - .5) ** 2 + (y / H - .5) ** 2) - .18, 0, 1) * 190; VIG = Image.fromarray(np.clip(g + e, 0, 255).astype(np.uint8))
    im.paste((8, 8, 12), (0, 0), VIG); return im, n, tr


def frame(f):
    im, n, tr = base(f); d = ImageDraw.Draw(im); big = f < A("rule") or f >= END - 12
    # タイマー（スローで見る5秒）
    if f < A("result") or f >= END - 12:
        v = 5.0 if f < LAND or f >= END - 12 else 5 * (1 - (f - LAND) / (A("result") - 1 - LAND)); c = RD if v < 1 else YE; a = 1 if f < A("rule") or f >= A("rule") else 0
        if f >= END - 12: a = min(1, (f - END + 13) / 5)
        y = 1450 if big else 270; sz = 250 if big else 128; put(im, line([("5秒ルール 残り", WH)], 58 if big else 42, w=900), 540, y - sz * .72, a=a)
        s = 1 + (.06 * max(0, 1 - ((f - LAND) % 34) / 6) if v < 1 else 0)
        put(im, line([(f"{max(0, v):.2f}", c)], sz), 540, y, s, a)  # 数字は等幅なので揺れない
    if f < A("rule") or f >= END - 12:
        a = 1 if f < A("rule") else min(1, (f - END + 13) / 5); put(im, line([("床に落とした", WH)], 88), 540, 225, a=a); put(im, line([("スイカ", YE)], 150), 540, 355, a=a)
    if n == "high":
        s, x0, y0 = tr; x, y = project((-2.8, -9.15, 10.95), (.15, 2.2, 0), (MX + .05, MY + .1, .15), 32); x, y = (x - x0) * s, (y - y0) * s; k = f - A("rule") - 6
        if k >= 0:
            r = 118 + 90 * max(0, 1 - k / 7); R = Image.new("RGBA", (840, 840)); ImageDraw.Draw(R).ellipse((420 - 2 * r, 420 - 2 * r, 420 + 2 * r, 420 + 2 * r), outline=(*YE, 255), width=20); put(im, R.resize((420, 420), Image.LANCZOS), x, y, a=min(1, (k + 1) / 4))
        sc, a = pop(f - A("rule") - 16); put(im, pill([("ここ", WH)], 50), x, y + 180, sc or 1, a)
    for t0, t1, ls, y, sz in TX:
        if t0 <= f < t1:
            s, a = pop(f - t0); lh = sz * 1.32
            for j, l in enumerate(ls): put(im, line(l, sz), 540, y + (j - (len(ls) - 1) / 2) * lh * (.6 + .4 * s), s, a)
    for t0, t1, t, x, y, sz in PL:
        if t0 <= f < t1 and x: s, a = pop(f - t0); put(im, pill(t, sz), x, y, s, a)
    if at("count", 1.95) <= f < A("predict"):
        u = min(1, (f - at("count", 1.95)) / (at("count", 3.85) - at("count", 1.95))); v = round(2560 * (1 - (1 - u) ** 2.2)); s = 1.0 if u < 1 else 1 + .12 * max(0, 1 - (f - at("count", 3.85)) / 8); put(im, line([(f"{v:,}", YE), ("回", WH)], 200), 540, 1390, s)
    if n == "max":
        u = min(1, max(0, (f - at("max", 2.4)) / (at("max", 3.95) - at("max", 2.4)))); v = round(97 * (1 - (1 - u) ** 2)); s = 1.0 if u < 1 else 1 + .14 * max(0, 1 - (f - at("max", 3.95)) / 9); put(im, line([(f"{v}", YE), ("%", WH)], 290), 540, 1310, s)
    for sid, ls in NOTE:
        if T[sid]["f0"] <= f < T[sid]["f1"]:
            for j, l in enumerate(ls): put(im, line([(l, WH)], 27, stroke=3, w=700, sp=0), 540, 1590 + (j - len(ls) + 1) * 42)
    return im


# ---------- 音 ----------
SR = 48000
def audio():
    n = int(SR * END / 30); x = np.zeros(n); rng = np.random.default_rng(2); sec = lambda f: f / 30
    def add(s, t, g=1.0):
        i = int(t * SR)
        if i < 0: s = s[-i:]; i = 0
        j = min(n, i + len(s))
        if j > i: x[i:j] += g * s[:j - i]
    k = lambda d: np.arange(int(d * SR)) / SR
    def lp(s, m): c = np.cumsum(np.r_[np.zeros(m), s]); return (c[m:] - c[:-m]) / m
    def whoosh(t, g=.5, d=.34, m=26): w = rng.standard_normal(int(d * SR)); add(lp(w, m) * np.sin(np.pi * np.arange(len(w)) / len(w)) ** 2 * 3, t - d * .55, g)
    def popn(t, f=720, g=.16): q = k(.1); add(np.sin(2 * np.pi * (f + 1400 * q) * q) * np.exp(-q / .022), t, g)
    def thud(t, g=.8): q = k(.4); add(np.sin(2 * np.pi * (95 * q - 70 * q * q)) * np.exp(-q / .07), t, g); w = lp(rng.standard_normal(int(.09 * SR)), 9) * np.exp(-k(.09) / .016); add(w, t, g * 1.3)
    def tick(t, g=.1, f=2300): q = k(.03); add(np.sin(2 * np.pi * f * q) * np.exp(-q / .005), t, g)
    def ding(t, fs=(1046, 1568), g=.14):
        for j, f in enumerate(fs): q = k(.7); add(np.sin(2 * np.pi * f * q) * np.exp(-q / .16), t + j * .08, g)
    # 音楽: 120BPM の控えめな伴奏（自作）
    B = .5; prog = [(110, 130.8, 164.8), (87.3, 110, 130.8), (98, 123.5, 146.8), (82.4, 123.5, 164.8)]; res = sec(A("result")); t = 0; i = 0
    while t < n / SR:
        ch = prog[(i // 8) % 4]; mute = res - .75 < t < res + 1.2
        if not mute:
            q = k(.16); add(np.sin(2 * np.pi * (52 + 70 * np.exp(-q / .02)) * q) * np.exp(-q / .055), t, .30 if t > res else .2)
            add(lp(rng.standard_normal(int(.04 * SR)), 2) * np.exp(-k(.04) / .009), t + B / 2, .05)
            for j in range(4):
                f = ch[(i * 4 + j * 2) % 3] * (4 if j % 2 else 2); q = k(.3); add((np.sin(2 * np.pi * f * q) + .3 * np.sin(4 * np.pi * f * q)) * np.exp(-q / .07), t + j * B / 4, .045)
            q = k(B * .95); add(np.sin(2 * np.pi * ch[0] / 1 * q + .5 * np.sin(2 * np.pi * ch[0] * q)) * np.minimum(1, q / .01) * np.exp(-q / .4), t, .11)
        t += B; i += 1
    for nme, f0, f1, _ in SHOTS[2:]: whoosh(sec(f0), .33)
    whoosh(sec(LAND) - .35, .6, 1.3, 60); thud(sec(LAND)); add(lp(rng.standard_normal(int(.2 * SR)), 5) * np.exp(-k(.2) / .04), sec(LAND) + .02, .35)
    v = LAND
    while v < A("result"): tick(sec(v), .09 if v < A("predict") else .17); v += 15 if v < A("predict", .5) else 7.5
    for t0, *_ in TX[1:]: popn(sec(t0), 640)
    for p in PL: popn(sec(p[0]), 860, .18)
    for s in SHOTS:
        if s[0] in ("fmelon", "fbread", "fbutter", "fgummy"): thud(sec(s[1] + 9), .5)
        if s[0] == "carpet1": thud(sec(s[1] + 11), .28)
    t = sec(A("count")) + .13
    while t < sec(A("predict")): thud(t, .2); t += .6
    for u in np.linspace(0, 1, 26): tick(sec(at("count", 1.95)) + 1.9 * u, .07, 1500 + 900 * u); tick(sec(at("max", 2.4)) + 1.5 * u, .07, 1300 + 1300 * u)
    ding(sec(at("count", 3.85))); ding(sec(at("max", 3.95)), (1175, 1760)); ding(sec(at("half", 4.07)), (784, 1175), .12)
    q = k(.7); add(np.sin(2 * np.pi * (200 * q + 500 * q * q)) * (q / .7) ** 2, sec(A("result")) - .72, .1)
    q = k(1.4); add(np.sin(2 * np.pi * (62 * q - 9 * q * q)) * np.exp(-q / .4), sec(at("result", 1.25)), .75)
    w = lp(rng.standard_normal(int(.5 * SR)), 14) * np.exp(-k(.5) / .1); add(w, sec(A("result") + 40), .9)
    whoosh(sec(END) - .1, .5, .9, 60)
    vo = np.zeros(n)
    for i, s in enumerate(json.load(open(f"{O}/timed.json"))["scenes"]):
        r = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{O}/vo{i}.wav", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout; a = np.frombuffer(r, np.float32); p = int(s["start"] * SR); q = min(n, p + len(a)); vo[p:q] += a[:q - p]
    env = lp(np.abs(vo), 4800); duck = 1 - .5 * np.clip(env / (np.percentile(env, 80) + 1e-9), 0, 1)
    y = vo / np.abs(vo).max() * .85 + np.tanh(x * 1.1) * duck * .55; y = y / np.abs(y).max() * .95
    w = wave.open(f"{O}/mix.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes()); w.close()


def video(part, parts):
    a, b = END * part // parts, END * (part + 1) // parts
    p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", "30", "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-threads", "2", "-pix_fmt", "yuv420p", "-profile:v", "high", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-vf", "scale=out_color_matrix=bt709", f"{O}/part{part}.mp4"], stdin=subprocess.PIPE)
    for f in range(a, b): p.stdin.write(frame(f).tobytes())
    p.stdin.close(); assert p.wait() == 0


if __name__ == "__main__":
    m = sys.argv[1]
    if m == "video": video(int(sys.argv[2]), int(sys.argv[3]))
    elif m == "audio": audio()
    elif m == "stills":
        for f in map(int, sys.argv[2].split(",")): frame(f).save(f"{sys.argv[3]}/{f:05d}.jpg", quality=92)
    elif m == "mux":
        N = int(sys.argv[2]); open(f"{O}/list.txt", "w").write("".join(f"file part{i}.mp4\n" for i in range(N)))
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-i", f"{O}/list.txt", "-i", f"{O}/mix.wav", "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", f"{O}/fivesec.mp4"], check=True)
