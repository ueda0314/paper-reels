"""描いたコマを仕上げ、文字と残り時間を重ねて MP4 にする。usage: compose.py video <i> <n> | stills <コマ,..> <出力先> | mux <n>"""
import json, math, os, subprocess, sys
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import grade
from scene import END, FPS, OFF, SHOTS
H_ = os.path.dirname(os.path.abspath(__file__)); O = f"{H_}/out"; W, H = 1080, 1920
JP, LA, NS = f"{H_}/fonts/ShipporiMincho-ExtraBold.ttf", f"{H_}/fonts/ShipporiMincho-ExtraBold-Latin.ttf", f"{H_}/../../template/assets/fonts/NotoSansJP.ttf"
INDOOR = ("vault", "case", "shutter", "pslide"); EXPO = {"cross": 1.0, "case": 1.25, "shutter": 1.55, "leap": 1.35, "proof": 1.25, "pdown": 1.2, "prun": 1.1, "land": 1.2, "top": 1.35, "car": 1.15, "gone": 1.05, "turn": 1.1}
ez = lambda u: (lambda v: v * v * (3 - 2 * v))(min(1, max(0, u))); _f, _t = {}, {}


def fnt(p, s, w=700):
    if (p, s, w) not in _f:
        _f[p, s, w] = f = ImageFont.truetype(p, s)
        if p == NS: f.set_variation_by_axes([w])
    return _f[p, s, w]


def text(t, s, track=.12, col=(255, 255, 255), mono=False, w=700, glow=1.0):
    """1行の文字 -> RGBA（黒い影とほのかな光つき）。明朝にない数字は欧文の字形を使う"""
    k = (t, s, track, col, mono, w)
    if k in _t: return _t[k]
    fs = [fnt(NS, s, w) if mono else fnt(LA if ord(c) < 0x250 else JP, s) for c in t]; dw = fnt(NS, s, w).getlength("0"); adv = [(dw if mono and c.isdigit() else f.getlength(c)) for c, f in zip(t, fs)]; P = s; x = P; im = Image.new("L", (int(sum(adv) + s * track * (len(t) - 1)) + 2 * P, int(s * 1.5) + 2 * P)); d = ImageDraw.Draw(im); base = P + int(s * 1.1)
    for c, f, a in zip(t, fs, adv): d.text((x + a / 2, base), c, 255, f, anchor="ms"); x += a + s * track
    sh = im.filter(ImageFilter.GaussianBlur(s * .16)).point(lambda v: min(255, int(v * 1.9))); sh2 = im.filter(ImageFilter.GaussianBlur(s * .5)).point(lambda v: min(170, int(v * 1.3)))
    a = np.array(im, np.float32) / 255; b = np.maximum(np.array(sh, np.float32), np.array(sh2, np.float32)) / 255 * .82; al = a + b * (1 - a); rgb = np.array(col, np.float32)[None, None] * (a / np.maximum(al, 1e-4))[..., None]
    _t[k] = np.dstack([rgb, al * 255]).astype(np.uint8); return _t[k]


def put(im, t, cx, cy, a=1.0, sc=1.0):
    if a <= 0: return
    if abs(sc - 1) > .002: t = cv2.resize(t, None, fx=sc, fy=sc, interpolation=cv2.INTER_LINEAR)
    h, w = t.shape[:2]; x, y = int(cx - w / 2), int(cy - h / 2); x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h); q = t[y0 - y:y1 - y, x0 - x:x1 - x]; al = q[..., 3:].astype(np.float32) * (a / 255); im[y0:y1, x0:x1] = (im[y0:y1, x0:x1] * (1 - al) + q[..., :3] * al).astype(np.uint8)


S = lambda t: round(t * FPS)
CARDS = [  # 出る, 消える, 行, 大きさ
    (S(.15), S(2.3), ["午前零時"], 118), (S(2.6), S(4.0), ["街じゅうのカメラが"], 84), (S(4.0), S(5.62), ["60秒だけ、止まる"], 96),
    (S(5.72), S(6.42), ["盗め"], 150), (S(6.5), S(7.56), ["そして、逃げろ"], 104), (S(7.62), S(9.8), ["追っ手は", "街の全員"], 112),
    (S(17.4), S(19.0), ["残り、20秒"], 112), (S(23.75), S(25.45), ["逃げ場は", "もうない"], 112)]
KEY = [(240, 48.0), (408, 21.5), (456, 19.4), (552, 9.2), (564, 5.0), (612, 0.0)]
def remain(f):
    for (a, x), (b, y) in zip(KEY, KEY[1:]):
        if a <= f <= b: return x + (y - x) * (f - a) / (b - a)


_bg = None
def title(k):
    """題名: 雨の街のぼけを背に、文字がにじんで現れる"""
    global _bg
    if _bg is None: p = f"{O}/exr/cross/040.exr"; q = grade.grade(p, .016) if os.path.exists(p) else np.zeros((H, W, 3), np.uint8); _bg = cv2.GaussianBlur(cv2.resize(q, (270, 480)), (0, 0), 11)
    s = 1.10 + .05 * k / 72; b = cv2.resize(_bg, (W, H), interpolation=cv2.INTER_CUBIC); M = np.float32([[s, 0, W / 2 * (1 - s)], [0, s, H / 2 * (1 - s)]]); b = cv2.warpAffine(b, M, (W, H), borderMode=cv2.BORDER_REPLICATE); im = (b * (.30 * ez((k - 3) / 22) * (1 - .75 * ez((k - 60) / 11)))).astype(np.uint8)
    a = ez((k - 9) / 9) * (1 - ez((k - 64) / 7)); fl = .55 if k in (12, 15) else 1
    if a > 0:
        g = np.zeros((H, W, 3), np.uint8); tr = .02 + .0 * k; sc = 1.0 + .0009 * k
        put(g, text("消えた", 210, .10), 540, 800, a * fl, sc); put(g, text("60秒", 270, .04), 540, 1070, a * fl, sc); m = cv2.GaussianBlur(cv2.resize(g, (270, 480), interpolation=cv2.INTER_AREA), (0, 0), 7 + 14 * (1 - ez((k - 9) / 14))); im = cv2.add(im, cv2.convertScaleAbs(cv2.multiply(cv2.resize(m, (W, H)), (.55, .85, 1.0, 0)), alpha=.9)); im = cv2.add(im, g)
        x = int(-300 + 1700 * ez((k - 16) / 30)); y = 1262; L = np.zeros((40, W), np.float32); xx = np.arange(W); L[19:21] = np.exp(-((xx - 540) / 300) ** 2) * ez((k - 14) / 12); L += np.exp(-((xx - x) / 120) ** 2) * np.exp(-((np.arange(40) - 19.5) / 3) ** 2)[:, None] * .9; im[y - 20:y + 20] = np.clip(im[y - 20:y + 20] + (np.clip(L, 0, 1) * a)[..., None] * np.array([190, 235, 255]), 0, 255).astype(np.uint8)
        put(im, text("THE MISSING 60 SECONDS", 34, .30, (205, 225, 235)), 540, 1318, a * ez((k - 22) / 10)); put(im, text("※架空の映画の予告編です　　音声：VOICEVOX:青山龍星", 25, .02, (190, 198, 205), True, 500), 540, 1560, a * .85 * ez((k - 22) / 10))
    return im


PUNCH = {"chase": .07, "prun": .05, "top": .05, "shutter": .04, "proof": .05, "land": .06, "car": .05, "cctv2": .10, "legs": .10, "face": .10, "clock": .12, "ring": .05, "turn": 0}
def frame(f):
    n = next(k for k, (a, b, _) in SHOTS.items() if a <= f < b); f0, f1, hz = SHOTS[n]; k = f - f0 + OFF[n]
    if n == "title": im = title(k)
    else:
        p = f"{O}/exr/{n}/{k:03d}.exr"; im = grade.grade(p, hz, EXPO.get(n, 1.0)) if os.path.exists(p) else np.full((H, W, 3), 50, np.uint8); s = 1 + PUNCH.get(n, 0) * math.exp(-(f - f0) / 3.0); dx = dy = 0
        for nn, kk, amp in (("land", 3, 26), ("shutter", 41, 20), ("car", 37, 12)):
            if n == nn and k >= kk: e = amp * math.exp(-(k - kk) / 3); dx, dy = e * math.sin(k * 2.7), e * math.cos(k * 3.4); s = max(s, 1 + 2.2 * e / W)
        if s > 1.002: im = cv2.warpAffine(im, np.float32([[s, 0, W / 2 * (1 - s) + dx], [0, s, H / 2 * (1 - s) + dy]]), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        fl = {("chase", 0): .4, ("chase", 1): .15, ("land", 3): .35, ("turn", 13): .3}.get((n, k), 0)
        if fl: im = cv2.addWeighted(im, 1, np.full_like(im, 255), fl * .75, 0)
        if n == "cross": im = cv2.convertScaleAbs(im, alpha=ez((k + 5) / 9))
        if n == "case" and k >= 15: im = cv2.convertScaleAbs(im, alpha=max(.0, 1 - (k - 15) / 5))
        if n == "ring" and k >= n.__len__() and f >= f1 - 2: im = cv2.convertScaleAbs(im, alpha=.35)
        if n == "gone": im = cv2.convertScaleAbs(im, alpha=ez((k + 1) / 7) * (1 - ez((k - 32) / 4) * .75))
    im = grade.finish(im, f, 0 if n in INDOOR else (.45 if n == "title" else 1.0), ang=.22 if n in ("prun", "car") else .10, scale=1.6 if n in ("chase", "prun", "proof", "face", "legs") else 1.0)
    for t0, t1, ls, sz in CARDS:
        if t0 <= f < t1:
            u = f - t0; a = min(1, (u + 1) / 5) * min(1, (t1 - f) / 4)
            for j, l in enumerate(ls): put(im, text(l, sz, .10), 540, 1330 + (j - (len(ls) - 1) / 2) * sz * 1.38, a, .97 + .05 * min(1, u / 40))
    r = remain(f) if 240 <= f < 612 else None
    if r is not None:
        a = min(1, (f - 239) / 6); red = r < 10; c = (255, 84, 66) if red else (240, 246, 250); s = 1 + (.05 * math.exp(-((f % 12)) / 3) if red else 0); put(im, text("残り", 38, .30, c, True, 700), 540, 236, a); put(im, text(f"00:{int(r):02d}.{int(r * 10) % 10}", 104, .01, c, True, 700), 540, 316, a, s)
    return im


if __name__ == "__main__":
    m = sys.argv[1]
    if m == "stills":
        for f in map(int, sys.argv[2].split(",")): cv2.imwrite(f"{sys.argv[3]}/{f:03d}.jpg", frame(f)[..., ::-1], [1, 92])
    elif m == "video":
        i, n = int(sys.argv[2]), int(sys.argv[3]); p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-maxrate", "14M", "-bufsize", "20M", "-threads", "1", "-pix_fmt", "yuv420p", "-profile:v", "high", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-vf", "scale=out_color_matrix=bt709", f"{O}/part{i}.mp4"], stdin=subprocess.PIPE)
        for f in range(END * i // n, END * (i + 1) // n): p.stdin.write(frame(f).tobytes())
        p.stdin.close(); assert p.wait() == 0
    elif m == "mux":
        open(f"{O}/list.txt", "w").write("".join(f"file part{i}.mp4\n" for i in range(int(sys.argv[2])))); subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-i", f"{O}/list.txt", "-i", f"{O}/mix.wav", "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", f"{O}/spy.mp4"], check=True)
