"""料理クイズ（キャラクターが作る版）の固定の舞台: キッチン・冷蔵庫・食材。1単位 = 10cm、調理台の天面が z=0、手前が -Y"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from lib import *
FLOOR = -9.0


def ball(loc, r, mat, parent=None, rot=(0, 0, 0), seg=48):
    """r は半径か (x, y, z)"""
    r = (r, r, r) if isinstance(r, (int, float)) else r; n, m = seg, seg // 2
    V = [(0, 0, 1)] + [(math.sin(math.pi * i / m) * math.cos(2 * math.pi * j / n), math.sin(math.pi * i / m) * math.sin(2 * math.pi * j / n), math.cos(math.pi * i / m)) for i in range(1, m) for j in range(n)] + [(0, 0, -1)]
    F = [(0, 1 + j, 1 + (j + 1) % n) for j in range(n)]
    for i in range(m - 2): F += [(1 + i * n + j, 1 + (i + 1) * n + j, 1 + (i + 1) * n + (j + 1) % n, 1 + i * n + (j + 1) % n) for j in range(n)]
    e = len(V) - 1; F += [(e, 1 + (m - 2) * n + (j + 1) % n, 1 + (m - 2) * n + j) for j in range(n)]
    o = mesh("ball", V, F, mat, True, parent); o.location = loc; o.scale = r; o.rotation_euler = rot; return o


def lathe(prof, mat, loc=(0, 0, 0), parent=None, n=72, wob=None):
    """(半径, 高さ) の線を回して作る。wob(角度, 半径, 高さ) -> (半径, 高さ) で形をくずす"""
    V, F = [], []
    for r, z in prof:
        for j in range(n):
            a = 2 * math.pi * j / n; q, w = wob(a, r, z) if wob else (r, z); V.append((q * math.cos(a), q * math.sin(a), w))
    for i in range(len(prof) - 1): F += [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for j in range(n)]
    o = mesh("lathe", V, F, mat, True, parent); o.location = loc; return o


def tube(pts, r, mat, parent=None, cap=True):
    """なめらかな管。r は数字か、点ごとの太さ"""
    c = bpy.data.curves.new("tube", "CURVE"); c.dimensions = "3D"; c.bevel_depth = 1.0; c.bevel_resolution = 8; c.use_fill_caps = cap; c.resolution_u = 16
    s = c.splines.new("BEZIER"); s.bezier_points.add(len(pts) - 1)
    for i, (b, p) in enumerate(zip(s.bezier_points, pts)):
        b.co = p; b.handle_left_type = b.handle_right_type = "AUTO"; b.radius = r if isinstance(r, (int, float)) else r[i]
    c.materials.append(mat); return link(bpy.data.objects.new("tube", c), parent)


# ---------- 部屋 ----------
def m_oak(light=1.0):
    k = M("oak"); g = k.noise(1.6, 8, .62, vec=k.scale((.3, 5, 5)), dist=1.0); f = k.noise(14, 4, .6, vec=k.scale((.2, 9, 9)))
    c = k.ramp(g, [(.3, (.42 * light, .245 * light, .115 * light)), (.55, (.58 * light, .37 * light, .19 * light)), (.75, (.68 * light, .46 * light, .26 * light))])
    k.set("Base Color", k.mix(k.math("MULTIPLY", f, .35), c, (.30, .16, .07))); k.set("Roughness", .42); k.set("Coat Weight", .12); k.bump(f, .1, .008); return k.m


def m_stone():
    k = M("stone"); v = k.noise(.55, 9, .62, dist=2.2)
    k.set("Base Color", k.ramp(v, [(.38, (.80, .775, .73)), (.485, (.76, .73, .68)), (.50, (.56, .52, .47)), (.515, (.77, .745, .70)), (.7, (.84, .82, .78))]))
    k.set("Roughness", .16); k.set("Coat Weight", .25); return k.m


def fridge(x, y, opened=0.0, shelf_food=True):
    """丸みのあるレトロな冷蔵庫。opened は扉の角度（度）"""
    e = link(bpy.data.objects.new("fridge", None)); e.location = (x, y, FLOOR); W, D, H = 7.0, 6.0, 17.5
    pa = plain("frp", (.30, .50, .43), .22, Coat_Weight=.7, Coat_Roughness=.05); ch = plain("chrome", (.82, .82, .80), .12, 1.0); inn = plain("inn", (.86, .88, .88), .35)
    if not opened: box("body", (W, D, H), (0, 0, H / 2 + .4), pa, .7, e, 8)
    else:
        t = .35  # 箱（前が空いている）
        for s, p in (((W, t, H), (0, D / 2 - t / 2, H / 2 + .4)), ((t, D, H), (-W / 2 + t / 2, 0, H / 2 + .4)), ((t, D, H), (W / 2 - t / 2, 0, H / 2 + .4)), ((W, D, t), (0, 0, H + .4 - t / 2)), ((W, D, t), (0, 0, .4 + t / 2))): box("shell", s, p, pa, .03, e)
        for s, p in (((W - .7, .1, H - .7), (0, D / 2 - .42, H / 2 + .4)), ((.1, D - .4, H - .7), (-W / 2 + .4, 0, H / 2 + .4)), ((.1, D - .4, H - .7), (W / 2 - .4, 0, H / 2 + .4)), ((W - .7, D - .4, .1), (0, 0, H)), ((W - .7, D - .4, .1), (0, 0, .8))): box("in", s, p, inn, .03, e)
        gl = M("gl", Base_Color=(.86, .95, .93), Roughness=.04, Transmission_Weight=.9, IOR=1.3).m
        for z in (4.6, 8.0, 11.3, 14.4): box("shelf", (W - .9, D - 1.0, .1), (0, .1, z), gl, .03, e); box("rim", (W - .9, .12, .18), (0, -D / 2 + .62, z), ch, .04, e)
        l = area((0, 0, 0), (0, 0, -1), 4, 55, (1, .96, .88)); l.parent = e; l.location = (0, -.6, H - .1); l.rotation_euler = (0, 0, 0)
        l2 = area((0, 0, 0), (0, 1, 0), 5, 40, (1, .96, .9)); l2.parent = e; l2.location = (0, -D / 2 - .2, 10); l2.rotation_euler = (math.radians(90), 0, 0); l2.visible_camera = False; l2.visible_glossy = False
    hinge = link(bpy.data.objects.new("hinge", None), e); hinge.location = (-W / 2, -D / 2, 0); hinge.rotation_euler = (0, 0, -math.radians(opened))
    box("door", (W, .7, H - 4.6), (W / 2, -.38, (H - 4.6) / 2 + 4.9), pa, .32, hinge, 8); box("door2", (W, .7, 4.3), (W / 2, -.38, 2.6), pa, .32, e if False else hinge if not opened else link_fixed(e, W, D), 8)
    hz = 11.0; tube([(W - .7, -.72, hz - 1.6), (W - .7, -1.15, hz - 1.3), (W - .7, -1.2, hz), (W - .7, -1.15, hz + 1.3), (W - .7, -.72, hz + 1.6)], .13, ch, hinge)
    box("badge", (1.5, .06, .3), (1.6, -.76, 15.9), ch, .08, hinge)
    # 旅先のマグネット（世界の料理の回ごとに増やせる）
    for i, (mx, mz, c) in enumerate(((2.3, 13.6, (.80, .10, .07)), (3.5, 12.9, (.90, .62, .10)), (2.6, 12.2, (.10, .28, .55)), (4.2, 13.9, (.92, .90, .84)))): box("mag", (.62, .1, .62 if i % 2 else .42), (mx, -.78, mz), plain("mg", c, .3), .08, hinge).rotation_euler = (0, (.1, -.15, .08, -.05)[i], 0)
    if opened:
        for z in (6.6, 10.2, 13.6): box("bin", (W - 1.2, 1.1, .9), (W / 2, .5, z), M("bin", Base_Color=(.9, .96, .95), Roughness=.08, Transmission_Weight=.75).m, .08, hinge)
    return e


def link_fixed(e, W, D):
    q = link(bpy.data.objects.new("low", None), e); q.location = (-W / 2, -D / 2, 0); return q


WIN = (1.9, 8.9, 2.3, 7.3)


def foliage(c, r, n, seed=1, col=(.10, .25, .045), size=.55):
    """葉を球の形に散らした木・生け垣。r は (x, y, z)"""
    rng = np.random.default_rng(seed); d = rng.normal(size=(n, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); lump = 1 + .16 * np.sin(d[:, 0] * 7 + seed) * np.sin(d[:, 2] * 6 + 2 * seed) + .10 * np.sin(d[:, 1] * 11)
    P = np.array(c) + d * np.array(r) * (lump * rng.uniform(.72, 1.05, n))[:, None]; a = np.cross(d + rng.normal(0, .7, (n, 3)), rng.normal(size=(n, 3))); a /= np.linalg.norm(a, axis=1, keepdims=True); b = np.cross(a, d + rng.normal(0, .6, (n, 3))); b /= np.linalg.norm(b, axis=1, keepdims=True)
    s = size * rng.uniform(.6, 1.2, (n, 1)); V = np.stack([P - a * s, P + b * s * .42, P + a * s, P - b * s * .42], 1).reshape(-1, 3); i = np.arange(n)[:, None] * 4
    k = M("fol", Roughness=.45, Subsurface_Weight=.0); rd = k.n("ShaderNodeNewGeometry").outputs["Random Per Island"]; k.set("Base Color", k.ramp(rd, [(0, tuple(x * .55 for x in col)), (.6, col), (1, tuple(min(1, x * 2.0) for x in col))]))
    m = bpy.data.meshes.new("fol"); m.from_pydata(V, [], (i + np.arange(4)).tolist()); m.materials.append(k.m); m.update(); link(bpy.data.objects.new("fol", m)); ball(c, tuple(x * .78 for x in r), plain("core", tuple(x * .25 for x in col), .95))


def sky(y, z=10, power=1.5, w=160):
    k = M("sky", Base_Color=(0, 0, 0), Roughness=1.0); q = k.n("ShaderNodeSeparateXYZ"); k.put(q, 0, k.co); cl = k.ramp(k.noise(.045, 7, .6, vec=k.scale((1, 1, 2.6))), [(.50, 0.0), (.68, 1.0)])
    k.set("Emission Color", k.mix(cl, k.ramp(k.math("DIVIDE", q.outputs[2], 60.0), [(0, (.62, .80, .95)), (1, (.16, .42, .85))]), (1, 1, 1))); k.set("Emission Strength", power); mesh("sky", [(-w, y, z - 25), (w, y, z - 25), (w, y, z + 90), (-w, y, z + 90)], [(0, 1, 2, 3)], k.m)


def outside():
    """窓ごしに見える庭（ぼけるので簡単に作る）"""
    sky(70, 0, 1.6); mesh("lawn", [(-60, 17.6, -5), (60, 17.6, -5), (60, 70, -5), (-60, 70, -5)], [(0, 1, 2, 3)], plain("lawn", (.16, .30, .05), .9))
    for i in range(6): foliage((-6 + i * 7, 46, -2), (4.6, 3, 4.2), 2600, i + 1, (.09, .22, .04), .8)
    foliage((13.5, 36, 7.5), (6, 5, 5), 7000, 9, (.13, .30, .05), .8); tube([(13.5, 36, -5), (13.3, 36, 1), (13.5, 36, 6)], [.7, .5, .4], plain("trunk", (.16, .09, .045), .9))
    area((3, 26, 28), (5, 42, 0), 14, 16000, (1, .95, .82))


def kitchen(door=0.0, props=True, mood="day"):
    wood = m_oak(); st = m_stone(); cab = plain("cab", (.80, .74, .63), .45); brass = plain("brass", (.78, .52, .20), .25, 1.0); wl = plain("wall", (.80, .70, .55), .85)
    box("ctop", (34, 6.4, .5), (0, 3, -.25), st, .08); box("cbase", (34, 5.8, 8), (0, 3.2, -4.5), cab, .05)
    # 奥の壁・タイル・棚
    X0, X1, Z0, Z1 = WIN  # 庭が見える窓
    for sz, p in (((30 + X0, .4, 34), ((X0 - 30) / 2, 17.2, 6)), ((30 - X1, .4, 34), ((X1 + 30) / 2, 17.2, 6)), ((X1 - X0, .4, Z0 + 11), ((X0 + X1) / 2, 17.2, (Z0 - 11) / 2)), ((X1 - X0, .4, 23 - Z1), ((X0 + X1) / 2, 17.2, (Z1 + 23) / 2))): box("wall", sz, p, wl)
    fr = plain("wf", (.88, .85, .78), .35, Coat_Weight=.3)
    for sz, p in (((.3, .7, Z1 - Z0 + .3), (X0, 16.95, (Z0 + Z1) / 2)), ((.3, .7, Z1 - Z0 + .3), (X1, 16.95, (Z0 + Z1) / 2)), ((X1 - X0 + .3, .7, .3), ((X0 + X1) / 2, 16.95, Z1)), ((X1 - X0 + .9, 1.3, .3), ((X0 + X1) / 2, 16.7, Z0)), ((.16, .3, Z1 - Z0), ((X0 + X1) / 2, 17.1, (Z0 + Z1) / 2)), ((X1 - X0, .3, .16), ((X0 + X1) / 2, 17.1, Z0 + (Z1 - Z0) * .6))): box("wf", sz, p, fr, .06)
    outside() if mood == "day" else mesh("night", [(-9, 18, -4), (19, 18, -4), (19, 18, 14), (-9, 18, 14)], [(0, 1, 2, 3)], plain("nt", (.004, .008, .03), .9))
    k = M("sub"); rnd = k.n("ShaderNodeObjectInfo").outputs["Random"]
    k.set("Base Color", k.ramp(rnd, [(0, (.70, .72, .68)), (1, (.84, .85, .81))])); k.set("Roughness", .1); k.set("Coat Weight", .5); k.bump(k.noise(1.4, 3), .12, .05)
    src = None
    for j in range(9):
        for i in range(-3, 13):
            loc = (i * 1.56 + (j % 2) * .78 - .6, 16.95, .25 + j * .78 + .4)
            if X0 - .8 < loc[0] < X1 + .8 and loc[2] > Z0 - .1: continue
            if src is None: src = o = box("t", (1.5, .16, .72), loc, k.m, .05)
            else: o = link(bpy.data.objects.new("t", src.data)); o.location = loc; b = o.modifiers.new("b", "BEVEL"); b.width = .05; b.segments = 2
    gr = plain("gr", (.62, .60, .55), .9); box("grout", (34, .1, Z0), (6, 17.0, Z0 / 2), gr)
    box("bctop", (24, 5, .45), (13, 14.4, -.25), wood, .06)
    for i in range(5): box("bcab", (4.7, 4.6, 8), (3.4 + i * 4.8, 14.6, -4.6), plain("bc", (.30, .50, .43), .4), .06); box("bh", (1.5, .18, .18), (3.4 + i * 4.8, 12.2, -1.5), brass, .06)
    box("shelf", (13, 2.4, .32), (8.2, 15.9, 8.2), wood, .05)
    for x in (3, 13): box("br", (.18, 1.8, .18), (x, 16.1, 7.95), brass, .04)
    rng = random.Random(7)
    for i, x in enumerate(np.arange(2.6, 14, 1.25)):  # びん詰めのスパイス
        h = 1.35 + .35 * (i % 3); c = [(.62, .10, .03), (.80, .50, .07), (.28, .33, .09), (.42, .19, .07), (.85, .78, .62)][i % 5]
        gm = plain("jar", (.78, .84, .82), .05, Coat_Weight=1.0); box("jar", (.95, .95, h), (x, 15.8, 8.36 + h / 2), gm, .18)
        kk = M("sp", Base_Color=c, Roughness=.9); kk.bump(kk.noise(14, 4), .6, .04); kk.set("Coat Weight", 1.0); kk.set("Coat Roughness", .04); box("sp", (.97, .97, h * .72), (x, 15.8, 8.38 + h * .36), kk.m, .18); lathe([(0, 0), (.42, 0), (.42, .25), (0, .25)], wood, (x, 15.8, 8.36 + h))
    if props:
        cop = plain("cop", (.80, .38, .20), .2, 1.0)
        for x, r in ((5.0, 1.15), (7.7, .9)):  # 銅の鍋
            lathe([(0, 0), (r, 0), (r * 1.03, .1), (r * 1.03, 1.3), (r * .97, 1.3), (r * .97, .15), (0, .15)], cop, (x, 14.4, 0)); tube([(x + r, 14.4, 1.05), (x + r + 1.5, 14.2, 1.25)], .1, brass)
    fridge(-4.6, 13.0, door)
    fl = m_wood(); box("floor", (70, 60, .3), (0, 5, FLOOR - .15), fl)
    # ペンダントライト
    for x in ((3.6,) if mood == "day" else ()): lathe([(.12, 1.2), (.35, 1.1), (1.15, .2), (1.25, 0), (1.18, 0), (1.08, .2), (.3, 1.0)], plain("pd", (.82, .22, .10), .3, Coat_Weight=.5), (x, 10.5, 9.7)); tube([(x, 10.5, 10.9), (x, 10.5, 22)], .04, plain("cd", .02 and (.02, .02, .02), .6)); ball((x, 10.5, 9.95), .38, M("lb", Emission_Color=(1, .72, .4), Emission_Strength=9.0 if mood == "day" else .3).m)
    if mood == "serious":  # 本気モード: 部屋を暗くし、手前の炎とふちの光だけで見せる
        area((-6.5, 11.5, 7), (.3, 7, 3), 2.2, 620, (.32, .50, 1)); area((6, 11, 8), (.3, 7, 3), 2, 480, (1, .42, .12)); area((-5.5, -.5, 7.5), (-.4, 6, 3.4), 1.6, 520, (1, .80, .58)); world((.10, .14, .30), .12); return
    area((-9, -7, 11), (0, 5, 1), 7, 1250, (1, .95, .88)); area((9, -2, 8), (0, 6, 2), 5, 420, (.84, .92, 1)); area((7, 11, 14), (1, 14, 3), 6, 700, (1, .86, .66)); area((-7, 8, 12), (0, 8, 3), 3, 420, (1, .9, .75))
    world((.75, .82, .95), .30)


# ---------- 食材・道具 ----------
def board(loc=(0, 0, 0), size=(5.6, 3.2, .32), rot=0.0):
    k = M("bd"); s = k.n("ShaderNodeSeparateXYZ"); k.put(s, 0, k.co); g = k.noise(1.8, 8, .6, vec=k.scale((.3, 6, 3)), dist=.8); f = k.noise(18, 4, .6, vec=k.scale((.2, 9, 5)))
    k.set("Base Color", k.mix(k.math("MULTIPLY", f, .35), k.ramp(g, [(.3, (.48, .27, .12)), (.6, (.68, .44, .23)), (.8, (.76, .54, .31))]), (.32, .16, .07))); k.set("Roughness", .5); k.bump(f, .15, .008)
    o = box("board", size, (loc[0], loc[1], loc[2] + size[2] / 2), k.m, .09, seg=4); o.rotation_euler.z = rot; return o


def knife(loc, rot):
    e = link(bpy.data.objects.new("knife", None)); st = plain("blade", (.62, .63, .65), .17, 1.0); L, H = 2.7, .62; pts = [(0, 0)]
    pts = [(0, 0), (.9, -.0), (1.8, .05), (2.35, .2), (L, .5), (2.4, .6), (1.2, H), (0, H)]
    V = []; F = []; n = len(pts)
    for t in (-.022, .022): V += [(x, t * (z / H + .05), z) for x, z in pts]
    F = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]
    mesh("blade", V, F, st, parent=e); box("hd", (1.5, .2, .42), (-.75, 0, .4), plain("hd", (.045, .022, .012), .35, Coat_Weight=.4), .09, e)
    for x in (-.35, -1.1): ball((x, 0, .4), (.05, .115, .05), plain("rv", (.8, .75, .6), .2, 1.0), e, seg=16)
    e.location = loc; e.rotation_euler = rot; return e


def m_skin(name, stops, nscale=3, rough=.2, coat=.5, sss=.12, sp=0.0, spc=(1, .8, .3)):
    k = M(name); c = k.ramp(k.noise(nscale, 5, .55), stops)
    if sp: c = k.mix(k.math("MULTIPLY", k.ramp(k.voro(sp), [(.0, 1.0), (.10, 1.0), (.17, 0.0)]), .35), c, spc)
    k.set("Base Color", c); k.set("Roughness", rough); k.set("Coat Weight", coat); k.set("Coat Roughness", .06); k.set("Subsurface Weight", sss); k.set("Subsurface Scale", .12); k.set("Subsurface Radius", (1, .3, .15)); k.bump(k.noise(9, 4), .06, .02); return k


def m_leaf(col=(.09, .23, .035)):
    k = M("leaf"); k.set("Base Color", k.mix(k.noise(5, 5), tuple(c * .6 for c in col), tuple(min(1, c * 1.5) for c in col))); k.set("Roughness", .4); k.set("Subsurface Weight", .15); k.set("Subsurface Scale", .05); k.bump(k.noise(12, 4), .4, .03); return k.m


def tomato(loc, r=.42, rot=(0, 0, 0), stem=True, seed=0):
    e = link(bpy.data.objects.new("tom", None)); N = 40; ph = seed * 1.7
    pr = [(math.sin(math.pi * i / N) * 1.0, -math.cos(math.pi * i / N)) for i in range(N + 1)]
    def wob(a, q, z):
        rib = 1 + .035 * math.cos(5 * a + ph) * (.4 + .6 * max(0, z)) + .015 * math.sin(3 * a + ph); d = math.exp(-(q / .28) ** 2)
        return q * rib, z * .82 - (.17 * d if z > 0 else -.06 * d)
    k = m_skin("tomato", [(.3, (.50, .016, .008)), (.55, (.66, .034, .010)), (.8, (.76, .12, .02))], 2.2, .17, .55, .15); sp = k.n("ShaderNodeSeparateXYZ"); k.put(sp, 0, k.co); q = k.math("DIVIDE", k.math("SQRT", k.math("ADD", k.math("POWER", sp.outputs[0], 2.0), k.math("POWER", sp.outputs[1], 2.0))), r)
    top = k.math("MULTIPLY", k.ramp(k.math("ADD", q, k.math("MULTIPLY", k.math("SUBTRACT", k.noise(9, 5), .5), .5)), [(.15, 1.0), (.62, 0.0)]), k.ramp(k.math("DIVIDE", sp.outputs[2], r), [(.3, 0.0), (.6, .75)])); c = k.b.inputs["Base Color"].links[0].from_socket; c = k.mix(top, c, (.72, .30, .035)); k.set("Base Color", k.mix(k.math("MULTIPLY", k.ramp(k.voro(46), [(.0, 1.0), (.07, 1.0), (.13, 0.0)]), .30), c, (.92, .45, .14)))
    lathe([(x * r, z * r) for x, z in pr], k.m, parent=e, wob=lambda a, q, z: tuple(v * r for v in wob(a, q / r, z / r)))
    if stem:
        lf = m_leaf()
        for i in range(6):
            a = i * 1.047 + ph; pts = [(0, 0, r * .68), (math.cos(a) * r * .24, math.sin(a) * r * .24, r * .80), (math.cos(a) * r * .55, math.sin(a) * r * .55, r * .74), (math.cos(a + .2) * r * .78, math.sin(a + .2) * r * .78, r * .80)]; tube(pts, [.045 * r / .42, .042 * r / .42, .028 * r / .42, .004], lf, e)
        tube([(0, 0, r * .66), (.01, .02, r * .95), (.07, .03, r * 1.18)], [.045, .035, .045], lf, e)
    e.location = (loc[0], loc[1], loc[2] + r * .78); e.rotation_euler = rot; return e


def tomato_slice(loc, r=.42, th=.09, rot=(0, 0, 0)):
    """輪切り。断面に果肉・ゼリー・種"""
    k = M("tslice"); s = k.n("ShaderNodeSeparateXYZ"); k.put(s, 0, k.co); X, Y = s.outputs[0], s.outputs[1]
    rr = k.math("DIVIDE", k.math("SQRT", k.math("ADD", k.math("POWER", X, 2.0), k.math("POWER", Y, 2.0))), r); ang = k.math("ARCTAN2", Y, X)
    lobe = k.math("ABSOLUTE", k.math("SINE", k.math("MULTIPLY", ang, 2.5))); w = k.math("MULTIPLY", k.math("SUBTRACT", k.noise(6, 4), .5), .12)
    rad = k.ramp(k.math("ADD", rr, w), [(.24, 0.0), (.34, 1.0), (.74, 1.0), (.82, 0.0)]); gel = k.math("MULTIPLY", rad, k.ramp(lobe, [(.30, 0.0), (.48, 1.0)]))
    fl = k.mix(k.noise(8, 5), (.70, .075, .03), (.84, .20, .09)); c = k.mix(gel, fl, (.56, .055, .008)); sd = k.math("MULTIPLY", gel, k.ramp(k.voro(9.5), [(.0, 1.0), (.26, 1.0), (.32, 0.0)]))
    c = k.mix(sd, c, (.86, .62, .24)); c = k.mix(k.ramp(rr, [(.93, 0.0), (.975, 1.0)]), c, (.62, .02, .01))
    k.set("Base Color", c); k.set("Roughness", .28); k.set("Coat Weight", .3); k.set("Subsurface Weight", .3); k.set("Subsurface Scale", .08); k.bump(k.math("SUBTRACT", k.math("MULTIPLY", sd, .7), gel), .5, .03)
    pr = [(0.001, 0)] + [(r * i / 24, 0) for i in range(1, 24)] + [(r * .985, .01), (r, th * .3), (r, th * .7), (r * .985, th - .01)] + [(r * i / 24, th) for i in range(23, 0, -1)] + [(.001, th)]
    o = lathe(pr, k.m, loc, wob=lambda a, q, z: (q * (1 + .03 * math.cos(5 * a)), z)); o.rotation_euler = rot; return o


def eggplant(loc, rot=(0, 0, 0), L=2.1, s=1.0):
    e = link(bpy.data.objects.new("egg", None)); N = 40; P = []
    for i in range(N + 1):
        u = i / N; w = .36 * (math.sin(math.pi * min(1, u ** .78 * 1.0)) ** .55 if 0 < u < 1 else 0) * (1.12 - .52 * u); P.append((max(.001, w), u * L))
    k = m_skin("aub", [(.3, (.018, .004, .022)), (.7, (.040, .008, .045))], 2, .13, .9, .0); o = lathe(P, k.m, parent=e)
    for v in o.data.vertices: v.co.x += .16 * math.sin(v.co.z / L * 2.4)
    lf = m_leaf((.10, .16, .05)); off = .16 * math.sin(2.2)
    lathe([(.30, L * .845), (.285, L * .87), (.24, L * .93), (.16, L * .985), (.09, L * 1.01), (.075, L * 1.12), (.09, L * 1.2), (0.001, L * 1.2)], lf, (off, 0, 0), e, wob=lambda a, r, z: (r + (.012 if z < L * .9 else 0), z - (.16 * abs(math.cos(2.5 * a)) ** 1.5 if z < L * .85 else 0)))
    e.scale = (s, s, s); e.location = loc; e.rotation_euler = rot; return e


def onion(loc, r=.45, rot=(0, 0, 0)):
    k = M("onion"); s = k.n("ShaderNodeSeparateXYZ"); k.put(s, 0, k.co); ang = k.math("ARCTAN2", s.outputs[1], s.outputs[0]); st = k.noise(1, 5, .6, vec=vec3(k, k.math("MULTIPLY", ang, 9.0), k.math("MULTIPLY", s.outputs[2], .8), 0.0))
    k.set("Base Color", k.ramp(st, [(.3, (.50, .20, .05)), (.5, (.70, .36, .11)), (.7, (.80, .50, .20))])); k.set("Roughness", .3); k.set("Coat Weight", .35); k.set("Subsurface Weight", .15); k.set("Subsurface Scale", .1); k.bump(st, .25, .02)
    pr = [(.001, -.80), (.10, -.80), (.3, -.77), (.62, -.62), (.88, -.32), (1.0, 0), (.95, .28), (.75, .55), (.45, .74), (.22, .87), (.12, 1.02), (.09, 1.2), (.13, 1.34), (.001, 1.3)]
    q = np.array(pr); t = np.linspace(0, 1, len(q)); u = np.linspace(0, 1, 60); q = np.c_[np.interp(u, t, q[:, 0]), np.interp(u, t, q[:, 1])]; q = np.array([q[max(0, i - 2):i + 3].mean(0) for i in range(60)])
    o = lathe([tuple(p) for p in q * r], k.m, (loc[0], loc[1], loc[2] + .78 * r)); o.rotation_euler = rot; return o


def vec3(k, x, y, z):
    c = k.n("ShaderNodeCombineXYZ"); k.put(c, 0, x); k.put(c, 1, y); k.put(c, 2, z); return c.outputs[0]


def onion_half(loc, r=.45, rot=(0, 0, 0)):
    """断面が上"""
    k = M("oh"); s = k.n("ShaderNodeSeparateXYZ"); k.put(s, 0, k.co); X, Y = s.outputs[0], s.outputs[1]
    rr = k.math("DIVIDE", k.math("SQRT", k.math("ADD", k.math("POWER", X, 2.0), k.math("POWER", Y, 2.0))), r); rr = k.math("ADD", rr, k.math("MULTIPLY", k.math("SUBTRACT", k.noise(3, 3), .5), .05))
    ring = k.math("ABSOLUTE", k.math("SINE", k.math("MULTIPLY", rr, 20.0))); c = k.mix(k.ramp(ring, [(.0, 1.0), (.22, 0.0)]), k.mix(rr, (.80, .82, .60), (.88, .87, .78)), (.55, .60, .33)); c = k.mix(k.ramp(rr, [(.97, 0.0), (.995, 1.0)]), c, (.62, .32, .10))
    k.set("Base Color", c); k.set("Roughness", .16); k.set("Coat Weight", .5); k.set("Subsurface Weight", .35); k.set("Subsurface Scale", .12); k.bump(ring, .35, .015)
    pr = [(.001, 0)] + [(r * i / 30, 0) for i in range(1, 31)] + [(r * math.cos(t), -r * .92 * math.sin(t)) for t in np.linspace(.05, 1.569, 16)]
    o = lathe(pr, k.m, (loc[0], loc[1], loc[2] + r * .92)); o.rotation_euler = rot; return o


def garlic(loc, r=.27, rot=(0, 0, 0)):
    k = M("gar"); k.set("Base Color", k.mix(k.noise(6, 5, vec=k.scale((3, 3, .6))), (.72, .62, .54), (.90, .87, .80))); k.set("Roughness", .5); k.set("Subsurface Weight", .3); k.set("Subsurface Scale", .06); k.bump(k.noise(8, 4, vec=k.scale((4, 4, .5))), .3, .02)
    pr = [(.001, -.7), (.35, -.72), (.75, -.5), (1, -.1), (.92, .28), (.6, .6), (.3, .8), (.17, 1.05), (.13, 1.45), (.001, 1.45)]; q = np.array(pr); t = np.linspace(0, 1, 10); u = np.linspace(0, 1, 50); q = np.c_[np.interp(u, t, q[:, 0]), np.interp(u, t, q[:, 1])]; q = np.array([q[max(0, i - 3):i + 4].mean(0) for i in range(50)])
    o = lathe([tuple(p) for p in q * r], k.m, (loc[0], loc[1], loc[2] + .68 * r), wob=lambda a, x, z: (x * (1 - .13 * abs(math.cos(4 * a)) ** 6 * min(1, max(0, 1 - z / r))), z)); o.rotation_euler = rot; return o


def pan(loc, r=1.45, rot=0.0, oil=True):
    e = link(bpy.data.objects.new("pan", None)); k = M("iron", Base_Color=(.018, .018, .019), Metallic=.3, Roughness=.42); k.bump(k.noise(26, 4), .2, .01)
    lathe([(.001, 0), (r * .82, 0), (r * .9, .06), (r, .5), (r * .975, .52), (r * .86, .1), (r * .8, .07), (.001, .07)], k.m, parent=e); tube([(r * .95, 0, .42), (r * 1.4, 0, .55), (r * 2.35, 0, .66)], [.12, .11, .15], k.m, e)
    if oil: lathe([(.001, .085), (r * .7, .085), (r * .76, .078)], M("oil", Base_Color=(.85, .62, .12), Roughness=.02, Transmission_Weight=.7, IOR=1.45).m, parent=e, wob=lambda a, x, z: (x * (1 + .05 * math.sin(3 * a)), z))
    e.location = loc; e.rotation_euler.z = rot; return e


def stove(x, y):
    box("hob", (4.2, 4.4, .12), (x, y, .05), plain("hob", (.012, .012, .014), .08, Coat_Weight=.6), .05); ir = plain("ir", (.03, .03, .03), .5, .4)
    for a in range(4): b = box("gr", (3.3, .16, .16), (x, y, .24), ir, .04); b.rotation_euler.z = a * math.pi / 4
    fl = M("flame", Emission_Color=(.12, .32, 1), Emission_Strength=7.0, Base_Color=(0, 0, 0)).m
    for i in range(18): a = i * math.pi / 9; ball((x + .8 * math.cos(a), y + .8 * math.sin(a), .18), (.045, .045, .12), fl, seg=10)


def fire(loc, w=1.6, h=4.0, n=9, seed=3, power=9.0):
    """炎: 透ける板を重ね、ゆらぎで形を抜く。カメラは -Y 側から見る前提"""
    rng = random.Random(seed); e = link(bpy.data.objects.new("fire", None)); e.location = loc
    for i in range(n):
        k = M("fire", Base_Color=(0, 0, 0), Roughness=1.0); q = k.n("ShaderNodeSeparateXYZ"); k.put(q, 0, k.co); X, Z = q.outputs[0], q.outputs[2]; sd = rng.uniform(0, 50); hh = h * rng.uniform(.55, 1.0); ww = w * rng.uniform(.45, .8)
        zz = k.math("DIVIDE", Z, hh); nz = k.noise(1.0, 5, .55, vec=vec3(k, k.math("ADD", k.math("MULTIPLY", X, 1.5), sd), k.math("MULTIPLY", Z, .55), sd), dist=.6)
        xs = k.math("ADD", X, k.math("MULTIPLY", k.math("MULTIPLY", k.math("SUBTRACT", nz, .5), zz), 3.4)); wd = k.math("MULTIPLY", k.math("SUBTRACT", 1.0, zz), ww); d = k.math("SUBTRACT", 1.0, k.math("DIVIDE", k.math("ABSOLUTE", xs), k.math("MAXIMUM", wd, .02)))
        d = k.math("ADD", d, k.math("MULTIPLY", k.math("SUBTRACT", nz, .55), 1.6)); d = k.math("MULTIPLY", d, k.ramp(zz, [(0, .3), (.12, 1.0)]))
        k.set("Alpha", k.math("MULTIPLY", k.ramp(d, [(.02, 0.0), (.45, 1.0)]), .62)); k.set("Emission Color", k.ramp(d, [(.02, (.65, .03, .002)), (.35, (1, .16, .01)), (.75, (1, .48, .06)), (1, (1, .80, .34))])); k.set("Emission Strength", power / 3)
        W = w * 1.7; o = mesh("fl", [(-W, 0, 0), (W, 0, 0), (W, 0, hh), (-W, 0, hh)], [(0, 1, 2, 3)], k.m, parent=e); o.location = (rng.uniform(-.55, .55) * w, (i / n - .5) * w * .9, 0); o.rotation_euler.z = rng.uniform(-.25, .25)
    sp = M("spark", Base_Color=(0, 0, 0), Emission_Color=(1, .42, .08), Emission_Strength=14.0).m
    for i in range(60): r = rng.uniform(.012, .034); ball((rng.gauss(0, w * 1.15), rng.uniform(-1, 1), rng.uniform(.2, h * 1.7)), (r, r, r * rng.uniform(1, 3)), sp, e, (rng.uniform(-.6, .6), rng.uniform(-.6, .6), 0), seg=8)
    l = bpy.data.lights.new("fl", "POINT"); l.energy = 1500 * power / 9; l.color = (1, .40, .11); l.shadow_soft_size = .8; q = link(bpy.data.objects.new("fl", l), e); q.location = (-.3, -1.1, h * .42); return e
