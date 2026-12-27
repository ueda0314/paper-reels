"""描いたコマを仕上げ、文字を重ねて MP4 にする。usage: compose.py video <i> <n> | stills <コマ,..> <出力先> | mux <n>"""
import json, math, os, subprocess, sys
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import grade
from shots import CUTS, END, FPS, SHOTS
H_ = os.path.dirname(os.path.abspath(__file__)); O = f"{H_}/out"; W, H = 1080, 1920
NS, MB, MK = f"{H_}/../../template/assets/fonts/NotoSansJP.ttf", f"{H_}/fonts/ZenMaruGothic-Bold.ttf", f"{H_}/fonts/ZenMaruGothic-Black.ttf"
NAMES = [c[0] for c in CUTS]; NIGHT = NAMES[:12]; SUNSET = {"home": .8, "ptable": .35, "ppizza": .12}; EXPO = {"prun": 1.35, "face": 1.25, "home": 1.10, "mirror": 1.0}
ez = lambda u: (lambda v: v * v * (3 - 2 * v))(min(1, max(0, u))); _f, _t, _g = {}, {}, {}


def fnt(p, s, w=900):
    if (p, s, w) not in _f:
        _f[p, s, w] = f = ImageFont.truetype(p, s)
        if p == NS: f.set_variation_by_axes([w])
    return _f[p, s, w]


def text(t, s, font=NS, track=.04, col=(255, 255, 255), shadow=(0, 0, 0), sh=.85, edge=0, w=900):
    """1行の文字 -> RGBA（影つき。edge: ふち取りの太さ）"""
    k = (t, s, font, track, col, shadow, sh, edge, w)
    if k in _t: return _t[k]
    f = fnt(font, s, w); adv = [f.getlength(c) for c in t]; pd = s; im = Image.new("L", (int(sum(adv) + s * track * (len(t) - 1)) + 2 * pd, int(s * 1.5) + 2 * pd)); ed = im.copy(); d, e = ImageDraw.Draw(im), ImageDraw.Draw(ed); x = pd; b = pd + int(s * 1.1)
    for c, a in zip(t, adv): d.text((x + a / 2, b), c, 255, f, anchor="ms"); edge and e.text((x + a / 2, b), c, 255, f, anchor="ms", stroke_width=edge); x += a + s * track
    s1 = np.array(im.filter(ImageFilter.GaussianBlur(s * .10)).point(lambda v: min(255, int(v * 1.5))), np.float32); s2 = np.array(im.filter(ImageFilter.GaussianBlur(s * .40)).point(lambda v: min(200, int(v * 1.5))), np.float32); a = np.array(im, np.float32) / 255; bk = np.maximum(np.maximum(s1, s2) / 255 * sh, np.array(ed, np.float32) / 255); al = a + bk * (1 - a)
    m = (a / np.maximum(al, 1e-4))[..., None]; rgb = np.array(col, np.float32) * m + np.array(shadow, np.float32) * (1 - m); _t[k] = np.dstack([rgb, al * 255]).astype(np.uint8); return _t[k]


def put(im, t, cx, cy, a=1.0, sc=1.0):
    if a <= 0: return
    if abs(sc - 1) > .002: t = cv2.resize(t, None, fx=sc, fy=sc, interpolation=cv2.INTER_LINEAR)
    h, w = t.shape[:2]; x, y = int(cx - w / 2), int(cy - h / 2); x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h)
    if x1 <= x0 or y1 <= y0: return
    q = t[y0 - y:y1 - y, x0 - x:x1 - x]; al = q[..., 3:].astype(np.float32) * (a / 255); im[y0:y1, x0:x1] = (im[y0:y1, x0:x1] * (1 - al) + q[..., :3] * al).astype(np.uint8)


def steam(im, k):
    """焼きたてのピザの湯気"""
    a = ez((k - 20) / 16)
    if a <= 0: return im
    L = np.zeros((240, 135), np.float32)
    for i in range(9):
        u = ((k / 40 + i * .37) % 1); x = 67 + (i - 4) * 5.5 + 6 * math.sin(k * .07 + i * 2 + u * 3); y = 112 - 62 * u; r = 4 + 9 * u; yy, xx = np.ogrid[:240, :135]; L += np.exp(-(((xx - x) / r) ** 2 + ((yy - y) / (r * 1.7)) ** 2)) * math.sin(math.pi * u) * .20
    L = cv2.resize(L, (W, H), interpolation=cv2.INTER_CUBIC)[..., None] * a; L = np.clip(L, 0, .6); return (im * (1 - L) + np.array([255, 250, 242]) * L).astype(np.uint8)


def picture(n, k):
    """仕上げた1コマ（文字なし）"""
    if (n, k) in _g: return _g[n, k]
    f0, f1, hz = SHOTS[n]; k = min(max(k, 0), f1 - f0 - 1); p = f"{O}/exr/{n}/{k:03d}.exr"
    if not os.path.exists(p): return np.full((H, W, 3), 60, np.uint8)
    if n in NIGHT: im = grade.grade(p, hz, EXPO.get(n, 1.0))
    else: im = grade.day(p, hz, EXPO.get(n, 1.0), SUNSET.get(n, 0.0))
    if n == "ppizza": im = steam(im, k)
    if len(_g) > 3: _g.clear()
    _g[n, k] = im; return im


S = json.load(open(f"{H_}/script.json"))["lines"]; VO = lambda i: float(subprocess.check_output(["ffprobe", "-v", "0", "-show_entries", "format=duration", "-of", "csv=p=0", f"{O}/vo{i}.wav"]))
CARDS = []
for i, l in enumerate(S):
    n, d = l["at"]; t = SHOTS[n][0] / FPS + d
    if l["cap"]: e = SHOTS[n][1] / FPS if l["kind"] == "big" else min(t + VO(i) + (.55 if l["kind"] == "soft" else .35), SHOTS[n][1] / FPS - (.0 if l["kind"] == "line" else .10)); CARDS.append((round(t * FPS), round(e * FPS), l["cap"], l["kind"], l.get("y", 1440 if l["kind"] == "soft" else 1400)))
PUNCH = {"face": .10, "coin": .09, "pclock": .09, "cap": .09, "mirror": .09, "ptrophy": .09, "swarm": .10}
XF = 7  # 後半のカットは、前後をなじませてつなぐ


def frame(f):
    n = next(k for k, (a, b, _) in SHOTS.items() if a <= f < b); f0, f1, _ = SHOTS[n]; k = f - f0; im = picture(n, k)
    if n in NIGHT:
        s = 1 + PUNCH.get(n, 0) * math.exp(-k / 2.6)
        if s > 1.002: im = cv2.warpAffine(im, np.float32([[s, 0, W / 2 * (1 - s)], [0, s, H / 2 * (1 - s)]]), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        if n in PUNCH and k < 3: im = cv2.addWeighted(im, 1, np.full_like(im, (255, 214, 130)), (.38, .18, .07)[k], 0)
        im = grade.finish(im, f, 0, grain=3.0)
        if f == 0 or f == 1: im = cv2.convertScaleAbs(im, alpha=(.75, .9)[f])
        if n == "preach": u = ez((k - (f1 - f0) + 26) / 24); im = cv2.addWeighted(im, 1 - u, np.full_like(im, (255, 252, 242)), u, 0)
    else:
        i = NAMES.index(n); half = XF // 2 + 1
        if k < half and n != "popen": m = NAMES[i - 1]; L = SHOTS[m][1] - SHOTS[m][0]; u = .5 + .5 * k / half; im = cv2.addWeighted(im, u, picture(m, L - 1), 1 - u, 0)
        if f1 - f <= half and n != "home": m = NAMES[i + 1]; u = .5 * (half - (f1 - f) + 1) / half * .9; im = cv2.addWeighted(im, 1 - u, picture(m, 0), u, 0)
        if n == "popen": u = 1 - ez((k - 5) / 34); im = cv2.addWeighted(im, 1 - u, np.full_like(im, (255, 252, 242)), u, 0)
        im = im.copy()
    for t0, t1, ls, kd, cy in CARDS:
        if not t0 <= f < t1: continue
        u, r = f - t0, t1 - f
        if kd == "big":
            z = 1 + 1.1 * math.exp(-u / 1.5); jx, jy = 5 * math.sin(f * 2.3), 5 * math.cos(f * 3.1); sz = {2: 300, 3: 250, 5: 186}[len(ls[0])]; put(im, text(ls[0], sz, NS, .03, (255, 214, 64), (28, 8, 0), .9, 12), 540 + jx, 1370 + jy, min(1, (u + 1) / 3), z * (1 + .0012 * u))
        elif kd == "line":
            a = min(1, (u + 1) / 4) * min(1, r / 4)
            for j, l in enumerate(ls): put(im, text(l, 92 if len(l) < 10 else 82, NS, .05, w=800), 540, cy + (j - (len(ls) - 1) / 2) * 128, a)
        else:
            a = ez((u + 1) / 9) * min(1, r / 6); s = min(94, int(900 / (len(ls[0]) * 1.06)))
            put(im, text(ls[0], s, MB, .06, (255, 255, 255), (52, 58, 34), .72), 540, cy + 14 * (1 - ez(u / 14)), a)
    if n == "home":
        a = ez((k - 9) / 12); y = 14 * (1 - ez((k - 9) / 18)); c, sd = (255, 255, 255), (96, 58, 40)
        put(im, text("カエル", 34, MB, .16, c, sd, .75), 540 - 78, 246 + y, a); put(im, text("帰る場所", 76, MB, .10, c, sd, .75), 540, 318 + y, a)
        b = ez((k - 40) / 14); put(im, text("ペカンの森", 184, MK, .02, c, sd, .85), 540, 508 + 20 * (1 - ez((k - 40) / 20)), b, .96 + .04 * ez((k - 40) / 40)); put(im, text("音声：VOICEVOX:青山龍星", 24, MB, .04, c, sd, .7), 540, 1838, .85 * ez((k - 52) / 12))
    return im


if __name__ == "__main__":
    m = sys.argv[1]
    if m == "stills":
        os.makedirs(sys.argv[3], exist_ok=True)
        for f in map(int, sys.argv[2].split(",")): cv2.imwrite(f"{sys.argv[3]}/{f:04d}.jpg", frame(f)[..., ::-1], [1, 92])
    elif m == "video":
        i, n = int(sys.argv[2]), int(sys.argv[3]); p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "23", "-maxrate", "7M", "-bufsize", "12M", "-threads", "1", "-pix_fmt", "yuv420p", "-profile:v", "high", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-vf", "scale=out_color_matrix=bt709", f"{O}/part{i}.mp4"], stdin=subprocess.PIPE)
        for f in range(END * i // n, END * (i + 1) // n): p.stdin.write(frame(f).tobytes())
        p.stdin.close(); assert p.wait() == 0
    elif m == "mux":
        open(f"{O}/list.txt", "w").write("".join(f"file part{i}.mp4\n" for i in range(int(sys.argv[2])))); subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-i", f"{O}/list.txt", "-i", f"{O}/mix.wav", "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", f"{O}/pecan.mp4"], check=True)
