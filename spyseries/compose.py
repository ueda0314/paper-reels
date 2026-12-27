"""描いたコマを仕上げて（にじみ・雨・粒子・周辺減光）、字幕・残り時間・題名を重ねる。usage: compose.py <話> stills <コマ,..> <出力先> | video <担当> <全担当数> | mux <全担当数>"""
import json, math, os, subprocess, sys
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from script import RECAP, ROLE, TAG, WHO
cv2.setNumThreads(1); H_ = os.path.dirname(os.path.abspath(__file__)); W, H = 1080, 1920; EP = sys.argv[1]; O = f"{H_}/out/ep{EP}"; T = json.load(open(f"{O}/timed.json")); FPS, S = T["fps"], T["shots"]
F = f"{H_}/../blender3d/spy/fonts"; JP, LA, NS = f"{F}/ShipporiMincho-ExtraBold.ttf", f"{F}/ShipporiMincho-ExtraBold-Latin.ttf", f"{H_}/../template/assets/fonts/NotoSansJP.ttf"
ez = lambda u: (lambda v: v * v * (3 - 2 * v))(min(1, max(0, u))); _f, _t = {}, {}; hexc = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))
INDOOR = {"seize", "knock", "vault", "dash", "take", "flick", "boss", "slide", "plat", "want", "open", "foot", "many", "trace", "reward", "platrun", "gait", "jump", "tunnel", "dive", "code", "hand", "who", "job", "ask", "nagi2", "plan", "plan2", "enter", "shut", "wait", "made", "erase", "why", "break", "block", "press", "cellin", "sorry", "knock2", "sister", "count", "alone2", "row", "tsu2", "ready", "doors", "flood", "which", "coat5", "grab5", "snatch", "palm", "idea0", "knock5", "shut5", "dawn", "trust"}
CCTV = {"nagi": .5, "stamp": 1, "many": 1, "hand": 1}; HIT = {"turn", "alert", "car", "ring", "platrun", "gait", "spot", "caught", "break", "press", "street5", "alert5", "wall5", "who", "stamp", "hand", "chase", "leap", "rleap", "pov", "pov5", "coat", "palm", "grab5", "seize"}


def fnt(p, s, w=700):
    if (p, s, w) not in _f:
        _f[p, s, w] = f = ImageFont.truetype(p, s)
        if p == NS: f.set_variation_by_axes([w])
    return _f[p, s, w]


def text(t, s, track=.02, col=(255, 255, 255), mincho=False, w=900, edge=.10):
    """1行 -> RGBA。黒い縁と影つき"""
    k = (t, s, track, col, mincho, w, edge)
    if k in _t: return _t[k]
    fs = [fnt((LA if ord(c) < 0x250 else JP) if mincho else NS, s, w) for c in t]; dw = fnt(NS, s, w).getlength("0"); adv = [dw if c.isdigit() and not mincho else (s * .42 if c == " " and not mincho else f.getlength(c)) for c, f in zip(t, fs)]; P = int(s * .7)
    im = Image.new("L", (int(sum(adv) + s * track * (len(t) - 1)) + 2 * P, int(s * 1.3) + 2 * P)); ed = im.copy(); d, e = ImageDraw.Draw(im), ImageDraw.Draw(ed); x, base = P, P + int(s * 1.0)
    for c, f, a in zip(t, fs, adv): d.text((x + a / 2, base), c, 255, f, anchor="ms"); e.text((x + a / 2, base), c, 255, f, anchor="ms", stroke_width=max(1, int(s * edge)), stroke_fill=255); x += a + s * track
    sh = ed.filter(ImageFilter.GaussianBlur(s * .16)).point(lambda v: int(v * .75)); a = np.array(im, np.float32) / 255; b = np.maximum(np.array(ed.filter(ImageFilter.GaussianBlur(1.2)), np.float32) * (.92 if not mincho else .5), np.array(sh, np.float32)) / 255; al = a + b * (1 - a)
    _t[k] = np.dstack([np.array(col, np.float32)[None, None] * (a / np.maximum(al, 1e-4))[..., None], al * 255]).astype(np.uint8); return _t[k]


def put(im, t, cx, cy, a=1.0, sc=1.0):
    if a <= .01: return
    if t.shape[1] * sc > W - 40: sc = (W - 40) / t.shape[1] if t.shape[1] * sc > W + 60 else sc
    if abs(sc - 1) > .003: t = cv2.resize(t, None, fx=sc, fy=sc, interpolation=cv2.INTER_LINEAR)
    h, w = t.shape[:2]; x, y = int(cx - w / 2), int(cy - h / 2); x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h); q = t[y0 - y:y1 - y, x0 - x:x1 - x]; al = q[..., 3:].astype(np.float32) * (a / 255); im[y0:y1, x0:x1] = (im[y0:y1, x0:x1] * (1 - al) + q[..., :3] * al).astype(np.uint8)


rng = np.random.default_rng(3); yy, xx = np.mgrid[0:H, 0:W]; r = ((xx / W - .5) / .66) ** 2 + ((yy / H - .5) / .70) ** 2; VIG = cv2.merge([(255 * np.clip(1.03 - .40 * r ** 1.2, .35, 1)).astype(np.uint8)] * 3)
GR = [cv2.merge([cv2.resize(np.clip(rng.standard_normal((H // 2, W // 2)) * 4.5 + 8, 0, 255).astype(np.uint8), (W, H))] * 3) for _ in range(5)]; PLATE = 1 - .62 * cv2.GaussianBlur(np.pad(np.ones((130, 480), np.float32), ((36, 36), (50, 50))), (0, 0), 15)[..., None]; EIGHT = np.full((H, W, 3), 8, np.uint8)
def rain_layer():
    R = np.zeros((H, W), np.uint8)
    for n, ln, th, a in ((150, 60, 1, 80), (50, 150, 2, 90), (7, 380, 3, 55)):
        for x, y, l in zip(rng.uniform(-40, W + 40, n), rng.uniform(-200, H, n), ln * rng.uniform(.6, 1.3, n)): cv2.line(R, (int(x), int(y)), (int(x - l * .12), int(y + l)), int(a), th, cv2.LINE_AA)
    return cv2.merge([cv2.GaussianBlur(R, (0, 0), 1.1)] * 3)
RAIN = [rain_layer() for _ in range(9)]; SCAN = np.zeros((H, W, 3), np.uint8); SCAN[::6] = 26; SCAN[1::6] = 26


FIRST = {}
for q_ in S:
    for l_ in q_["lines"]: FIRST.setdefault(l_["who"], (q_["id"], l_["at"]))
def caption(im, s, k):
    t = k / FPS
    for l in s["lines"]:
        for a, b, c in l["cap"]:
            if l["at"] + a <= t < l["at"] + b + (.10 if b >= l["dur"] - .01 else 0):
                col = hexc(WHO[l["who"]][4]); n = sum(1 if ord(x) > 255 else .56 for x in c); sz = int(min(86, 960 / max(1, n * 1.02))); u = (t - l["at"] - a) * FPS; put(im, text(c, sz, .01, col), W / 2, 1400, 1, .92 + .08 * min(1, (u + 1) / 3)); new = FIRST[l["who"]] == (s["id"], l["at"]) and l["who"] in ROLE; put(im, text(l["who"] + ("　" + (ROLE[l["who"]] if (l["who"], T["ep"] > 3) != ("ツバメ", True) else "元・保安局の夜勤") if new else ""), 48 if new else 40, .06 if new else .12, col, w=800 if new else 700), W / 2, 1400 - sz * .5 - (58 if new else 52), .97)


def frame(f):
    s = next(q for q in S if q["f0"] <= f < q["f1"]); n = s["id"]; k = f - s["f0"]; N = s["f1"] - s["f0"]; p = cv2.imread(f"{O}/fr/{f:05d}.jpg")
    p = np.full((1280, 720, 3), 40, np.uint8) if p is None else p[..., ::-1]; q = cv2.resize(p, (180, 320), interpolation=cv2.INTER_AREA); br = cv2.subtract(q, np.full_like(q, 118)); g = cv2.addWeighted(cv2.GaussianBlur(br, (0, 0), 3), .75, cv2.GaussianBlur(br, (0, 0), 13), .75, 0)
    im = cv2.resize(p, (W, H), interpolation=cv2.INTER_CUBIC); z = 1 + (.06 * math.exp(-k / 3) if n in HIT else 0)
    if z > 1.003: im = cv2.warpAffine(im, np.float32([[z, 0, W / 2 * (1 - z)], [0, z, H / 2 * (1 - z)]]), (W, H), borderMode=cv2.BORDER_REFLECT)
    im = cv2.add(im, cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR))
    if n in CCTV:
        c = CCTV[n]; gray = cv2.merge([cv2.cvtColor(im, cv2.COLOR_RGB2GRAY)] * 3); im = cv2.addWeighted(im, 1 - .45 * c, cv2.multiply(gray, (.80, 1.0, 1.10, 0)), .45 * c, 4); im = cv2.subtract(im, SCAN)
        if (f * 7) % 41 < 2: im = np.roll(im, 22, 1)
    elif n not in INDOOR: im = cv2.add(im, cv2.multiply(RAIN[f % 9], cv2.resize(cv2.GaussianBlur(q, (0, 0), 9), (W, H)), scale=1 / 95))
    im = cv2.multiply(im, VIG, scale=1 / 255); im = cv2.subtract(cv2.add(im, GR[(f * 3) % 5]), EIGHT); t = k / FPS
    if n in ("alert", "car", "wall5", "caught") and k < 3: im = cv2.convertScaleAbs(im, alpha=1, beta=(90, 40, 15)[k])
    if n == "title" or n == "end" or n == "fin": im = cv2.convertScaleAbs(cv2.resize(cv2.GaussianBlur(cv2.resize(im, (270, 480), interpolation=cv2.INTER_AREA), (0, 0), 5 if n == "title" else 1.5), (W, H)), alpha=.5 if n == "title" else .55)
    if n == "title":
        a = ez((k - 2) / 6) * (1 - ez((k - N + 5) / 5)); put(im, text("『消えた60秒』", 58, .08, (205, 225, 235), True), 540, 700, a); put(im, text("最終話" if T["ep"] == 5 else f"第{T['ep']}話", 74, .20, (255, 210, 122), True), 540, 835, a); put(im, text(T["title"], min(190, int(860 / len(T["title"]))), .06, (255, 255, 255), True), 540, 1010, a, 1 + .0012 * k)
    if n in ("end", "fin"):
        a = ez((k - 3) / 8)
        if n == "end": put(im, text("つづく", 150, .12, (255, 255, 255), True), 540, 800, a); put(im, text(f"次回　{'最終話' if T['ep'] == 4 else '第%d話' % (T['ep'] + 1)}", 54, .1, (255, 210, 122), True), 540, 1000, a); put(im, text(f"「{T['next']}」", 92, .04, (255, 255, 255), True), 540, 1110, a)
        else: put(im, text("消えた60秒", 150, .04, (255, 255, 255), True), 540, 850, a); put(im, text("完", 120, 0, (255, 210, 122), True), 540, 1060, a)
        who = list(dict.fromkeys("VOICEVOX:" + WHO[l["who"]][6] for q in S for l in q["lines"])); L = [who[i:i + 2] for i in range(0, len(who), 2)]; put(im, text("この物語はフィクションです", 30, .04, (200, 210, 218), w=600), 540, 1330, a)
        for j, l in enumerate(L): put(im, text("　".join(l), 30, .02, (200, 210, 218), w=600), 540, 1390 + j * 50, a)
    if s["timer"] and not (T["ep"] in RECAP and f < 96):
        a, b = s["timer"]; v = max(0, a + (b - a) * k / max(1, N - 1)); red = v < 10; c = (255, 92, 72) if red else (240, 246, 250); im[190:392, 250:830] = (im[190:392, 250:830] * PLATE).astype(np.uint8); put(im, text("監視停止　残り", 34, .12, c, w=700), 540, 236); put(im, text(f"00:{int(v):02d}.{int(v * 10) % 10}", 108, 0, c), 540, 318, 1, 1 + (.05 * math.exp(-(f % 12) / 3) if red else 0))
    if n in CCTV and n != "nagi": put(im, text("● 記録", 44, .06, (255, 100, 84), w=700), 190, 250); put(im, text(f"00:00:{dict(stamp=18, hand=52).get(n, 20) + int(t):02d}", 44, .02, (225, 240, 248), w=700), 860, 250)
    kind, tg, ty = (*TAG.get((T["ep"], n), (None, None)), None)[:3]; a = min(1, (k + 1) / 4)
    if kind == "place": put(im, text(tg, 72, .06, (255, 236, 190)), 540, ty or (470 if s["timer"] else 370 if n in CCTV else 320), a)
    elif kind == "big":
        k2 = k - (22 if n == "seize" else 0)  # 箱を奪う手が届いてから出す
        if k2 >= 0: put(im, text(tg, 78, .03, (255, 226, 120)), 540, 470 if s["timer"] else 400, min(1, (k2 + 1) / 4), 1.12 - .12 * min(1, k2 / 5))
    elif kind == "sfx":
        L = s["lines"]; t0 = L[0]["at"] + L[0]["dur"] + .05 if L else .7
        for j, (w_, v) in enumerate(zip(tg.split("　"), (0, .35, .60))):
            u = (t - t0 - v) * FPS
            if u >= 0: put(im, text(w_, 112, .02, (255, 255, 255)), 250 + 290 * j, 560 - 40 * (j % 2), min(1, max(0, (t0 + 1.9 - t) * 6)), 1 + .35 * math.exp(-u / 2.5))
    elif kind == "code":
        c = tg[:max(0, min(4, int((t - .15) / .17) + 1))]; put(im, text("暗証番号", 40, .1, (200, 225, 235), w=700), 540, 360, a); put(im, text(c + "_" * (4 - len(c)), 130, .16, (120, 255, 170) if len(c) == 4 else (255, 255, 255)), 540, 470, a)
    if T["ep"] in RECAP and f < 96:
        a = min(1, (f + 1) / 5) * min(1, (96 - f) / 6); im[150:372] = (im[150:372] * (1 - .6 * a)).astype(np.uint8)
        for j, l in enumerate(RECAP[T["ep"]].split("|")): put(im, text(l, 44, .02, (255, 236, 190), w=700), 540, 222 + 76 * j, a)
    caption(im, s, k)
    if f < 4 and T["ep"] != 1: im = cv2.convertScaleAbs(im, alpha=(f + 1) / 5)
    if f > T["frames"] - 12: im = cv2.convertScaleAbs(im, alpha=(T["frames"] - f) / 12)
    return im


if __name__ == "__main__":
    m = sys.argv[2]
    if m == "stills":
        os.makedirs(sys.argv[4], exist_ok=True)
        for f in map(int, sys.argv[3].split(",")): cv2.imwrite(f"{sys.argv[4]}/{f:04d}.jpg", frame(f)[..., ::-1], [1, 90])
    elif m == "video":
        i, n = int(sys.argv[3]), int(sys.argv[4]); E = T["frames"]; p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "25", "-maxrate", "5M", "-bufsize", "9M", "-threads", "1", "-pix_fmt", "yuv420p", "-profile:v", "high", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-vf", "scale=out_color_matrix=bt709", f"{O}/part{i}.mp4"], stdin=subprocess.PIPE)
        for f in range(E * i // n, E * (i + 1) // n): p.stdin.write(frame(f).tobytes())
        p.stdin.close(); assert p.wait() == 0
    else:
        open(f"{O}/list.txt", "w").write("".join(f"file part{i}.mp4\n" for i in range(int(sys.argv[3])))); subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-i", f"{O}/list.txt", "-i", f"{O}/mix.wav", "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-2,aresample=48000,alimiter=limit=0.8:level=false", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", f"{O}/ep{EP}.mp4"], check=True)
