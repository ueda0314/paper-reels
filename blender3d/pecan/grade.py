"""描いたコマ（EXR・線形の明るさ）を仕上げる。grade: ギラついた夜（にじみ・横に伸びる光・強い色）、day: やわらかい昼（淡い影・うすいもや・あたたかい色）。grade は予告編『消えた60秒』から"""
import math
import cv2, numpy as np, OpenEXR
cv2.setNumThreads(1)
W, H = 1080, 1920


def load(p):
    with OpenEXR.File(p, separate_channels=False) as f:
        ch = {k: c.pixels for q in f.parts for k, c in q.channels.items()}
    rgb = next(v for k, v in ch.items() if "Combined" in k); mist = next(v for k, v in ch.items() if "Mist" in k); mist = mist if mist.ndim == 2 else mist[..., 0]
    return np.nan_to_num(rgb[..., :3].astype(np.float32)), np.nan_to_num(mist.astype(np.float32))


def blur(x, s):
    """大きなぼかしは縮めてから"""
    k = max(1, int(s / 4)); h, w = x.shape[:2]; y = cv2.resize(x, (max(2, w // k), max(2, h // k)), interpolation=cv2.INTER_AREA) if k > 1 else x
    y = cv2.GaussianBlur(y, (0, 0), s / k); return cv2.resize(y, (w, h), interpolation=cv2.INTER_LINEAR) if k > 1 else y


def aces(x): return np.clip((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0, 1)


def grade(p, haze, expo=1.0, warm=0.0, fog=(.020, .034, .050)):
    x, mist = load(p); h0, w0 = x.shape[:2]; s = w0 / 720; x = np.minimum(x, 40) * expo
    q = cv2.resize(x, (w0 // 2, h0 // 2), interpolation=cv2.INTER_AREA); sh = s / 2; br = q * np.clip((q.max(2, keepdims=True) - .75) / 1.2, 0, 1); br = np.minimum(br, 14)
    g = blur(br, 5 * sh) * .30 + blur(br, 18 * sh) * .20 + blur(br, 60 * sh) * .16; st = cv2.GaussianBlur(cv2.resize(br, (w0 // 8, h0 // 4), interpolation=cv2.INTER_AREA), (0, 0), sigmaX=max(2, 26 * sh / 1.0), sigmaY=.7); st = cv2.resize(st, (w0 // 2, h0 // 2)) * np.array([.05, .09, .14], np.float32)
    up = lambda a: cv2.resize(a, (w0, h0), interpolation=cv2.INTER_LINEAR)
    t = (1 - np.exp(-mist * 150 * haze))[..., None]; amb = up(blur(np.minimum(q, 6), 70 * sh)) * .75 + np.array(fog, np.float32)
    x = x * (1 - t * .86) + amb * t + up(g + st)
    x = aces(x * 1.05 * np.array([1.03, .94, 1.0], np.float32)); l = x.mean(2, keepdims=True)
    x = x + (1 - l) ** 3 * np.array([-.012, .006, .020], np.float32) + l * (1 - l) * np.array([.055, .010, -.050], np.float32); x = l + (x - l) * 1.10; x = np.clip(x, 0, 1) ** (1 / 1.92); x = np.clip(x, 0, 1); x = x * x * (3 - 2 * x) * .42 + x * .58
    y = cv2.resize((x * 255).astype(np.uint8), (W, H), interpolation=cv2.INTER_LANCZOS4)
    return y


def day(p, haze, expo=1.0, sunset=0.0):
    x, mist = load(p); h0, w0 = x.shape[:2]; s = w0 / 720; x = np.minimum(x, 12) * expo; sky = mist > .985
    q = cv2.resize(x, (w0 // 2, h0 // 2), interpolation=cv2.INTER_AREA); br = q * np.clip((q.max(2, keepdims=True) - .8) / .8, 0, 1); br = np.minimum(br, 5); up = lambda a: cv2.resize(a, (w0, h0), interpolation=cv2.INTER_LINEAR)
    fog = np.array([.86, .90, .92], np.float32) * (1 - sunset) + np.array([1.05, .80, .58], np.float32) * sunset; t = ((1 - np.exp(-mist * 150 * haze)) * (~sky))[..., None].astype(np.float32); x = x * (1 - t) + fog * t
    x = x * .90 + up(blur(q, 14 * s / 2)) * .10 + up(blur(br, 9 * s / 2) * .10 + blur(br, 40 * s / 2) * .10)  # 全体をほんの少しやわらかく
    x = 1 - np.exp(-x * 1.62); x = np.clip(x, 0, 1) ** (1 / 2.05); l = x.mean(2, keepdims=True)
    x = l + (x - l) * 1.20; x = x * .96 + .030 * np.array([1.0, .93, .86], np.float32); x = x + l * (1 - l) * np.array([.06, .02, -.05], np.float32) * (1 + sunset)
    return cv2.resize((np.clip(x, 0, 1) * 255).astype(np.uint8), (W, H), interpolation=cv2.INTER_LANCZOS4)


_v = None
def finish(im, f, rain=0.0, seed=0, ang=.10, grain=5.0, scale=1.0):
    """雨・周辺減光・粒子。雨は明るいところほど見える"""
    global _v
    rng = np.random.default_rng(f * 7 + seed)
    if rain > 0:
        lum = cv2.resize(cv2.GaussianBlur(cv2.resize(im, (135, 240), interpolation=cv2.INTER_AREA), (0, 0), 12), (W // 2, H // 2)).max(2); R = np.zeros((H // 2, W // 2), np.uint8)
        for n, ln, th, a in ((int(170 * rain), 34, 1, 70), (int(60 * rain), 80, 1, 105), (int(9 * rain), 210, 2, 60)):
            P = rng.uniform((-40, -120), (W / 2 + 40, H / 2), (n, 2)); L = ln * rng.uniform(.6, 1.3, n) * scale
            for (x, y), l in zip(P, L): cv2.line(R, (int(x), int(y)), (int(x - l * ang), int(y + l)), int(a), th, cv2.LINE_AA)
        R = cv2.resize(cv2.GaussianBlur(R, (0, 0), .7), (W, H)).astype(np.uint16) * (cv2.resize(lum, (W, H)).astype(np.uint16) + 22) // 200; im = cv2.add(im, cv2.merge([np.clip(R * k, 0, 255).astype(np.uint8) for k in (.86, .95, 1.0)]))
    if _v is None: y, x = np.mgrid[0:H, 0:W]; r = ((x / W - .5) / .62) ** 2 + ((y / H - .5) / .66) ** 2; _v = (255 * np.clip(1.04 - .52 * r ** 1.15, .25, 1)).astype(np.uint8); _v = cv2.merge([_v] * 3)
    im = cv2.multiply(im, _v, scale=1 / 255)
    if grain: n = (rng.standard_normal((H // 2, W // 2)) * grain).astype(np.int16); n = cv2.resize(n, (W, H), interpolation=cv2.INTER_LINEAR); im = np.clip(im.astype(np.int16) + n[..., None], 0, 255).astype(np.uint8)
    return im
