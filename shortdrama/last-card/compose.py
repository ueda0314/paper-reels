"""描いたコマを仕上げて（にじみ・周辺減光・粒子）、字幕と文字を重ねる。usage: compose.py stills <秒,..> <出力先> | video <担当> <全担当数> | mux <全担当数>"""
import json, math, os, subprocess, sys
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from script import WHO
cv2.setNumThreads(1); H_ = os.path.dirname(os.path.abspath(__file__)); O = f"{H_}/out"; W, H = 1080, 1920; T = json.load(open(f"{O}/timed.json")); FPS, S = T["fps"], T["shots"]
NS = f"{H_}/../../template/assets/fonts/NotoSansJP.ttf"; _f, _t = {}, {}
WHITE, GOLD, RED, INK = (255, 255, 255), (255, 214, 120), (255, 74, 66), (236, 238, 245)
ez = lambda u: (lambda v: v * v * (3 - 2 * v))(min(1, max(0, u))); hexc = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))


def fnt(s, w):
    if (s, w) not in _f: _f[s, w] = f = ImageFont.truetype(NS, s); f.set_variation_by_axes([w])
    return _f[s, w]


def text(t, s, col=WHITE, w=900, track=.02, edge=.10):
    """1行 -> RGBA。黒い縁と影つき"""
    k = (t, s, col, w, track, edge)
    if k in _t: return _t[k]
    f = fnt(s, w); adv = [s * .42 if c == " " else f.getlength(c) for c in t]; P = int(s * .7)
    im = Image.new("L", (int(sum(adv) + s * track * (len(t) - 1)) + 2 * P, int(s * 1.3) + 2 * P)); ed = im.copy(); d, e = ImageDraw.Draw(im), ImageDraw.Draw(ed); x, base = P, P + s
    for c, a in zip(t, adv): d.text((x + a / 2, base), c, 255, f, anchor="ms"); e.text((x + a / 2, base), c, 255, f, anchor="ms", stroke_width=max(1, int(s * edge)), stroke_fill=255); x += a + s * track
    sh = ed.filter(ImageFilter.GaussianBlur(s * .16)).point(lambda v: int(v * .8)); a = np.array(im, np.float32) / 255; b = np.maximum(np.array(ed.filter(ImageFilter.GaussianBlur(1.2)), np.float32) * .94, np.array(sh, np.float32)) / 255; al = a + b * (1 - a)
    _t[k] = np.dstack([np.array(col, np.float32)[None, None] * (a / np.maximum(al, 1e-4))[..., None], al * 255]).astype(np.uint8); return _t[k]


def put(im, t, cx, cy, a=1.0, sc=1.0):
    if a <= .01: return
    if t.shape[1] * sc > W + 60: sc = (W + 60) / t.shape[1]
    if abs(sc - 1) > .003: t = cv2.resize(t, None, fx=sc, fy=sc, interpolation=cv2.INTER_LINEAR)
    h, w = t.shape[:2]; x, y = int(cx - w / 2), int(cy - h / 2); x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h); q = t[y0 - y:y1 - y, x0 - x:x1 - x]; al = q[..., 3:].astype(np.float32) * (min(1, a) / 255); im[y0:y1, x0:x1] = (im[y0:y1, x0:x1] * (1 - al) + q[..., :3] * al).astype(np.uint8)


def pop(im, s, size, t, t0, y, col=WHITE, end=99.0, big=.35):
    """t0 秒に、少し弾んで出る文字"""
    if t >= t0: u = (t - t0) * FPS; put(im, text(s, size, col), W / 2, y, min(1, (u + 1) / 3) * min(1, max(0, (end - t) * 6)), 1 + big * math.exp(-u / 2.2))


rng = np.random.default_rng(3); yy, xx = np.mgrid[0:H, 0:W]; r = ((xx / W - .5) / .68) ** 2 + ((yy / H - .48) / .72) ** 2; VIG = cv2.merge([(255 * np.clip(1.03 - .38 * r ** 1.2, .35, 1)).astype(np.uint8)] * 3)
GR = [cv2.merge([cv2.resize(np.clip(rng.standard_normal((H // 2, W // 2)) * 3.2 + 8, 0, 255).astype(np.uint8), (W, H))] * 3) for _ in range(5)]; EIGHT = np.full((H, W, 3), 8, np.uint8); FIRST = {}
for q_ in S:
    if q_["line"]: FIRST.setdefault(q_["line"]["who"], q_["id"])


def frame(f):
    s = next(q for q in S if q["f0"] <= f < q["f1"]); n = s["id"]; k = f - s["f0"]; t = k / FPS; d = (s["f1"] - s["f0"]) / FPS; p = cv2.imread(f"{O}/fr/{f:05d}.jpg")
    p = np.full((1280, 720, 3), 40, np.uint8) if p is None else p[..., ::-1]; q = cv2.resize(p, (180, 320), interpolation=cv2.INTER_AREA); br = cv2.subtract(q, np.full_like(q, 185)); g = cv2.addWeighted(cv2.GaussianBlur(br, (0, 0), 3), .26, cv2.GaussianBlur(br, (0, 0), 12), .30, 0)
    im = cv2.add(cv2.resize(p, (W, H), interpolation=cv2.INTER_CUBIC), cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR))
    if n == "swap":  # 回想
        gray = cv2.merge([cv2.cvtColor(im, cv2.COLOR_RGB2GRAY)] * 3); im = cv2.addWeighted(im, .62, cv2.multiply(gray, (1.08, 1.0, .84, 0)), .38, 0)
        if k < 4: im = cv2.convertScaleAbs(im, alpha=1, beta=120 - 30 * k)
    if n in ("what", "why", "black") and k < 8: z = 1 + .05 * math.exp(-k / 3); im = cv2.warpAffine(im, np.float32([[z, 0, W / 2 * (1 - z)], [0, z, H / 2 * (1 - z)]]), (W, H), borderMode=cv2.BORDER_REFLECT)
    im = cv2.multiply(im, VIG, scale=1 / 255); im = cv2.subtract(cv2.add(im, GR[(f * 3) % 5]), EIGHT)
    if n == "lose": i = min(4, int(t / .92)); pop(im, f"{i + 1}敗", 170, t, i * .92 + .36, 330, RED if i == 4 else WHITE, (i + 1) * .92 if i < 4 else 99)
    if n == "rule": pop(im, "赤を引けば 勝ち", 104, t, 1.5, 330, GOLD)
    if n == "black":
        l = s["line"]; pop(im, "3枚とも 黒", 150, t, l["at"] + l["cap"][0][0], 330, INK)
    if n == "flip12": pop(im, "1枚目 黒", 130, t, 1.0, 330, INK, 1.75); pop(im, "2枚目 黒", 130, t, 2.65, 330, INK)
    if n == "flip3": pop(im, "3枚目", 130, t, .1, 330, GOLD, 1.62, 0); pop(im, "3枚目も 黒", 150, t, 1.66, 330, INK, big=.6)
    if n == "swap": pop(im, "5回目に 負けたとき", 84, t, .1, 260, GOLD, big=0); pop(im, "負けた黒を 入れて", 96, t, .75, 400, WHITE, 2.35); pop(im, "赤を 抜く", 120, t, 2.6, 400, RED)
    if n == "end":
        a = ez((t - 2.3) / .5); im = cv2.convertScaleAbs(im, alpha=1 - .35 * a); put(im, text("最後の1枚", 176, WHITE, track=.04), W / 2, 700, a, 1 + .012 * (t - 2.3)); who = ["VOICEVOX:" + v[5] for v in WHO.values()]
        put(im, text("この物語はフィクションです", 32, INK, 600), W / 2, 880, a); put(im, text("音声 " + "　".join(who), 28, INK, 600), W / 2, 935, a)
    l = s["line"]; Y = {"lose": 1580, "rule": 1590, "key": 400}.get(n, 1450)  # カードや札に字幕を重ねない
    if l:
        for a, b, c in l["cap"]:
            if l["at"] + a <= t < l["at"] + b + (.12 if b >= l["dur"] - .05 else 0):
                col = hexc(WHO[l["who"]][4]); m = sum(1 if ord(x) > 255 else .56 for x in c); sz = int(min(88, 960 / max(1, m * 1.03))); u = (t - l["at"] - a) * FPS; put(im, text(c, sz, col), W / 2, Y, 1, .92 + .08 * min(1, (u + 1) / 3))
                if l["who"] != "私": put(im, text(l["who"], 42, col, 700), W / 2, Y - sz * .5 - 54, .97)
    if f > T["frames"] - 8: im = cv2.convertScaleAbs(im, alpha=(T["frames"] - f) / 8)
    return im


if __name__ == "__main__":
    m = sys.argv[1]
    if m == "stills":
        os.makedirs(sys.argv[3], exist_ok=True)
        for x in map(float, sys.argv[2].split(",")): cv2.imwrite(f"{sys.argv[3]}/{x:06.2f}.jpg", frame(int(x * FPS))[..., ::-1], [1, 90])
    elif m == "video":
        i, n = int(sys.argv[2]), int(sys.argv[3]); E = T["frames"]; p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "25", "-maxrate", "3200k", "-bufsize", "6M", "-threads", "1", "-pix_fmt", "yuv420p", "-profile:v", "high", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-vf", "scale=out_color_matrix=bt709", f"{O}/part{i}.mp4"], stdin=subprocess.PIPE)
        for f in range(E * i // n, E * (i + 1) // n): p.stdin.write(frame(f).tobytes())
        p.stdin.close(); assert p.wait() == 0
    else:
        open(f"{O}/list.txt", "w").write("".join(f"file part{i}.mp4\n" for i in range(int(sys.argv[2])))); subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-i", f"{O}/list.txt", "-i", f"{O}/mix.wav", "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-2,aresample=48000,alimiter=limit=0.8:level=false", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", f"{O}/last-card.mp4"], check=True)
