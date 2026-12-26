"""5秒ルールの動画の3D。カットごとに舞台を組んで、コマ範囲を描画する。
usage: python fivesec/scene.py <shot|all> [stills f,f | f0 f1] ; 環境変数 SC=解像度% SPP=サンプル数 OUT=出力先"""
import json, math, os, random, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, ".."))
from lib import *
T = {s["id"]: s for s in json.load(open(f"{HERE}/out/timed.json"))["scenes"]}
A = lambda i, u=0.0: round(T[i]["f0"] + (T[i]["f1"] - T[i]["f0"]) * u)
END = T["loop"]["f1"]
LAND = 58  # 落ちた瞬間のコマ
sm = lambda u: (lambda v: v * v * (3 - 2 * v))(min(1, max(0, u)))


# ---------- 舞台 ----------
def kitchen(sun_rot=(math.radians(58), 0, math.radians(118)), sun_p=9.0, sun_c=(1, .86, .68), amb=.22, night=False, wide=True):
    tiles(-6, 6, -5, 8)
    cab = plain("cab", (.085, .17, .16), .42, Coat_Weight=.2); kick = plain("kick", (.02, .02, .02), .6); top = plain("top", (.75, .72, .67), .25)
    brass = plain("brass", (.75, .48, .17), .25, 1.0); wall = plain("wall", (.72, .67, .59), .8); wd = m_wood(); st = plain("ov", (.45, .45, .46), .28, 1.0)
    for i in range(-3, 4):
        x = i * 5.0
        if i == 1:  # 食洗機のかわりにオーブン
            box("oven", (4.9, 5, 7.2), (x, 20.5, 4.6), st, .05); box("glass", (3.9, .1, 3.6), (x, 17.96, 4.1), plain("gl", (.01, .01, .012), .06), .05); box("h", (3.9, .22, .22), (x, 17.7, 6.6), st, .08)
        else:
            box("cabd", (4.86, 5, 5.0), (x, 20.5, 3.6), cab, .05); box("cabu", (4.86, 5, 1.9), (x, 20.5, 7.15), cab, .05)
            for z in (5.4, 7.2): box("h", (1.6, .16, .16), (x, 17.8, z), brass, .06)
    box("kick", (40, 4.4, 1.0), (0, 20.7, .5), kick); box("ctop", (40, 5.6, .4), (0, 20.4, 8.4), top, .06); box("wall", (60, .4, 32), (0, 23.4, 14), wall)
    for x, y in ((-5.4, 9), (-9.4, 9), (-5.4, 13), (-9.4, 13)): box("leg", (.42, .42, 4.4), (x, y, 2.2), wd, .05)
    box("seat", (4.8, 4.8, .35), (-7.4, 11, 4.5), wd, .08)
    for i, (x, c) in enumerate(((-3, (.75, .16, .06)), (-1.8, (.85, .55, .08)), (6, (.8, .8, .75)))): box("jar", (.9, .9, 1.4 + .3 * i), (x, 19.4, 9.3 + .15 * i), plain("j", c, .3), .15)
    # 左の窓: 桟の影を床に落とす
    if sun_p:
        sun(sun_rot, sun_p, sun_c)
        blk = plain("blk", (.6, .55, .48), .9)
        for y in np.arange(-16, 30, 3.4): box("mull", (.2, .55, 24), (-17, y, 12), blk)
        for z in (3.2, 9.5): box("mullh", (.2, 50, .5), (-17, 5, z), blk)
    area((-9, -2, 13), (0, 3, 0), 9, 330 if not night else 40, (.86, .93, 1.0)); area((6, 4, 15), (0, 8, 0), 8, 200 if not night else 20, (1, .9, .78))
    world((.60, .70, .85), amb)


XS = {"tile": -4.95, "steel": -1.65, "wood": 1.65, "carpet": 4.95}


GRID = {"tile": (-1.62, 1.62), "steel": (1.62, 1.62), "wood": (-1.62, -1.62), "carpet": (1.62, -1.62)}


def lab(grid=False):
    """実験台: 4種類の床の板を並べる"""
    box("bench", (70, 50, .5), (0, 0, -.62), plain("bench", (.055, .062, .072), .3, Coat_Weight=.3), .05)
    fr = plain("fr", (.03, .03, .035), .4)
    for k, x in XS.items():
        y0 = 0
        if grid: x, y0 = GRID[k]
        box("fr", (3.16, 3.16, .32), (x, y0, -.21), fr, .04)
        if k == "tile":
            mt = m_tile()
            for i in (-1, 1):
                for j in (-1, 1): box("t", (1.47, 1.47, .2), (x + i * .75, y0 + j * .75, -.1), mt, .03)
        elif k == "steel": box("s", (3, 3, .2), (x, y0, -.1), m_steel(), .02)
        elif k == "wood":
            w = m_wood()
            for j in range(4): box("w", (2.98, .735, .2), (x, y0 - 1.12 + j * .75, -.1), w, .018)
        else: carpet(x, y0, 2.98, 2.98, 2300, .13, -.05)
    wh = plain("wh", (.78, .82, .85), .5); box("wall", (80, .4, 40), (0, 26, 10), plain("lw", (.38, .47, .55), .7))
    box("wall", (.4, 60, 40), (24, 0, 10), plain("lw2", (.38, .47, .55), .7))
    rng = random.Random(2)
    for z in (4, 8.5, 13): box("shelf", (44, 3, .35), (0, 22, z), wh, .05)
    for i in range(46):
        z = rng.choice([4, 8.5, 13]); h = rng.uniform(1, 2.8); c = rng.choice([(.75, .32, .05), (.9, .9, .88), (.08, .30, .55), (.85, .65, .1), (.25, .12, .05)])
        box("bt", (rng.uniform(.7, 1.3), .9, h), (rng.uniform(-20, 20), 21.5, z + .18 + h / 2), plain("bt", c, .2), .15)
    area((-6, -3, 11), (0, 0, 0), 5, 900, (1, .96, .9)); area((8, 5, 9), (0, 0, 0), 4, 620, (.8, .9, 1)); area((0, 14, 12), (0, 22, 7), 8, 800, (.95, .97, 1)); world((.7, .8, .95), .35)


def put(o, x, y, z): return lambda f: ((x, y, z), o)


def drop(o, x, y, z0, land, rz=0.0, spin=1.6, h=5.0, g=.0052, tilt=(.9, .4), rest=0.0, bounce=.16):
    """land コマ目で床に着く。手前はスローで落ち、着いたら小さくはねる"""
    def fn(f):
        d = land - f
        if d > 0: return (x, y, z0 + .10 + g * d * d * .55 + .012 * d), (tilt[0] * min(1, d / 40) * spin, tilt[1] * min(1, d / 40) * spin, rz + d * .012 * spin)
        k = -d; b = bounce * abs(math.sin(k / 8.0 * math.pi)) * math.exp(-k / 6.5) if k < 26 else 0
        return (x, y, z0 + b), (b * .5, -b * .4, rz + .03 * math.exp(-k / 9))
    return fn


def splash(x, y, land, f0, f1, n=22, seed=5, z0=.02):
    rng = random.Random(seed); w = m_water()
    bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=10); s = C.object; me = s.data; bpy.data.objects.remove(s); me.materials.append(w); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    for _ in range(n):
        a = rng.uniform(0, 6.28); v = rng.uniform(.014, .055); up = rng.uniform(.02, .06); r = rng.uniform(.012, .034); o = link(bpy.data.objects.new("sp", me)); g = .0028
        def fn(f, a=a, v=v, up=up, r=r):
            k = f - land
            if k < 0: return (x, y, -3), (0, 0, 0)
            tt = min(k, 2 * up / g); z = up * tt - g * tt * tt / 2
            return (x + math.cos(a) * (.55 + v * tt), y + math.sin(a) * (.35 + v * tt), z0 + max(0, z)), (0, 0, 0)
        o.scale = (r, r, r * .8); anim(o, fn, f0, f1)


def germs_on(parent_or_none, pts, size, mat=None, seed=0, nz=0.0):
    me = germ_mesh(mat); rng = random.Random(seed); out = []
    for x, y, z in pts:
        o = link(bpy.data.objects.new("g", me), parent_or_none); o.location = (x, y, z); s = size * rng.uniform(.8, 1.25); o.scale = (s, s, s); o.rotation_euler = (rng.uniform(-.2, .2), rng.uniform(-.25, .25), rng.uniform(0, 6.28)); out.append(o)
    return out


def tongs(o_parent):
    st = m_steel(); e = link(bpy.data.objects.new("tg", None), o_parent)
    return e


# ---------- カット ----------
MX, MY = 0.55, 0.3      # スイカの落ちる場所
RZ = math.radians(52)  # スイカの向き（赤い断面が手前）


def falling(f0, f1, land):
    m = melon(); anim(m, drop(m, MX, MY, 0, land, RZ, 1.5), f0, f1); splash(MX, MY, land, f0, f1); return m


def s_fall(f0, f1):
    kitchen(); falling(f0, f1, LAND); c = camera(30, 1.2)
    fn = drop(None, MX, MY, 0, LAND, RZ, 1.5); K = []
    for f in range(f0 - 1, f1 + 2):
        z = fn(f)[0][2]; K.append((f, (MX - .25, MY - 4.1, z * .92 + 1.35 + .25 * (1 - sm(f / LAND))), (MX, MY + .6, z * .86 + .05)))
    key_cam_list(c, K, MX, MY, fn)


def key_cam_list(c, K, x, y, fn):
    for f, p, t in K:
        look(c, p, t); z = fn(f)[0][2]; c.data.dof.focus_distance = (Vector((x, y, z)) - Vector(p)).length - .3
        c.keyframe_insert("location", frame=f); c.keyframe_insert("rotation_quaternion", frame=f); c.data.dof.keyframe_insert("focus_distance", frame=f)


def s_loop(f0, f1):  # 最後のコマが、最初のコマにつながる
    kitchen(); land = f1 + LAND; falling(f0, f1, land); c = camera(30, 1.2); fn = drop(None, MX, MY, 0, land, RZ, 1.5); K = []
    for f in range(f0 - 1, f1 + 2):
        z = fn(f)[0][2]; v = min(f - f1, 0); K.append((f, (MX - .25, MY - 4.1, z * .92 + 1.60 + v * .004), (MX, MY + .6, z * .86 + .05)))
    key_cam_list(c, K, MX, MY, fn)


def s_land(f0, f1):  # 床すれすれ。着地としぶき
    kitchen(); falling(f0, f1, LAND); c = camera(48, 1.8)
    key_cam(c, [(f0, (MX - 1.6, MY - 3.9, .62), (MX - .02, MY, .30)), (f1, (MX - 1.2, MY - 3.4, .52), (MX - .02, MY, .24))])


def rest(rz=RZ, x=MX, y=MY, z=0.0): return melon((x, y, z), (0, 0, rz))


def s_high(f0, f1):
    kitchen(); rest(); c = camera(32, 5.6); key_cam(c, [(f0, (-3.0, -9.6, 11.5), (.1, 2.4, 0)), (f1, (-2.6, -8.7, 10.4), (.2, 2.0, 0))])


def s_macro(f0, f1):
    kitchen(); rest(); c = camera(70, 5.6); key_cam(c, [(f0, (MX - 1.9, MY - 2.2, 1.5), (MX - .15, MY - .05, .22)), (f1, (MX - 1.3, MY - 2.5, 1.35), (MX - .05, MY - .05, .22))])


def s_lab1(f0, f1):
    lab(); c = camera(30, 4); key_cam(c, [(f0, (-10.6, -1.9, 4.9), (-2.2, .1, -.2), 8.5), (f1, (-9.6, -2.3, 4.5), (-1.9, .1, -.2), 7.5)])


def s_lab2(f0, f1):
    lab(); c = camera(38, 3.2); key_cam(c, [(f0, (9.6, -3.4, 3.2), (2.6, .1, -.1), 6), (f1, (9.0, -4.2, 3.0), (2.2, .1, -.1), 6)])


def s_floor(k):
    def fn(f0, f1):
        lab(); x = XS[k]; c = camera(42, 4); s = 1 if k in ("tile", "wood") else -1
        key_cam(c, [(f0, (x - s * 1.5, -3.0, 2.9), (x, .05, -.02)), (f1, (x - s * .9, -2.8, 2.5), (x, .05, -.02))])
    return fn


def s_germs(f0, f1):  # スポイトから菌の液を1滴
    lab(); x = XS["tile"] + .75; gl = M("pip", Base_Color=(.9, .97, 1), Roughness=.05, IOR=1.3, Transmission_Weight=1.0).m; liq = M("liq", Base_Color=(.25, .95, .2), Roughness=.05, IOR=1.33, Alpha=.5, Coat_Weight=1.0, Emission_Color=(.2, 1, .12), Emission_Strength=.12).m
    def tube(r0, r1, z0, z1, mat, n=32):
        V = [(r * math.cos(6.2832 * i / n), r * math.sin(6.2832 * i / n), z) for r, z in ((r0, z0), (r1, z1)) for i in range(n)]
        return mesh("tb", V, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))], mat, True)
    for o in (tube(.035, .16, 1.0, 2.0, gl), tube(.16, .16, 2.0, 5, gl), tube(.02, .13, 1.06, 1.95, liq)): o.location = (x, -.75, 0)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20); d = C.object; d.data.materials.append(liq); d.data.polygons.foreach_set("use_smooth", [True] * len(d.data.polygons)); hit = f0 + 20
    for f in range(f0 - 1, f1 + 2):
        k = f - hit
        if k < 0: z = 1.0 - .93 * (1 - min(1, -k / 14)) ** 2; s = (.075, .075, .09)
        else: q = 1 - math.exp(-k / 7); s = (.09 + .33 * q, .09 + .30 * q, .075 - .035 * q); z = s[2] * .6
        d.location = (x, -.75, z); d.scale = s; d.keyframe_insert("location", frame=f); d.keyframe_insert("scale", frame=f)
    c = camera(60, 3.5); key_cam(c, [(f0, (x - 1.6, -4.4, 1.6), (x, -.75, .42)), (f1, (x - 1.3, -4.0, 1.5), (x, -.75, .34))])


def food(kind):
    if kind == "melon": return melon(), RZ
    if kind == "bread": return bread(), .3
    if kind == "butter": return bread(butter=True), -.35
    e = link(bpy.data.objects.new("gm", None)); g = gummy(); g.parent = e; return e, -2.8


def s_food(kind, floor):
    def fn(f0, f1):
        lab(); x = XS[floor]; o, rz = food(kind); anim(o, drop(None, x, 0, 0, f0 + 9, rz, .9), f0, f1); c = camera(46, 3.2)
        k = .62 if kind == "gummy" else 1.0; key_cam(c, [(f0, (x - 1.3 * k, -4.6 * k, 2.5 * k), (x, 0, .22 * k)), (f1, (x - 1.0 * k, -4.2 * k, 2.3 * k), (x, 0, .16 * k))])
    return fn


def s_count(f0, f1):  # 4つの床に、つぎつぎ落ちる
    lab(True); rng = random.Random(7); src = {k: food(k)[0] for k in ("melon", "bread", "butter", "gummy")}
    def clone(o, par=None):
        q = o.copy(); link(q, par)
        for ch in o.children: clone(ch, q)
        return q
    i = 0; land = f0 + 4
    while land < f1:
        for kf in XS:
            kind = ("melon", "bread", "butter", "gummy")[(i + list(XS).index(kf)) % 4]; o = clone(src[kind]); L = land + rng.randint(0, 3); out = L + 15; fn = drop(None, GRID[kf][0] + rng.uniform(-.4, .4), GRID[kf][1] + rng.uniform(-.5, .5), 0, L, rng.uniform(0, 6), 1.0, g=.02, bounce=.1)
            def g(f, fn=fn, out=out):
                if f > out: return (0, 0, -40), (0, 0, 0)
                p, r = fn(f); return ((p[0], p[1], p[2]) if f > L - 16 else (0, 0, -40)), r
            anim(o, g, f0, f1)
        i += 1; land += 18
    for o in src.values(): o.location = (0, 0, -40)
    c = camera(26, 6); key_cam(c, [(f0, (-1.4, -7.2, 9.6), (0, -.1, 0)), (f1, (1.0, -6.4, 8.8), (0, -.1, 0))])


def s_pred1(f0, f1):
    kitchen(); rest(); c = camera(40, 2.4); key_cam(c, [(f0, (MX + 2.6, MY - 4.3, .85), (MX, MY, .35)), (f1, (MX + 2.1, MY - 4.0, .75), (MX, MY, .3))])


def lifted(f0, f1, start, h=2.4, dur=34, germs=0, under=False, size=.05):
    m = rest(); fn = lambda f: ((MX, MY, h * sm((f - start) / dur) ** 1.3), (0, -.55 * sm((f - start) / dur) if under else 0, RZ)); anim(m, fn, f0, f1); return m


def s_pred2(f0, f1):  # すぐ拾いあげる
    kitchen(); lifted(f0, f1, f0 + 5, 4.0, 62); c = camera(40, 3.2); key_cam(c, [(f0, (MX - 1.3, MY - 4.4, 1.35), (MX, MY, .35)), (f1, (MX - 1.1, MY - 4.2, 1.45), (MX, MY, .75))])


def s_micro(f0, f1):
    """菌の目線（大きさは模式）。上からスイカのぬれた面が降りてきて、菌をくっつけて上がる"""
    k = M("mf", Roughness=.25, Coat_Weight=.5); k.set("Base Color", k.ramp(k.noise(.6, 7, .65), [(.3, (.42, .38, .32)), (.7, (.74, .70, .62))])); k.bump(k.noise(1.4, 8, .65), .55, .25)
    n = 120; xs = np.linspace(-14, 14, n); ys = np.linspace(-6, 30, n); hf = lambda x, y: .16 * math.sin(x * .9 + 1.3 * math.sin(y * .5)) + .12 * math.sin(y * 1.1 + x * .4)
    V = [(x, y, hf(x, y)) for x in xs for y in ys]; F = [(i * n + j, (i + 1) * n + j, (i + 1) * n + j + 1, i * n + j + 1) for i in range(n - 1) for j in range(n - 1)]; mesh("mf", V, F, k.m, True)
    fl = M("fl", Roughness=.12, Subsurface_Weight=.5, Subsurface_Radius=(1.0, .2, .1), Subsurface_Scale=.8, Coat_Weight=1.0, Coat_Roughness=.03); fl.set("Base Color", fl.ramp(fl.noise(.5, 5), [(.3, (.60, .02, .02)), (.7, (.86, .13, .08))])); fl.bump(fl.noise(1.3, 5, .6), .8, .5)
    hz = lambda x, y: (max(0, 1.6 - y) ** 2) * .28 - .35 * abs(math.sin(x * .75 + .6 * math.sin(y * .7))) - .3 * abs(math.cos(y * .7 + .5 * math.sin(x * .8)))
    V = [(x, y - .0, hz(x, y)) for x in xs for y in ys]; m = mesh("flesh", V, [q[::-1] for q in F], fl.m, True)
    t0, t1 = f0 + 40, f0 + 58; low = .78; hz_t = lambda f: (3.9 - (3.9 - low) * sm((f - f0 - 8) / (t0 - f0 - 8))) if f < t0 else (low if f < t1 else low + 3.0 * sm((f - t1) / (f1 - t1 + 14)))
    anim(m, lambda f: ((0, 0, hz_t(f)), (0, 0, 0)), f0, f1)
    rng = random.Random(9); me = germ_mesh(m_germ(.3)); pts = []
    for _ in range(4000):
        x, y = rng.uniform(-5.5, 5.5), rng.uniform(-3.5, 13)
        if all((x - a) ** 2 + (y - b) ** 2 > .30 for a, b in pts): pts.append((x, y))
        if len(pts) > 230: break
    for x, y in pts:
        o = link(bpy.data.objects.new("g", me)); s = rng.uniform(.42, .62); o.scale = (s, s, s); r = (rng.uniform(-.2, .2), rng.uniform(-.2, .2), rng.uniform(0, 6.3)); go = rng.random() < .68 and y > .2; ph = rng.uniform(0, 6); zf = hf(x, y) + s * .24; off = hz(x, y) - s * .12
        def fn(f, x=x, y=y, go=go, ph=ph, zf=zf, off=off, r=r):
            w = .05 * math.sin(f * .16 + ph); z = zf
            if go and f > t0: u = sm((f - t0) / 14); z = zf + (hz_t(f) + off - zf) * u
            return (x + w, y, z), (r[0], r[1] + w, r[2] + w * 2)
        anim(o, fn, f0, f1)
    area((-6, -4, 6), (0, 3, 1), 4, 700, (1, .95, .85)); area((6, 14, 5), (0, 3, 1), 5, 900, (.75, .9, 1)); world((.75, .55, .45), .35)
    c = camera(30, 1.2); key_cam(c, [(f0, (-1.6, -7.6, 2.3), (.0, 3, 1.0), 8.2), (f1, (-.6, -6.8, 2.1), (.2, 3, 1.35), 7.6)])


def under_pts(n, seed=1, R=1.15, half=.48, z=-.004):
    rng = random.Random(seed); P = []
    while len(P) < n:
        r = math.sqrt(rng.uniform(.03, .88)) * R; a = rng.uniform(-half * .95, half * .95); P.append((r * math.cos(a) - .62 * R, r * math.sin(a), z))
    return P


def s_max(f0, f1):  # スイカの裏側に、菌がびっしり広がる
    kitchen(); m = melon((MX, MY, 2.3), (0, 0, 0)); me = germ_mesh(m_germ(.22)); rng = random.Random(3); P = under_pts(950)
    anim(m, lambda f: ((MX, MY, 2.3 + .04 * math.sin(f * .06)), (math.radians(68), math.radians(0), math.radians(96) + (f - f0) * .0028)), f0, f1)
    t0, t1 = f0 + 2, f0 + 52
    for i, p in enumerate(P):
        o = link(bpy.data.objects.new("g", me), m); s = rng.uniform(.034, .05); o.location = p; o.rotation_euler = (0, 0, rng.uniform(0, 6.3)); a = t0 + (t1 - t0) * (i / len(P)) ** .8
        for f, k in ((a - 1, .0001), (a + 5, 1.25), (a + 9, 1)): o.scale = (s * k,) * 3; o.keyframe_insert("scale", frame=f)
    c = camera(52, 3.2); area((-3, -5, 2), (MX, MY, 2.3), 3, 170, (1, .95, .9)); key_cam(c, [(f0, (MX - .5, MY - 4.7, 1.6), (MX, MY, 2.1)), (f1, (MX - .2, MY - 3.9, 1.7), (MX, MY, 2.2))])


def s_top(f0, f1):  # タイルの上のスイカ（1位）
    lab(); x = XS["tile"]; melon((x, 0, 0), (0, 0, RZ)); melon((x + 3.3, .3, 0), (0, 0, RZ + 1)); c = camera(50, 2.2); key_cam(c, [(f0, (x - 1.5, -4.0, 2.1), (x + .1, 0, .12)), (f1, (x - 1.5, -4.0, 2.1), (x + .1, 0, .12))])


def puddle():
    w = M("jc", Base_Color=(.75, .12, .08), Roughness=.04, Alpha=.32, Coat_Weight=1.0).m; V = [(0, 0, .022)]; n = 72
    for q, z in ((.6, .022), (.92, .018), (1, .0)):
        for i in range(n): a = 6.2832 * i / n; r = q * (.46 + .13 * math.sin(2 * a + .5) + .06 * math.sin(5 * a) + .03 * math.sin(9 * a)); V.append((r * math.cos(a) * 1.15, r * math.sin(a) * .85, z))
    F = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)] + [(1 + l * n + i, 1 + (l + 1) * n + i, 1 + (l + 1) * n + (i + 1) % n, 1 + l * n + (i + 1) % n) for l in range(2) for i in range(n)]
    mesh("jc", V, F, w, True).location = (MX, MY, .001); rng = random.Random(8)
    germs_on(None, [(MX + rng.gauss(0, .2), MY + rng.gauss(0, .15), .03) for _ in range(38)], .055, m_germ(.3))


def s_left(f0, f1):  # 拾ったあとの床
    kitchen(); puddle(); c = camera(70, 3); key_cam(c, [(f0, (MX + 1.5, MY - 3.0, 1.5), (MX, MY, .05)), (f1, (MX + 1.5, MY - 3.0, 1.5), (MX, MY, .05))])


def s_wet1(f0, f1):
    kitchen(); m = rest(); c = camera(85, 4); key_cam(c, [(f0, (MX - 1.6, MY - 2.4, 1.0), (MX - .35, MY - .1, .30)), (f1, (MX - 1.2, MY - 2.5, .9), (MX - .05, MY - .1, .30))])


def s_wet2(f0, f1):  # 持ちあげると、床に果汁と菌がのこる
    kitchen(); lifted(f0, f1, f0 + 2, 1.35, 56); puddle()
    c = camera(55, 3.5); key_cam(c, [(f0, (MX - 1.5, MY - 3.7, 1.7), (MX, MY, .28)), (f1, (MX - 1.2, MY - 3.4, 1.65), (MX, MY, .30))])


def s_gummy(f0, f1):
    kitchen(); g = gummy((MX, MY, 0), (0, 0, -2.75), 1.0); gummy((MX + .95, MY + .8, 0), (0, 0, -.7), 1.0, (.9, .42, .02)); gummy((MX - .85, MY + 1.0, 0), (0, 0, 1.6), 1.0, (.12, .55, .05))
    c = camera(60, 3.2); key_cam(c, [(f0, (MX - 1.0, MY - 2.3, 2.1), (MX, MY + .12, .15)), (f1, (MX - .6, MY - 2.15, 1.85), (MX, MY + .12, .15))])


def s_carpet1(f0, f1):
    kitchen(); carpet(MX, MY + 2, 11, 11, 1700, .14, .1); m = melon(); anim(m, drop(None, MX, MY, .17, f0 + 11, RZ, .9, bounce=.08), f0, f1)
    c = camera(42, 3.2); key_cam(c, [(f0, (MX - 1.9, MY - 4.4, 1.9), (MX, MY, .45)), (f1, (MX - 1.5, MY - 4.0, 1.6), (MX, MY, .4))])


def s_carpet2(f0, f1):  # 繊維のすきまに、菌がのこる
    kitchen(); carpet(0, 1.2, 3.6, 5, 2600, .17, 0); m = melon((.1, .5, .12), (0, 0, RZ)); rng = random.Random(4)
    anim(m, lambda f: ((.1, .5, .12 + 1.5 * sm((f - f0 - 4) / 44)), (0, 0, RZ)), f0, f1)
    germs_on(None, [(rng.uniform(-.95, .95), rng.uniform(-1.0, 1.4), rng.uniform(.06, .135)) for _ in range(190)], .062, m_germ(.5))
    c = camera(60, 3.5); key_cam(c, [(f0, (-.6, -2.3, .95), (0, .15, .16)), (f1, (-.35, -2.15, .85), (0, .15, .16))])


def s_time(kind):  # 同じ場所、ちがう時間
    P = {"noon": ((58, 118), 9, (1, .86, .68), .22, False), "dusk": ((78, 112), 5.5, (1, .38, .13), .10, False), "night": ((50, 100), .5, (.45, .6, 1), .05, True)}[kind]
    def fn(f0, f1):
        (a, b), p, c0, amb, n = P; kitchen((math.radians(a), 0, math.radians(b)), p, c0, amb, n); rest(); b0 = A("half"); L = (A("half", .56) - b0); u0, u1 = (f0 - b0) / L, (f1 - b0) / L
        if n: area((5, 15, 9), (MX, MY, 0), 1.6, 330, (1, .72, .42))
        c = camera(36, 3.2); q = lambda u: ((MX - 1.5 + .8 * u, MY - 4.1 + .5 * u, 2.1 - .3 * u), (MX, MY + .3, .4)); key_cam(c, [(f0, *q(u0)), (f1, *q(u1))])
    return fn


def s_half(f0, f1):
    kitchen(); rest(); c = camera(55, 3); key_cam(c, [(f0, (MX + 2.3, MY - 3.2, 1.3), (MX, MY, .25)), (f1, (MX + 1.7, MY - 3.3, 1.15), (MX, MY, .25))])


h = LAND + 0
f3 = [A("floors", u) for u in (0, .45, .68, .80, 1)]
fd = [A("foods", u) for u in (0, .20, .37, .67, 1)]
hf = [A("half", u) for u in (0, .19, .38, .56, 1)]
SHOTS = [("fall", 0, h, s_fall), ("land", h, A("rule"), s_land), ("high", A("rule"), A("rule", .5), s_high), ("macro", A("rule", .5), A("study"), s_macro),
         ("lab1", A("study"), A("study", .55), s_lab1), ("lab2", A("study", .55), f3[0], s_lab2),
         ("ftile", f3[0], f3[1], s_floor("tile")), ("fsteel", f3[1], f3[2], s_floor("steel")), ("fwood", f3[2], f3[3], s_floor("wood")), ("fcarpet", f3[3], f3[4], s_floor("carpet")),
         ("germs", A("germs"), fd[0], s_germs), ("fmelon", fd[0], fd[1], s_food("melon", "steel")), ("fbread", fd[1], fd[2], s_food("bread", "wood")), ("fbutter", fd[2], fd[3], s_food("butter", "tile")), ("fgummy", fd[3], fd[4], s_food("gummy", "wood")),
         ("count", A("count"), A("predict"), s_count), ("pred1", A("predict"), A("predict", .5), s_pred1), ("pred2", A("predict", .5), A("result"), s_pred2),
         ("micro", A("result"), A("max"), s_micro), ("top", A("max"), A("max", .40), s_top), ("max", A("max", .40), A("wet"), s_max), ("wet1", A("wet"), A("wet", .45), s_wet1), ("wet2", A("wet", .45), A("gummy"), s_wet2),
         ("gummy", A("gummy"), A("carpet"), s_gummy), ("carpet1", A("carpet"), A("carpet", .45), s_carpet1), ("carpet2", A("carpet", .45), A("half"), s_carpet2),
         ("noon", hf[0], hf[1], s_time("noon")), ("dusk", hf[1], hf[2], s_time("dusk")), ("night", hf[2], hf[3], s_time("night")), ("halfb", hf[3], hf[4], s_half),
         ("zero", A("zero"), A("zero", .5), s_pred2), ("left", A("zero", .5), A("loop"), s_left), ("loop", A("loop"), END, s_loop)]
STILL = {"top", "left", "high", "macro", "lab1", "lab2", "ftile", "fsteel", "fwood", "fcarpet", "gummy", "pred1", "noon", "dusk", "night", "halfb", "wet1"}  # 物が動かないカット: 高画質の1枚を描き、compose.py でゆっくり寄る


def setup(sc):
    r = sc.render; r.engine = "CYCLES"; r.resolution_x, r.resolution_y = 720, 1280; r.resolution_percentage = int(os.environ.get("SC", 100)); r.fps = 30
    c = sc.cycles; c.samples = int(os.environ.get("SPP", 8)); c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.seed = 1; c.use_animated_seed = False
    c.denoising_prefilter = "FAST"; c.denoising_quality = "FAST"; c.max_bounces = 5; c.diffuse_bounces = 1; c.glossy_bounces = 2; c.transmission_bounces = 5; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4; c.sample_clamp_direct = 12
    r.use_persistent_data = True; r.use_motion_blur = True; r.motion_blur_shutter = .5
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; sc.view_settings.exposure = .35
    r.image_settings.file_format = "JPEG"; r.image_settings.quality = 95
    if os.environ.get("THREADS"): r.threads_mode = "FIXED"; r.threads = int(os.environ["THREADS"])


if __name__ == "__main__":
    want = sys.argv[1].split(","); out = os.environ.get("OUT", f"{HERE}/out/frames"); os.makedirs(out, exist_ok=True)
    for name, f0, f1, fn in SHOTS:
        if want != ["all"] and name not in want: continue
        fr = list(range(f0, f1)); mode = sys.argv[2] if len(sys.argv) > 2 else ""
        if mode == "stills": fr = [round(f0 + (f1 - 1 - f0) * float(u)) for u in sys.argv[3].split(",")]
        elif mode: fr = list(range(int(sys.argv[2]), int(sys.argv[3])))
        still = name in STILL and not mode
        if still: fr = [(f0 + f1) // 2]
        path = lambda f: f"{out}/{name}.jpg" if still else f"{out}/{f:05d}.jpg"
        fr = [f for f in fr if not os.path.exists(path(f))]
        if not fr: continue
        print("start", name, flush=True); sc = reset(); t = time.time(); fn(f0, f1); setup(sc)
        if name in STILL: sc.render.use_motion_blur = False
        if still: sc.render.resolution_percentage = 125; sc.cycles.samples = 16; sc.cycles.denoising_prefilter = "ACCURATE"; sc.cycles.denoising_quality = "HIGH"
        tb = time.time() - t
        for f in fr:
            sc.frame_set(f); sc.render.filepath = path(f); bpy.ops.render.render(write_still=True)
        print(f"SHOT {name} {f0}-{f1} build {tb:.1f}s {(time.time() - t - tb) / len(fr):.1f}s/frame", flush=True)
