"""前半の舞台: ギラついた夜の街と、追ってくるもの（お金・時間・学歴・外見・ステータス）、光、カエル。街の作りは予告編『消えた60秒』の world.py から。1単位 = 1m"""
import math, os, random
import bpy, numpy as np
from mathutils import Matrix, Vector
from PIL import Image, ImageDraw, ImageFont
from lib import C, M, area, box, link, mesh, plain
from people import loft

HERE = os.path.dirname(os.path.abspath(__file__)); TEX = os.path.join(HERE, "out", "tex"); os.makedirs(TEX, exist_ok=True)
FONT = f"{HERE}/../../template/assets/fonts/NotoSansJP.ttf"; MARU = f"{HERE}/fonts/ZenMaruGothic-Black.ttf"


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


def m_window(p=2.2, lit=.55):
    """窓ごとに、消えている・暖色・寒色をランダムに決める"""
    k = M("win", Base_Color=(.012, .015, .02), Roughness=.07); r = k.n("ShaderNodeNewGeometry").outputs["Random Per Island"]
    on = k.math("LESS_THAN", k.math("FRACT", k.math("MULTIPLY", r, 7.13)), lit); br = k.math("ADD", .25, k.math("POWER", k.math("FRACT", k.math("MULTIPLY", r, 37.7)), 2.0))
    k.set("Emission Color", k.ramp(k.math("FRACT", k.math("MULTIPLY", r, 17.3)), [(0, (1, .50, .12)), (.5, (1, .68, .25)), (.75, (1, .82, .5)), (.9, (1, .25, .5)), (1, (.8, .4, 1))]))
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


GD, PK, WH, RD = (255, 190, 40), (255, 50, 140), (255, 240, 210), (255, 60, 40)
SIGNS = [("年収", GD, 0), ("成功", RD, 2), ("勝ち組", GD, 2), ("限定", PK, 1), ("高級", GD, 0), ("一位", RD, 0), ("映え", PK, 0), ("合格", WH, 2), ("即決", RD, 1), ("特別", (190, 90, 255), 0), ("出世", GD, 1), ("最新", (255, 120, 40), 0), ("残高", GD, 0), ("上級", PK, 2)]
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
            L = r.uniform(7, 13); building(s, y, min(y + L, y1), r.choice([26, 32, 38, 44, 52]), seed * 100 + i + (50 if s > 0 else 0), X=X); y += L + (r.uniform(1.0, 2.0) if r.random() < .3 else 0); i += 1
    # 電線・街灯
    g = Geo(); pole = plain("pole", (.05, .05, .055), .4, .7)
    for y in np.arange(y0 + 6, y1 - 3, 14):
        for s in (-1, 1):
            yy = y + (s * 3); xx = s * 5.5; g.tube((xx, yy, 0), (xx, yy, 6.2), .07, 0, 10); g.tube((xx, yy, 6.15), (xx - s * 1.6, yy, 6.35), .045, 0); hx = xx - s * 1.6; g.box((hx - .32, yy - .10, 6.28), (hx + .32, yy + .10, 6.38), 0); g.box((hx - .28, yy - .08, 6.255), (hx + .28, yy + .08, 6.28), 1)
        for q in range(0):
            a, b = np.array((-X, y + r.uniform(-4, 4), r.uniform(6.5, 10))), np.array((X, y + r.uniform(-4, 4), r.uniform(6.5, 10))); P = [a + (b - a) * u - np.array((0, 0, 1.0)) * 4 * .8 * u * (1 - u) for u in np.linspace(0, 1, 9)]
            for p1, p2 in zip(P, P[1:]): g.tube(p1, p2, .018, 0, 4)
    g.make("poles", [pole, emit("lamp", (1, .80, .55), 60)])
    return r


# ---------- 追ってくるもの ----------
_c = {}
def once(k, fn):
    if k not in _c: _c[k] = fn()
    return _c[k]


def inst(ob_mesh, name="i", parent=None): return link(bpy.data.objects.new(name, ob_mesh), parent)
def gold(): return once("gold", lambda: M("gold", Base_Color=(1.0, .60, .13), Metallic=1.0, Roughness=.20, Emission_Color=(1, .5, .08), Emission_Strength=.10).m)
def navy(): return once("navy", lambda: M("navy", Base_Color=(.022, .030, .11), Roughness=.55, Sheen_Weight=.4).m)


def glyph(t, size, depth, mat):
    """文字を立体に"""
    c = bpy.data.curves.new("g", "FONT"); c.body = t; c.font = bpy.data.fonts.load(MARU, check_existing=True); c.size = size; c.extrude = depth; c.align_x = "CENTER"; c.align_y = "CENTER"; c.bevel_depth = depth * .25; o = link(bpy.data.objects.new("g", c)); dg = C.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); me.materials.clear(); me.materials.append(mat); return me


def merge(parts):
    """[(mesh または (V, F, 質感番号), 行列 or None)] を1つのメッシュに。質感は mats の番号"""
    V, F, m = [], [], []
    for (v, f, k), X in parts:
        n = len(V); v = np.asarray(v, float)
        if X is not None: v = v @ np.array(X.to_3x3()).T + np.array(X.translation)
        V += v.tolist(); F += [tuple(i + n for i in q) for q in f]; m += [k] * len(f)
    return V, F, m


def solid(name, parts, mats, smooth=True):
    V, F, m = merge(parts); me = bpy.data.meshes.new(name); me.from_pydata(V, [], F)
    for q in mats: me.materials.append(q)
    me.polygons.foreach_set("material_index", m); me.polygons.foreach_set("use_smooth", [smooth] * len(F)); me.update()
    if smooth: me.set_sharp_from_angle(angle=.6)
    return me


def geo(me, k): return [tuple(v.co) for v in me.vertices], [tuple(p.vertices) for p in me.polygons], k
RY = lambda a: Matrix.Rotation(a, 4, "Y")
def coin_mesh():
    """半径1。面は ±X"""
    def f():
        rim_ = [(-.10, 0, 0, .95, .95), (-.095, 0, 0, 1, 1), (.095, 0, 0, 1, 1), (.10, 0, 0, .95, .95)]; V, F = loft(rim_, 6, seg=56); P = [((V, F[:-2], 0), None)]
        for s in (-1, 1): v, q = loft([(0, 0, 0, .95, .95), (.02, 0, 0, .86, .86), (.021, 0, 0, .83, .83)], 5, seg=56); P.append((([(x, y, s * (.10 + z - .0)) for x, y, z in v], q[:-2] , 0), None)); n = 56; P.append((([(.83 * math.cos(2 * math.pi * i / n), .83 * math.sin(2 * math.pi * i / n), s * .075) for i in range(n)], [tuple(range(n))[::s]], 0), None))
        T_ = lambda p, q, w: (lambda d, L: (boxp((-w, -L / 2, -.05), (w, L / 2, .05), 1), Matrix.Translation(((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0)) @ Matrix.Rotation(-math.atan2(d[0], d[1]), 4, "Z")))((q[0] - p[0], q[1] - p[1]), math.hypot(q[0] - p[0], q[1] - p[1]))
        yen = [T_((0, .03), (-.36, .58), .085), T_((0, .03), (.36, .58), .085), T_((0, .12), (0, -.58), .085), T_((-.34, -.04), (.34, -.04), .06), T_((-.34, -.27), (.34, -.27), .06)] 
        for p_, m_ in yen: P += [(p_, Matrix.Translation((0, 0, .09)) @ m_), (p_, Matrix.Translation((0, 0, -.09)) @ RY(math.pi) @ m_)]
        X = RY(math.pi / 2) @ Matrix.Rotation(math.pi / 2, 4, "Z")
        return solid("coin", [(p, X @ (m or Matrix())) for p, m in P], [gold(), M("gold2", Base_Color=(.80, .36, .05), Metallic=1.0, Roughness=.28).m])
    return once("coin", f)


def bill_mesh():
    def f():
        p = f"{TEX}/bill.png"; im = Image.new("RGB", (512, 236), (232, 214, 160)); d = ImageDraw.Draw(im); d.rectangle((14, 14, 497, 221), outline=(120, 90, 40), width=8); d.ellipse((186, 48, 326, 188), outline=(120, 90, 40), width=6); d.text((256, 112), "¥", (120, 80, 30), ImageFont.truetype(MARU, 110), anchor="mm"); im.save(p)
        me = bpy.data.meshes.new("bill"); V = [(x * .40, y * .185, .05 * math.sin(x * 2.6)) for x in np.linspace(-1, 1, 9) for y in (-1, 1)]; me.from_pydata(V, [], [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(8)]); u = me.uv_layers.new(name="u"); u.data.foreach_set("uv", [c for q in me.polygons for i in q.vertices for c in ((V[i][0] / .8 + .5), (V[i][1] / .37 + .5))]); me.materials.append(m_paper(p)); me.update(); return me
    return once("bill", f)


def m_paper(path, glow=.03):
    k = M(os.path.basename(path), Roughness=.7); t = k.n("ShaderNodeTexImage"); t.image = bpy.data.images.load(path, check_existing=True); k.put(t, 0, k.n("ShaderNodeTexCoord").outputs["UV"]); k.set("Base Color", k.mix(.52, t.outputs[0], (.05, .04, .04))); k.set("Emission Color", t.outputs[0]); k.set("Emission Strength", glow); return k.m


SHEETS = ["不合格", "E判定", "偏差値", "再試験", "順位"]
def sheet_mesh(i):
    def f():
        p = f"{TEX}/sheet{i}.png"; im = Image.new("RGB", (420, 594), (246, 244, 238)); d = ImageDraw.Draw(im)
        for y in range(250, 560, 34): d.line((40, y, 380, y), fill=(170, 175, 190), width=5)
        d.text((210, 135), SHEETS[i], (215, 30, 30), ImageFont.truetype(MARU, 108), anchor="mm"); d.rectangle((24, 54, 396, 214), outline=(215, 30, 30), width=9); im.save(p)
        me = bpy.data.meshes.new("sheet"); V = [(x * .36, y * .51, .05 * math.sin(y * 2.4 + x)) for y in np.linspace(-1, 1, 9) for x in (-1, 1)]; me.from_pydata(V, [], [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(8)]); u = me.uv_layers.new(name="u"); u.data.foreach_set("uv", [c for q in me.polygons for j in q.vertices for c in (V[j][0] / .72 + .5, V[j][1] / 1.02 + .5)]); me.materials.append(m_paper(p, .04)); me.update(); return me
    return once(f"sheet{i}", f)


def boxp(a, b, k):
    g = Geo(); g.box(a, b, k); return (g.V, g.F, k)


def cap_mesh():
    """角帽。幅2"""
    def f():
        P = [(boxp((-1, -1, .50), (1, 1, .57), 0), None), (boxp((-1.02, -1.02, .495), (1.02, -.97, .575), 1), None), (boxp((-1.02, .97, .495), (1.02, 1.02, .575), 1), None), (boxp((-1.02, -1, .495), (-.97, 1, .575), 1), None), (boxp((.97, -1, .495), (1.02, 1, .575), 1), None)]
        V, F = loft([(0, 0, 0, .62, .62), (.05, 0, 0, .64, .64), (.5, 0, 0, .56, .56)], 10, seg=40); P.append(((V, F[:-2], 0), None)); V, F = loft([(.57, 0, 0, .10, .10), (.62, 0, 0, .09, .09), (.65, 0, 0, .02, .02)], 6, seg=16); P.append(((V, F, 1), None))
        g = Geo(); g.tube((0, 0, .60), (.98, .3, .60), .025, 0, 8); g.tube((.98, .3, .60), (1.06, .32, -.05), .03, 0, 8); g.tube((1.06, .32, -.05), (1.07, .33, -.50), .085, 0, 10); P.append(((g.V, g.F, 1), None)); return solid("cap", P, [navy(), gold()])
    return once("cap", f)


def clock(r=1.0, parent=None):
    """面は +Y（追いかける向き）。返り値: (親, 長い針, 短い針)"""
    fc = once("cface", lambda: M("cface", Base_Color=(.50, .46, .38), Roughness=.35, Emission_Color=(1, .74, .42), Emission_Strength=.22).m); bk = once("cblk", lambda: plain("cblk", (.02, .018, .02), .35)); rd = once("cred", lambda: M("cred", Base_Color=(.7, .02, .02), Emission_Color=(1, .05, .03), Emission_Strength=.8).m)
    def f():
        V, F = loft([(-.16, 0, 0, .96, .96), (-.12, 0, 0, 1.06, 1.06), (.10, 0, 0, 1.08, 1.08), (.15, 0, 0, 1.02, 1.02), (.10, 0, 0.0, .94, .94)][:4], 12, seg=64); P = [((V, F[:-2], 0), None)]; n = 64
        for z, k, q in ((.115, 1, .99), (-.16, 0, .96)): P.append((([(q * math.cos(2 * math.pi * i / n), q * math.sin(2 * math.pi * i / n), z) for i in range(n)], [tuple(range(n))], k), None))
        for i in range(12): a = i * math.pi / 6; g = geo(glyph(str(i or 12), .30, .012, bk), 2); P.append((g, Matrix.Translation((.74 * math.sin(a), .74 * math.cos(a), .13))))
        for i in range(60):
            if i % 5: a = i * math.pi / 30; P.append((boxp((-.008, .90, .118), (.008, .95, .13), 2), Matrix.Rotation(-a, 4, "Z")))
        for s in (-1, 1):
            V, F = loft([(-.16, 0, 0, .30, .30), (-.05, 0, 0, .29, .29), (.10, 0, 0, .17, .17), (.16, 0, 0, .02, .02)], 10, seg=28); P.append(((V, F, 0), Matrix.Rotation(-s * .55, 4, "Z") @ Matrix.Translation((0, 1.20, 0)) @ Matrix.Rotation(-math.pi / 2, 4, "X")))
        return solid("clock", P, [gold(), fc, bk])
    X = Matrix.Rotation(-math.pi / 2, 4, "X") @ Matrix.Rotation(math.pi, 4, "Z")  # 面 +Z を +Y へ
    e = link(bpy.data.objects.new("clk", None), parent); e.scale = (r,) * 3; q = link(bpy.data.objects.new("ci", None), e); q.matrix_local = X; inst(once("clock", f), "cb", q); H = []
    for nm, L, w, z in (("cm", .80, .030, .16), ("ch", .52, .045, .145)):
        me = once(nm, lambda: solid(nm, [(boxp((-w, -.14, 0), (w, L * .86, .012), 0), None), (([(-w * 2, L * .84, 0), (w * 2, L * .84, 0), (0, L, 0), (-w * 2, L * .84, .012), (w * 2, L * .84, .012), (0, L, .012)], [(3, 4, 5), (0, 2, 1), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)], 0), None)], [bk if nm == "ch" else rd], False)); h = inst(me, nm, q); h.location = (0, 0, z); H.append(h)
    return e, H[0], H[1]


def trophy_mesh():
    """高さ約2。底が z=0"""
    def f():
        V, F = loft([(.36, 0, 0, .30, .30), (.42, 0, 0, .26, .26), (.52, 0, 0, .09, .09), (.70, 0, 0, .075, .075), (.78, 0, 0, .13, .13), (.84, 0, 0, .10, .10), (.98, 0, 0, .34, .34), (1.25, 0, 0, .55, .55), (1.75, 0, 0, .66, .66), (1.95, 0, 0, .72, .72), (1.99, 0, 0, .73, .73), (1.97, 0, 0, .67, .67)][:11], 70, seg=56); P = [((V, F[:-2], 0), None)]; n = 56; P.append((([(.70 * math.cos(2 * math.pi * i / n), .70 * math.sin(2 * math.pi * i / n), 1.94) for i in range(n)], [tuple(range(n))], 2), None)); g = Geo()
        for s in (-1, 1):
            q = [(s * .58, 0, 1.80), (s * .86, 0, 1.86), (s * 1.04, 0, 1.70), (s * 1.02, 0, 1.45), (s * .82, 0, 1.24), (s * .50, 0, 1.18)]
            for a, b in zip(q, q[1:]): g.tube(a, b, .055, 0, 12)
        P.append(((g.V, g.F, 0), None)); P += [(boxp((-.42, -.42, 0), (.42, .42, .30), 1), None), (boxp((-.34, -.34, .30), (.34, .34, .37), 1), None), (boxp((-.28, .42, .07), (.28, .435, .23), 0), None)]
        t = geo(glyph("1", .72, .03, gold()), 2); P += [(t, Matrix.Translation((0, .655, 1.5)) @ Matrix.Rotation(math.pi, 4, "Z") @ Matrix.Rotation(math.pi / 2 - .15, 4, "X")), (t, Matrix.Translation((0, -.655, 1.5)) @ Matrix.Rotation(math.pi / 2 - .15, 4, "X"))]
        return solid("trophy", P, [gold(), once("tbase", lambda: plain("tbase", (.03, .012, .012), .2, Coat_Weight=.6)), once("tin", lambda: plain("tin", (.45, .16, .02), .35, .8))])
    return once("trophy", f)


def mirror(loc, yaw, h=2.7, w=1.25):
    """全身鏡。面は +X"""
    gl = once("mir", lambda: M("mir", Base_Color=(.93, .92, .95), Metallic=1.0, Roughness=.012).m); bl = once("mbulb", lambda: emit("mbulb", (1, .62, .72), 4)); e = link(bpy.data.objects.new("m", None)); e.location = loc; e.rotation_euler = (0, 0, yaw); g = Geo(); g.face([(.02, -w / 2, .15), (.02, w / 2, .15), (.02, w / 2, h), (.02, -w / 2, h)], 0); f = .10
        # わく
    for a, b in (((-.06, -w / 2 - f, .05), (.07, -w / 2, h + f)), ((-.06, w / 2, .05), (.07, w / 2 + f, h + f)), ((-.06, -w / 2, h), (.07, w / 2, h + f)), ((-.06, -w / 2, .05), (.07, w / 2, .15))): g.box(a, b, 1)
    o = g.make("mr", [gl, gold()]); o.parent = e; bm = once("bulbm", lambda: solid("bulb", [((*loft([(-1, 0, 0, .1, .1), (-.7, 0, 0, .72, .72), (0, 0, 0, 1, 1), (.7, 0, 0, .72, .72), (1, 0, 0, .1, .1)], 8, seg=14), 0), None)], [bl]))
    for z in np.linspace(.3, h, 8):
        for s in (-1, 1): q = inst(bm, "bulb", e); q.scale = (.035,) * 3; q.location = (.09, s * (w / 2 + f / 2), z)
    return e


# ---------- カエル（帰る） ----------
def frog(parent=None, s=1.0):
    """底が z=0、前は +Y、高さ約1"""
    gr = once("frog", lambda: M("frog", Base_Color=(.22, .62, .10), Roughness=.32, Subsurface_Weight=.15, Subsurface_Scale=.05, Coat_Weight=.4).m); be = once("fbel", lambda: plain("fbel", (.86, .88, .58), .4)); bk = once("feye", lambda: plain("feye", (.01, .01, .01), .08, Coat_Weight=1)); wh = once("fwh", lambda: M("fwh", Base_Color=(1, 1, 1), Emission_Color=(1, 1, 1), Emission_Strength=.6).m); ck = once("fck", lambda: plain("fck", (.95, .45, .35), .6))
    def ell(c, r, k, rot=None):
        V, F = loft([(math.sin(t), 0, 0, max(.02, math.cos(t)), max(.02, math.cos(t))) for t in np.linspace(-math.pi / 2, math.pi / 2, 13)], 22, seg=28); X = Matrix.Translation(c) @ (rot or Matrix()) @ Matrix.Diagonal((*r, 1)); return ((V, F, k), X)
    def f():
        rx = lambda a: Matrix.Rotation(a, 4, "X"); P = [ell((0, -.02, .36), (.40, .46, .34), 0, rx(.35)), ell((0, .10, .30), (.33, .36, .27), 1, rx(.3)), ell((0, .22, .62), (.40, .33, .25), 0), ell((0, .27, .55), (.355, .30, .19), 1)]
        for a in (-1, 1):
            P += [ell((a * .23, .24, .86), (.145, .14, .145), 0), ell((a * .235, .33, .875), (.092, .075, .10), 2), ell((a * .205, .398, .91), (.026, .018, .028), 3), ell((a * .30, .43, .60), (.055, .03, .035), 4)]
            P += [ell((a * .40, -.12, .22), (.16, .33, .20), 0, Matrix.Rotation(-a * .35, 4, "Z")), ell((a * .46, .16, .045), (.10, .24, .045), 0, Matrix.Rotation(-a * .45, 4, "Z")), ell((a * .27, .36, .20), (.065, .075, .22), 0), ell((a * .29, .44, .035), (.10, .11, .035), 0)]
        g = Geo(); q = [(x, .27 + .335 * math.sqrt(max(0, 1 - (x / .40) ** 2)) , .60 - .05 * (1 - (x / .24) ** 2)) for x in np.linspace(-.24, .24, 13)]
        for a, b in zip(q, q[1:]): g.tube(a, b, .011, 0, 6)
        P.append(((g.V, g.F, 2), None)); return solid("frog", P, [gr, be, bk, wh, ck])
    o = inst(once("frogm", f), "frog", parent); o.scale = (s,) * 3; return o


# ---------- 光のすき間 ----------
def light_gate(y, gap=1.3, h=60, power=16):
    """通りの突きあたり: 暗いビルのあいだの細いすき間から、あたたかい光がもれる"""
    g = Geo()
    for s in (-1, 1): a, b = sorted((s * gap / 2, s * 30)); g.box((a, y, 0), (b, y + 6, h), 0)
    g.make("gate", [plain("gw", (.03, .028, .035), .6)]); quad("gl", [(-9, y + 6.2, 0), (9, y + 6.2, 0), (9, y + 6.2, h), (-9, y + 6.2, h)], emit("gl", (1, .72, .38), power))
    l = area((0, y - .1, 3.0), (0, y - 20, 0.6), gap, 5200, (1, .70, .36), 6.0); l.visible_camera = False; return l


def light_strip(y0, y1, w0, w1, power=1.6):
    """道にのびる光の帯。y0 が手前"""
    k = M("strip"); t = k.n("ShaderNodeTexCoord").outputs["UV"]; s = k.n("ShaderNodeSeparateXYZ"); k.put(s, 0, t); m = k.math; u = m("ABSOLUTE", m("MULTIPLY", m("SUBTRACT", s.outputs[0], .5), 2.0)); a = m("MULTIPLY", k.ramp(u, [(.45, 1.0), (1.0, 0.0)]), k.ramp(s.outputs[1], [(0, 0.0), (.35, 1.0)]))
    tr = k.n("ShaderNodeBsdfTransparent"); em = k.n("ShaderNodeEmission"); em.inputs[0].default_value = (1, .62, .27, 1); em.inputs[1].default_value = power; ad = k.n("ShaderNodeAddShader"); mx = k.n("ShaderNodeMixShader"); k.put(ad, 0, tr.outputs[0]); k.put(ad, 1, em.outputs[0]); k.put(mx, 0, a); k.put(mx, 1, tr.outputs[0]); k.put(mx, 2, ad.outputs[0]); k.t.links.new(mx.outputs[0], k.out.inputs[0]); k.m.cycles.emission_sampling = "NONE"
    return quad("strip", [(-w0 / 2, y0, .012), (w0 / 2, y0, .012), (w1 / 2, y1, .012), (-w1 / 2, y1, .012)], k.m)
