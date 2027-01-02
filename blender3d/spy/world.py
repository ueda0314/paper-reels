"""舞台の部品: 雨の夜の街・大画面・監視カメラ・車・通路・保管庫・屋上。外の素材は使わず、すべて計算で作る。1単位 = 1m"""
import math, os, random
import bpy, numpy as np
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFont
from lib import C, M, area, box, link, mesh, plain
from people import loft

HERE = os.path.dirname(os.path.abspath(__file__)); TEX = os.path.join(HERE, "out", "tex"); os.makedirs(TEX, exist_ok=True)
FONT = f"{HERE}/../../template/assets/fonts/NotoSansJP.ttf"


def font(sz, w=900): f = ImageFont.truetype(FONT, sz); f.set_variation_by_axes([w]); return f


def emit(name, col, power):
    k = M(name, Base_Color=(0, 0, 0), Emission_Color=col, Emission_Strength=power, Roughness=.4); return k.m


def m_image(path, power, rough=.3):
    k = M(os.path.basename(path), Base_Color=(.01, .01, .01), Roughness=rough); t = k.n("ShaderNodeTexImage"); t.image = bpy.data.images.load(path, check_existing=True); t.extension = "EXTEND"
    k.put(t, 0, k.n("ShaderNodeTexCoord").outputs["UV"]); k.set("Emission Color", t.outputs[0]); k.set("Emission Strength", power); return k.m


def quad(name, pts, mat, parent=None):
    """pts: 左下・右下・右上・左上"""
    o = mesh(name, pts, [(0, 1, 2, 3)], mat, parent=parent); u = o.data.uv_layers.new(name="u"); u.data.foreach_set("uv", [0, 0, 1, 0, 1, 1, 0, 1]); return o


class Geo:
    """たくさんの箱や板を1つのメッシュにまとめる"""
    def __init__(s): s.V, s.F, s.m = [], [], []

    def box(s, a, b, m):
        n = len(s.V); s.V += [(x, y, z) for x in (a[0], b[0]) for y in (a[1], b[1]) for z in (a[2], b[2])]
        s.F += [tuple(n + i for i in q) for q in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3))]; s.m += [m] * 6

    def face(s, pts, m): n = len(s.V); s.V += list(pts); s.F.append(tuple(range(n, n + len(pts)))); s.m.append(m)

    def tube(s, p, q, r, m, n=6):
        p, q = np.array(p, float), np.array(q, float); d = (q - p) / np.linalg.norm(q - p); u = np.cross(d, (0, 0, 1) if abs(d[2]) < .9 else (1, 0, 0)); u /= np.linalg.norm(u); w = np.cross(d, u); b = len(s.V)
        for c in (p, q): s.V += [tuple(c + r * (u * math.cos(2 * math.pi * i / n) + w * math.sin(2 * math.pi * i / n))) for i in range(n)]
        for i in range(n): s.F.append((b + i, b + (i + 1) % n, b + n + (i + 1) % n, b + n + i)); s.m.append(m)

    def make(s, name, mats):
        o = mesh(name, s.V, s.F)
        for m in mats: o.data.materials.append(m)
        o.data.polygons.foreach_set("material_index", s.m); return o


# ---------- 質感 ----------
def m_road(cross=(), lane=True, wet=.55):
    k = M("road"); s = k.n("ShaderNodeSeparateXYZ"); k.put(s, 0, k.co); X, Y = s.outputs[0], s.outputs[1]; m = k.math
    big = k.noise(.42, 5, .58); fine = k.noise(55, 3, .7); pud = k.ramp(big, [(wet - .10, 1.0), (wet + .03, 0.0)])
    paint = None
    def add(q): nonlocal paint; paint = q if paint is None else m("MAXIMUM", paint, q)
    for y0 in cross:
        inb = m("LESS_THAN", m("ABSOLUTE", m("SUBTRACT", Y, float(y0))), 1.9); st = m("LESS_THAN", m("FRACT", m("MULTIPLY", m("ADD", X, 100.23), 1 / .92)), .5); add(m("MULTIPLY", m("MULTIPLY", inb, st), m("LESS_THAN", m("ABSOLUTE", X), 4.7)))
    if lane:
        d = m("MULTIPLY", m("LESS_THAN", m("ABSOLUTE", X), .075), m("LESS_THAN", m("FRACT", m("MULTIPLY", m("ADD", Y, 100.0), .125)), .55)); add(d); add(m("LESS_THAN", m("ABSOLUTE", m("SUBTRACT", m("ABSOLUTE", X), 4.75)), .06))
        for y0 in cross: paint = m("MULTIPLY", paint, m("MAXIMUM", m("LESS_THAN", m("ABSOLUTE", m("SUBTRACT", Y, float(y0))), 1.9), m("GREATER_THAN", m("ABSOLUTE", m("SUBTRACT", Y, float(y0))), 3.2)))
    base = k.mix(k.noise(30, 4, .7), (.010, .011, .013), (.034, .035, .038))
    if paint is not None: base = k.mix(m("MULTIPLY", paint, k.ramp(k.noise(9, 6, .75), [(.36, .15), (.52, 1.0)])), base, (.27, .27, .26))
    k.set("Base Color", base); k.set("Roughness", k.mix(pud, k.ramp(fine, [(.3, .20), (.7, .38)]), (.025, .025, .025))); k.set("Specular IOR Level", .75)
    h = k.mix(pud, m("MULTIPLY", fine, 1.0), m("MULTIPLY", k.noise(9, 2, .5), .16)); k.bump(h, .35, .012); return k.m


def m_wall(col, name="wall"):
    k = M(name); g = k.noise(.7, 6, .65); r = k.n("ShaderNodeObjectInfo").outputs["Random"]; st = k.noise(1.0, 4, .6, vec=k.scale((2.5, 2.5, .12)))
    k.set("Base Color", k.mix(k.math("MULTIPLY", st, .8), k.mix(g, col, tuple(c * .55 for c in col)), (.02, .02, .022))); k.set("Roughness", k.ramp(g, [(.3, .35), (.7, .75)])); k.bump(k.noise(26, 3), .25, .01); return k.m


def m_window(p=2.2, lit=.34):
    """窓ごとに、消えている・暖色・寒色をランダムに決める"""
    k = M("win", Base_Color=(.012, .015, .02), Roughness=.07); r = k.n("ShaderNodeNewGeometry").outputs["Random Per Island"]
    on = k.math("LESS_THAN", k.math("FRACT", k.math("MULTIPLY", r, 7.13)), lit); br = k.math("ADD", .25, k.math("POWER", k.math("FRACT", k.math("MULTIPLY", r, 37.7)), 2.0))
    k.set("Emission Color", k.ramp(k.math("FRACT", k.math("MULTIPLY", r, 17.3)), [(0, (1, .55, .20)), (.45, (1, .72, .40)), (.62, (.62, .85, 1)), (.9, (.35, .75, 1)), (1, (.5, 1, .8))]))
    k.set("Emission Strength", k.math("MULTIPLY", k.math("MULTIPLY", on, br), k.math("MULTIPLY", k.ramp(k.noise(1.6, 3), [(.3, .35), (.65, 1.0)]), p))); return k.m


def shop_tex(i):
    p = f"{TEX}/shop{i}.png"
    if not os.path.exists(p):
        r = random.Random(i); W, H = 512, 256; c = r.choice([(255, 214, 160), (255, 190, 120), (200, 230, 255), (255, 235, 210)]); im = Image.new("RGB", (W, H), tuple(int(v * .75) for v in c)); d = ImageDraw.Draw(im)
        for y in range(60, H, 46):  # 棚
            x = 8
            while x < W - 20:
                w = r.randint(8, 26); h = r.randint(14, 36); q = r.choice([(190, 50, 40), (40, 90, 150), (230, 200, 90), (60, 120, 70), (240, 240, 235), (90, 60, 50)]); d.rectangle((x, y + 40 - h, x + w, y + 40), fill=tuple(int(v * r.uniform(.4, .9)) for v in q)); x += w + r.randint(2, 10)
            d.rectangle((0, y + 40, W, y + 45), fill=tuple(int(v * .35) for v in c))
        for x in range(0, W, 128): d.rectangle((x, 0, x + 7, H), fill=(20, 20, 22)); d.rectangle((x + 34, 8, x + 94, 16), fill=(255, 255, 255))
        im.save(p)
    return p


SIGNS = [("酒場", (255, 70, 40), 0), ("喫茶夜更", (255, 176, 60), 1), ("麺", (255, 236, 200), 2), ("ホテル", (90, 200, 255), 0), ("カラオケ", (255, 60, 150), 1), ("薬", (60, 255, 150), 2), ("質", (255, 206, 40), 0), ("占い", (190, 110, 255), 0), ("寿司", (255, 90, 60), 2), ("駐車場", (90, 160, 255), 1), ("雀荘", (90, 255, 170), 0), ("古書", (255, 220, 170), 1), ("二十四時", (255, 60, 60), 0), ("中華", (255, 190, 40), 2)]
def sign_tex(i, vert=True):
    t, c, st = SIGNS[i % len(SIGNS)]; p = f"{TEX}/sign{i % len(SIGNS)}_{int(vert)}.png"
    if not os.path.exists(p):
        n = len(t); s = 150; S = (s + 40, n * s + 50) if vert else (n * s + 60, s + 40); bg = {0: (6, 5, 9), 1: tuple(v // 5 for v in c), 2: c}[st]; fg = {0: c, 1: (255, 250, 235), 2: (20, 10, 10)}[st]
        im = Image.new("RGB", S, bg); d = ImageDraw.Draw(im); f = font(int(s * .86))
        for j, ch in enumerate(t):
            xy = (S[0] / 2, 25 + s * (j + .5)) if vert else (30 + s * (j + .5), S[1] / 2)
            if ch == "ー" and vert: d.line((xy[0], xy[1] - 50, xy[0], xy[1] + 50), fill=fg, width=16)
            else: d.text(xy, ch, fg, f, anchor="mm")
        d.rectangle((5, 5, S[0] - 6, S[1] - 6), outline=c if st != 2 else (30, 20, 20), width=6); im.save(p)
    return p, Image.open(p).size


# ---------- 街 ----------
WALLS = [(.10, .09, .085), (.13, .10, .08), (.075, .085, .10), (.14, .13, .12), (.09, .06, .05)]
def building(side, y0, y1, h, seed, shop=True, X=8.5):
    """side: -1 左 / 1 右。通りに面した壁に、窓・配管・室外機・看板をつける"""
    r = random.Random(seed); g = Geo(); x = lambda d: side * (X + d); lo = 3.6 if shop else .0
    def bx(d0, d1, a0, a1, z0, z1, m): g.box((min(x(d0), x(d1)), a0, z0), (max(x(d0), x(d1)), a1, z1), m)
    bx(.0, 10, y0, y1, lo, h, 0); L = y1 - y0; nw = max(2, int(L / 1.9)); w = L / nw; fl = 3.1; z = lo + .5
    while z + 2 < h:
        for i in range(nw):
            a = y0 + (i + .5) * w; ww = w * .36; q = [(x(-.012), a - ww, z + .5), (x(-.012), a + ww, z + .5), (x(-.012), a + ww, z + 2.05), (x(-.012), a - ww, z + 2.05)]; g.face(q if side < 0 else q[::-1], 1)
            bx(-.07, 0, a - ww - .06, a + ww + .06, z + .40, z + .50, 2); bx(-.05, 0, a - .025, a + .025, z + .5, z + 2.05, 2)
            for e in (-1, 1): bx(-.07, 0, a + e * (ww + .03) - .03, a + e * (ww + .03) + .03, z + .5, z + 2.1, 2)
            if r.random() < .28: bx(-.42, 0, a - .38, a + .38, z - .12, z + .42, 3)
        if r.random() < .45: bx(-.12, 0, y0, y1, z + 2.35, z + 2.5, 2)
        z += fl
    for _ in range(3): a = r.uniform(y0 + .3, y1 - .3); g.tube((x(-.10), a, .3 if not shop else lo), (x(-.10), a, h), .05, 2)
    bx(-.25, .3, y0, y1, h - .1, h + .5, 2)
    if shop:
        bx(1.8, 10, y0, y1, 0, lo, 0); n = max(1, round(L / 5)); s = L / n
        for i in range(n):
            a, b = y0 + i * s, y0 + (i + 1) * s; bx(-.05, 1.8, a - .12, a + .12, 0, lo, 0)
            if r.random() < .82:
                q = [(x(1.7), a, .3), (x(1.7), b, .3), (x(1.7), b, 2.9), (x(1.7), a, 2.9)]; quad("shop", q if side < 0 else [q[1], q[0], q[3], q[2]], m_image(shop_tex(r.randint(0, 5)), r.uniform(2.2, 4.5)))
                j = r.randrange(len(SIGNS)); p, S = sign_tex(j, False); hh = .72; wl = min(s * .8, hh * S[0] / S[1]); c = (a + b) / 2; q = [(x(-.16), c - wl / 2, 2.86), (x(-.16), c + wl / 2, 2.86), (x(-.16), c + wl / 2, 2.86 + hh), (x(-.16), c - wl / 2, 2.86 + hh)]
                quad("s", q if side < 0 else [q[1], q[0], q[3], q[2]], m_image(p, r.uniform(2, 4)))
            else: bx(.1, .2, a, b, 0, 2.9, 2)
            bx(-.14, 0, a, b, 2.8, 3.62, 2)
            if r.random() < .5: V = [(x(0), a + .2, 2.95), (x(0), b - .2, 2.95), (x(-1.1), b - .2, 2.6), (x(-1.1), a + .2, 2.6)]; g.face(V, 4)
    # 縦の看板（通りにつき出す）
    for i in range(r.choice([1, 2, 2])):
        j = r.randrange(len(SIGNS)); p, S = sign_tex(j, True); wd = r.uniform(.75, 1.15); hh = wd * S[1] / S[0]; a = r.uniform(y0 + .8, y1 - .8); z0 = r.uniform(4.0, max(4.2, min(h - hh - 1, 9))); d0, d1 = -.25 - wd, -.25; m = m_image(p, r.uniform(3, 6.5))
        bx(d0, d1, a - .10, a + .10, z0, z0 + hh, 2); xs = sorted((x(d0), x(d1)))
        quad("v", [(xs[0], a - .105, z0), (xs[1], a - .105, z0), (xs[1], a - .105, z0 + hh), (xs[0], a - .105, z0 + hh)], m); quad("v", [(xs[1], a + .105, z0), (xs[0], a + .105, z0), (xs[0], a + .105, z0 + hh), (xs[1], a + .105, z0 + hh)], m)
    o = g.make("bld", [m_wall(r.choice(WALLS)), WIN(), plain("frame", (.03, .032, .036), .4, .6), plain("ac", (.30, .30, .29), .5), plain("awn", r.choice([(.12, .02, .02), (.02, .06, .05), (.05, .05, .06)]), .6)]); return o


_w = {}
def WIN():
    if "w" not in _w: _w["w"] = m_window()
    return _w["w"]


def street(y0=-90, y1=36, cross=(0,), seed=3, wet=.55, dens=1.0, X=8.5):
    r = random.Random(seed); mesh("road", [(-60, y0 - 40, 0), (60, y0 - 40, 0), (60, y1 + 30, 0), (-60, y1 + 30, 0)], [(0, 1, 2, 3)], m_road(cross, wet=wet))
    pv = M("pave"); pv.set("Base Color", pv.mix(pv.noise(6, 5), (.045, .045, .048), (.10, .098, .092))); pv.set("Roughness", pv.ramp(pv.noise(1.2, 4), [(.4, .10), (.6, .45)])); pv.bump(pv.voro(3.3, feature="DISTANCE_TO_EDGE"), .15, .01)
    for s in (-1, 1): box("sw", (X - 5.0, y1 - y0 + 40, .15), (s * (X + 5.0) / 2, (y0 + y1) / 2, .075), pv.m, .02); 
    for s in (-1, 1):
        y = y0; i = 0
        while y < y1 - 2:
            L = r.uniform(7, 13); building(s, y, min(y + L, y1), r.choice([13, 17, 20, 24, 29]), seed * 100 + i + (50 if s > 0 else 0), X=X); y += L + (r.uniform(1.0, 2.0) if r.random() < .3 else 0); i += 1
    # 電線・街灯
    g = Geo(); pole = plain("pole", (.05, .05, .055), .4, .7)
    for y in np.arange(y0 + 6, y1 - 3, 14):
        for s in (-1, 1):
            yy = y + (s * 3); xx = s * 5.5; g.tube((xx, yy, 0), (xx, yy, 6.2), .07, 0, 10); g.tube((xx, yy, 6.15), (xx - s * 1.6, yy, 6.35), .045, 0); hx = xx - s * 1.6; g.box((hx - .32, yy - .10, 6.28), (hx + .32, yy + .10, 6.38), 0); g.box((hx - .28, yy - .08, 6.255), (hx + .28, yy + .08, 6.28), 1)
        for q in range(3):
            a, b = np.array((-X, y + r.uniform(-4, 4), r.uniform(6.5, 10))), np.array((X, y + r.uniform(-4, 4), r.uniform(6.5, 10))); P = [a + (b - a) * u - np.array((0, 0, 1.0)) * 4 * .8 * u * (1 - u) for u in np.linspace(0, 1, 9)]
            for p1, p2 in zip(P, P[1:]): g.tube(p1, p2, .018, 0, 4)
    g.make("poles", [pole, emit("lamp", (1, .80, .55), 60)])
    return r


def screen(y=36, w=17, h=10.5, z=7.5, states=(), power=5):
    """突きあたりのビルと大画面。states: [(画像, 出るコマ)]"""
    g = Geo(); g.box((-30, y + .3, 0), (30, y + 14, 34), 0); g.box((-w / 2 - .4, y - .2, z - .4), (w / 2 + .4, y + .3, z + h + .4), 1); r = random.Random(5)
    for i in range(-14, 15):
        for j in range(9):
            zz = 4.2 + j * 3.2; xx = i * 2.0
            if abs(xx) < w / 2 + 1.2 and z - 2 < zz < z + h + .6: continue
            g.face([(xx + .75, y + .29, zz), (xx - .75, y + .29, zz), (xx - .75, y + .29, zz + 1.9), (xx + .75, y + .29, zz + 1.9)][::-1], 2)
    g.make("end", [m_wall((.09, .09, .10)), plain("fr", (.02, .02, .022), .4), WIN()])
    for i in range(6): xx = -22 + i * 8; quad("s", [(xx, y + .2, .3), (xx + 6.5, y + .2, .3), (xx + 6.5, y + .2, 3.2), (xx, y + .2, 3.2)], m_image(shop_tex(i), 3))
    out = []
    for i, (p, f) in enumerate(states):
        o = quad("scr", [(-w / 2, y - .25, z), (w / 2, y - .25, z), (w / 2, y - .25, z + h), (-w / 2, y - .25, z + h)], m_image(p, power)); f1 = states[i + 1][1] if i + 1 < len(states) else 10 ** 6; out.append(o)
        for fr, hid in ((-10, f > -5), (f, False), (f1, True)):
            o.hide_render = hid; o.keyframe_insert("hide_render", frame=fr)
    return out


def clock_tex(t, alert=False, sub=""):
    p = f"{TEX}/clk_{t.replace(':', '')}_{int(alert)}.png"; W, H = 1360, 840; im = Image.new("RGB", (W, H), (70, 2, 4) if alert else (3, 14, 26)); d = ImageDraw.Draw(im); c = (255, 60, 40) if alert else (190, 235, 255)
    for y in range(0, H, 8): d.line((0, y, W, y), fill=(95, 5, 6) if alert else (5, 24, 40), width=2)
    f = font(270, 700); x = W / 2 - 4 * 150
    for ch in t: wd = 82 if ch == ":" else 172; d.text((x + wd / 2, H / 2 - 10), ch, c, f, anchor="mm"); x += wd + 2
    if alert:
        d.rectangle((0, 40, W, 170), fill=(255, 50, 30)); d.text((W / 2, 105), "侵入者 逃走中", (30, 0, 0), font(110), anchor="mm"); d.rectangle((0, H - 170, W, H - 40), fill=(255, 50, 30)); d.text((W / 2, H - 105), sub or "全員で確保せよ", (30, 0, 0), font(104), anchor="mm")
    else: d.text((W / 2, 150), "現在時刻", (90, 150, 180), font(74, 700), anchor="mm"); d.rectangle((80, H - 190, W - 80, H - 184), fill=(60, 120, 150)); d.text((W / 2, H - 120), sub or "市内監視カメラ 正常", (90, 150, 180), font(66, 700), anchor="mm")
    im.save(p); return p


def umbrella(par, col=(.01, .01, .012), clear=False, h=2.12, off=(.12, .16)):
    n = 8; V = [(0, 0, .0)]; F = []; R = .56
    for l in range(1, 7):
        a = l / 6 * 1.12
        for i in range(n * 4): t = 2 * math.pi * i / (n * 4); sc = 1 - .05 * abs(math.sin(t * n / 2)) ** .6 * (0 if l < 2 else 1) * -1; q = R * math.sin(a) / math.sin(1.12) * (1 - .07 * (abs(math.sin(t * n / 2)) * l / 6)); V.append((q * math.cos(t), q * math.sin(t), -(1 - math.cos(a)) * .42))
    m = n * 4; F += [(0, 1 + i, 1 + (i + 1) % m) for i in range(m)] + [(1 + l * m + i, 1 + (l + 1) * m + i, 1 + (l + 1) * m + (i + 1) % m, 1 + l * m + (i + 1) % m) for l in range(5) for i in range(m)]
    mat = M("umb", Base_Color=(.75, .8, .85), Roughness=.12, Alpha=.28).m if clear else plain("umb", col, .32, Coat_Weight=.4, Coat_Roughness=.12); e = link(bpy.data.objects.new("umbr", None), par); o = mesh("um", V, F, mat, True, e); g = Geo(); g.tube((0, 0, -1.0), (0, 0, .06), .008, 0)
    for i in range(n): t = 2 * math.pi * i / n; g.tube((0, 0, -.01), (R * .97 * math.cos(t), R * .97 * math.sin(t), -.24), .004, 0, 4)
    k = g.make("st", [plain("stl", (.3, .3, .32), .25, 1.0)]); k.parent = e; e.location = (off[0], off[1], h); return e


# ---------- 監視カメラ ----------
def cctv(loc, yaw=0.0):
    """レンズは -Y 向き。返り値: (首ふりの親, 赤いランプの質感)"""
    base = link(bpy.data.objects.new("cc", None)); base.location = loc; base.rotation_euler = (0, 0, yaw); wh = M("cw", Roughness=.35, Coat_Weight=.4); wh.set("Base Color", wh.mix(wh.ramp(wh.noise(14, 6, .7), [(.45, 0.0), (.7, 1.0)]), (.46, .47, .48), (.17, .15, .13))); dk = plain("cd", (.012, .012, .014), .3)
    e = link(bpy.data.objects.new("head", None), base)
    box("b", (.16, .40, .15), (0, 0, 0), wh.m, .02, e, 4); box("hood", (.19, .50, .014), (0, -.05, .088), wh.m, .005, e); 
    for s in (-1, 1): box("hs", (.010, .46, .05), (s * .092, -.05, .066), wh.m, .003, e)
    box("f", (.138, .02, .128), (0, -.202, 0), dk, .012, e)
    def cyl(r0, r1, y0, y1, mat, x=0, z=0, n=40): V = [(x + r * math.cos(2 * math.pi * i / n), y, z + r * math.sin(2 * math.pi * i / n)) for r, y in ((r0, y0), (r1, y1)) for i in range(n)]; return mesh("c", V, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))], mat, True, e)
    cyl(.050, .050, -.24, -.20, plain("ring", (.03, .03, .032), .25, .8)); cyl(.040, .040, -.2405, -.21, dk)
    ln = M("lens", Base_Color=(.004, .006, .012), Roughness=.03, Coat_Weight=1.0, Specular_Tint=(.5, .4, 1)); V, F = loft([(-.262, 0, 0, .004, .004), (-.258, 0, 0, .018, .018), (-.250, 0, 0, .030, .030), (-.240, 0, 0, .037, .037)], 10, "y"); mesh("l", V, F, ln.m, True, e)
    led = M("led", Base_Color=(.05, .002, .002), Emission_Color=(1, .03, .01), Emission_Strength=40); cyl(.0075, .006, -.222, -.21, led.m, .046, -.048, 16)
    for i in range(10): a = 2 * math.pi * i / 10; cyl(.0045, .0045, -.214, -.21, plain("ir", (.10, .01, .02), .1), .055 * math.cos(a), .055 * math.sin(a) * .98, 10)
    g = Geo(); g.tube((0, .05, -.075), (0, .05, -.18), .022, 0, 12); g.tube((0, .05, -.18), (0, .55, -.22), .022, 0, 12); g.tube((0, .60, -5), (0, .60, 1.6), .06, 0, 16); k = g.make("arm", [plain("am", (.10, .10, .11), .4, .6)]); k.parent = base; return e, led.b


# ---------- 車 ----------
def car(name="car", col=(.006, .006, .008), beam=9000, tail=14, head=True):
    """前は +Y"""
    e = link(bpy.data.objects.new(name, None)); paint = M("paint", Base_Color=col, Roughness=.22, Metallic=.3, Coat_Weight=1.0, Coat_Roughness=.03).m; dk = plain("ck", (.006, .006, .007), .5); gl = plain("cg", (.004, .005, .007), .04, Coat_Weight=1.0); rim = plain("rim", (.25, .25, .27), .25, 1.0); ty = plain("ty", (.012, .012, .012), .7)
    V, F = loft([(-2.36, 0, .62, .72, .16), (-2.30, 0, .62, .84, .26), (-2.0, 0, .62, .91, .33), (-1.0, 0, .60, .93, .36), (.4, 0, .59, .93, .35), (1.2, 0, .57, .92, .33), (1.9, 0, .54, .90, .27), (2.28, 0, .51, .82, .20), (2.40, 0, .50, .66, .13)], 60, "y", 4.2, 56); mesh("b", V, F, paint, True, e)
    V, F = loft([(-1.95, 0, .90, .66, .05), (-1.55, 0, 1.02, .70, .24), (-.9, 0, 1.08, .71, .36), (-.2, 0, 1.09, .71, .38), (.3, 0, 1.05, .71, .33), (.8, 0, .95, .72, .17), (1.12, 0, .87, .70, .04)], 40, "y", 3.4, 48); mesh("g", V, F, gl, True, e); V = np.array(V) * (.93, 1, 1); V[:, 2] += .022; V = V[:]; keep = [f for f in F if V[list(f)][:, 2].min() > 1.33]; mesh("rf", V, keep, paint, True, e)
    for x in (-1, 1):
        for y in (-1.42, 1.42):
            for r0, w, m, o in ((.38, .235, ty, 0), (.265, .245, rim, .001), (.05, .252, dk, .002)):
                n = 36; q = [(x * (.80 + s * w / 2), y + r0 * math.cos(2 * math.pi * i / n), .345 + (r0 if r0 < .34 else .345) * math.sin(2 * math.pi * i / n)) for s in (-1, 1) for i in range(n)]; mesh("w", q, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))], m, False, e)
        box("mr", (.20, .10, .13), (x * .98, .62, .98), paint, .03, e); box("hl", (.36, .10, .055), (x * .54, 2.325, .60), emit("hl", (.85, .93, 1), 45 if head else 0), .015, e).rotation_euler = (0, 0, -x * .28)
        if head and beam:
            l = bpy.data.lights.new("sp", "SPOT"); l.energy = beam; l.spot_size = .75; l.spot_blend = .6; l.shadow_soft_size = .07; l.color = (.85, .93, 1); o = link(bpy.data.objects.new("sp", l), e); o.location = (x * .56, 2.46, .60); o.rotation_euler = (math.radians(87), 0, 0)
    box("tl", (1.55, .05, .045), (0, -2.355, .73), emit("tl", (1, .02, .01), tail), .01, e); box("pl", (.36, .02, .17), (0, -2.37, .52), plain("pl", (.5, .5, .48), .5), .005, e); box("gr", (1.0, .05, .16), (0, 2.385, .45), dk, .02, e); box("un", (1.6, 4.0, .2), (0, 0, .26), dk, .02, e); return e


# ---------- 水しぶき ----------
def splash(at, f0, n=46, speed=2.3, spread=1.0, size=.011, dirv=(0, 0), seed=1, slow=1.0, life=16):
    rng = random.Random(seed); m = M("drop", Base_Color=(1, 1, 1), Roughness=.02, IOR=1.33, Transmission_Weight=.85, Emission_Color=(.7, .85, 1), Emission_Strength=.06).m; V, F = loft([(-1, 0, 0, .05, .05), (-.7, 0, 0, .72, .72), (0, 0, 0, 1, 1), (.7, 0, 0, .72, .72), (1, 0, 0, .05, .05)], 7, seg=8); src = None
    for i in range(n):
        if src is None: o = src = mesh("dr", V, F, m, True)
        else: o = link(bpy.data.objects.new("dr", src.data))
        a = rng.uniform(0, 2 * math.pi); s = speed * rng.uniform(.35, 1); el = rng.uniform(.35, 1.35); v = Vector((math.cos(a) * math.cos(el) * s * spread + dirv[0] * rng.uniform(.3, 1), math.sin(a) * math.cos(el) * s * spread + dirv[1] * rng.uniform(.3, 1), math.sin(el) * s)); r = size * rng.uniform(.35, 1.25) * (1 + rng.random() ** 6 * 1.5)
        o.scale = (0, 0, 0); o.keyframe_insert("scale", frame=f0 - 1); o.scale = (r, r, r * rng.uniform(1, 1.8)); o.keyframe_insert("scale", frame=f0)
        for f in range(f0 - 1, f0 + life + 1): t = max(0, f - f0) / 24 * slow; o.location = Vector(at) + v * t + Vector((0, 0, -4.9 * t * t)); o.location.z = max(o.location.z, -.05); o.keyframe_insert("location", frame=f)
