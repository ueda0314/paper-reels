"""後半の舞台: 空の広い野原。ピーカンナッツの木・鶏小屋・じゃがいも・ネギ・干し柿・ピザ窯・みんなの食卓。外の素材は使わず、すべて計算で作る。1単位 = 1m"""
import math, random
import bpy, numpy as np
from mathutils import Matrix, Vector
from lib import *
import people as P, city as W
from people import Person, loft, mix
from city import Geo, boxp, geo, inst, once, solid
import __main__ as S
ez, lerp = S.ez, S.lerp
_smooth = lambda x, a, b: (lambda u: u * u * (3 - 2 * u))(np.clip((x - a) / (b - a), 0, 1))


# ---------- 質感 ----------
def leafy(name, cols, trans=.45, rough=.6):
    """光が透ける葉。色は1枚ごとに変わる"""
    def f():
        k = M(name, Roughness=rough); r = k.n("ShaderNodeNewGeometry").outputs["Random Per Island"]; c = k.ramp(r, [(i / (len(cols) - 1), q) for i, q in enumerate(cols)]); k.set("Base Color", c); k.set("Specular IOR Level", .25)
        t = k.n("ShaderNodeBsdfTranslucent"); k.put(t, 0, c); mx = k.n("ShaderNodeMixShader"); k.put(mx, 0, trans); k.t.links.new(k.b.outputs[0], mx.inputs[1]); k.t.links.new(t.outputs[0], mx.inputs[2]); k.t.links.new(mx.outputs[0], k.out.inputs[0]); return k.m
    return once(name, f)


def wood(name="wood", a=(.40, .24, .12), b=(.62, .42, .24), sc=(1, 1, 1)):
    def f(): k = M(name, Roughness=.75); g = k.noise(3, 6, .65, vec=k.scale((8 * sc[0], .8 * sc[1], 8 * sc[2])), dist=.6); k.set("Base Color", k.mix(g, a, b)); k.bump(g, .35, .01); return k.m
    return once(name, f)


def soil():
    def f(): k = M("soil", Roughness=.95); n = k.noise(6, 8, .7); k.set("Base Color", k.ramp(n, [(.3, (.105, .058, .032)), (.7, (.25, .15, .085))])); k.bump(k.noise(28, 6, .7), .7, .03); return k.m
    return once("soil", f)


def flat(name, c, r=.7, **k): return once(name, lambda: plain(name, c, r, **k))


# ---------- 空・光 ----------
def sky(sunset=0.0, strength=1.0):
    w = C.scene.world; w.use_nodes = True; t = w.node_tree; t.nodes.clear(); N = lambda k, **a: [x := t.nodes.new(k), [setattr(x, q, v) for q, v in a.items()]][0]; L = t.links.new
    def ma(op, a, b=0.0):
        x = N("ShaderNodeMath", operation=op)
        for i, v in enumerate((a, b)):
            if isinstance(v, bpy.types.NodeSocket): L(v, x.inputs[i])
            else: x.inputs[i].default_value = v
        return x.outputs[0]
    def ramp(fac, st):
        x = N("ShaderNodeValToRGB"); L(fac, x.inputs[0]); e = x.color_ramp.elements
        while len(e) < len(st): e.new(.5)
        for q, (p, c) in zip(e, st): q.position = p; q.color = (*c, 1) if isinstance(c, tuple) else (c, c, c, 1)
        return x.outputs[0]
    co = N("ShaderNodeTexCoord").outputs["Generated"]; s = N("ShaderNodeSeparateXYZ"); L(co, s.inputs[0]); z = ma("MAXIMUM", s.outputs[2], 0.0)
    mixc = lambda a, b: tuple(lerp(p, q, sunset) for p, q in zip(a, b))
    base = ramp(z, [(0, mixc((.98, .90, .76), (1.0, .62, .34))), (.10, mixc((.72, .85, .92), (.98, .70, .50))), (.32, mixc((.36, .62, .88), (.62, .62, .74))), (.9, mixc((.16, .40, .78), (.30, .42, .68)))])
    d = ma("ADD", z, .16); cb = N("ShaderNodeCombineXYZ"); L(ma("DIVIDE", s.outputs[0], d), cb.inputs[0]); L(ma("DIVIDE", s.outputs[1], d), cb.inputs[1]); n = N("ShaderNodeTexNoise"); L(cb.outputs[0], n.inputs["Vector"]); n.inputs["Scale"].default_value = 1.15; n.inputs["Detail"].default_value = 6; n.inputs["Roughness"].default_value = .52
    c = ma("MULTIPLY", ramp(n.outputs[0], [(.50, 0.0), (.66, 1.0)]), ramp(z, [(.02, 0.0), (.14, .95)])); mx = N("ShaderNodeMix", data_type="RGBA"); L(c, mx.inputs[0]); L(base, mx.inputs[6]); mx.inputs[7].default_value = (*mixc((1.0, .98, .95), (1.0, .80, .66)), 1)
    bg = N("ShaderNodeBackground"); L(mx.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = strength; o = N("ShaderNodeOutputWorld"); L(bg.outputs[0], o.inputs[0])


def light(az=-50, el=38, p=3.4, col=(1, .86, .66)):
    """az: 太陽の方角（+Y が 0、右まわり）"""
    a, e = math.radians(az), math.radians(el); d = Vector((math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), math.sin(e))); o = sun((0, 0, 0), p, col, .03); o.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); return o


# ---------- 地面と草 ----------
PATH = lambda y: .9 * np.sin(y * .16) * (1 - _smooth(y, 12, 20))
def height(x, y):
    r = np.hypot(x, y - 15); far = _smooth(r, 45, 150); return .05 * np.sin(x * .7) * np.cos(y * .55) * (1 - _smooth(np.abs(x - PATH(y)), 2.2, 1.0)) + far * (9 + 7 * np.sin(x * .021 + 1) * np.cos(y * .017) + 5 * np.sin(np.arctan2(x, y - 15) * 5))


def ground():
    u = np.linspace(-1, 1, 201); q = np.sign(u) * (14 * np.abs(u) + 210 * np.abs(u) ** 3.2); X, Y = np.meshgrid(q, q + 12, indexing="ij"); Z = height(X, Y); n = len(q); Vt = np.stack([X, Y, Z], -1).reshape(-1, 3); i = np.arange(n - 1)[:, None] * n + np.arange(n - 1); F = np.stack([i, i + n, i + n + 1, i + 1], -1).reshape(-1, 4)
    k = M("ground", Roughness=.95); s = k.n("ShaderNodeSeparateXYZ"); k.put(s, 0, k.co); m = k.math; Xn, Yn = s.outputs[0], s.outputs[1]
    dx = m("ABSOLUTE", m("SUBTRACT", Xn, m("MULTIPLY", m("SINE", m("MULTIPLY", Yn, .16)), .9))); e = m("ADD", dx, m("MULTIPLY", m("SUBTRACT", k.noise(1.6, 5), .5), .9)); path = m("MULTIPLY", k.ramp(e, [(.42, 1.0), (.78, 0.0)]), m("LESS_THAN", Yn, 16.0))
    g = k.mix(k.noise(.09, 5, .6), (.12, .26, .045), (.36, .42, .10)); g = k.mix(m("MULTIPLY", k.noise(3.0, 5, .7), .5), g, (.09, .19, .035)); far = k.ramp(m("DIVIDE", m("SQRT", m("ADD", m("POWER", Xn, 2.0), m("POWER", Yn, 2.0))), 200.0), [(.18, 0.0), (.6, 1.0)]); g = k.mix(m("MULTIPLY", far, .7), g, (.15, .30, .14))
    k.set("Base Color", k.mix(path, g, k.mix(k.noise(7, 6, .7), (.30, .20, .11), (.52, .38, .23)))); k.bump(k.noise(9, 6, .7), .5, .04); return mesh("ground", Vt, F, k.m, True)


GREEN = [(.16, .30, .045), (.24, .40, .06), (.34, .46, .09), (.50, .52, .15)]
def tuft_patch(i, L=3.0, n=1500, h=.17, seed=0, flowers=14):
    def f():
        g = np.random.default_rng(seed + i); m = 5; N = n * m; c = np.repeat(g.uniform(-L / 2, L / 2, (n, 2)), m, 0) + g.normal(0, .02, (N, 2)); a = g.uniform(0, 2 * np.pi, N); H = h * np.repeat(g.uniform(.45, 1.25, n), m) * g.uniform(.7, 1.15, N); ln = g.uniform(.15, .75, N); d = np.c_[np.cos(a), np.sin(a)]; s = np.c_[-d[:, 1], d[:, 0]] * .0065; Vv = []
        for u, w in ((0, 1), (.5, .85), (1, .12)): p = c + d * (H * ln * u ** 2)[:, None]; z = H * (u - .2 * ln * u * u); Vv += [np.c_[p - s * w, z], np.c_[p + s * w, z]]
        Vv = np.stack(Vv, 1).reshape(-1, 3); b = np.arange(N)[:, None] * 6; F = np.concatenate([b + np.array(q) for q in ((0, 1, 3, 2), (2, 3, 5, 4))]); me = bpy.data.meshes.new("tuft"); V2, F2 = Vv.tolist(), F.tolist(); mi = [0] * len(F2)
        for _ in range(flowers):
            x, y = g.uniform(-L / 2, L / 2, 2); z = g.uniform(.16, .30); k = int(g.integers(1, 4)); r = g.uniform(.018, .030); b0 = len(V2); V2 += [(x - .003, y, 0), (x + .003, y, 0), (x + .003, y, z), (x - .003, y, z)]; F2.append((b0, b0 + 1, b0 + 2, b0 + 3)); mi.append(0)
            for j in range(6): t = j * math.pi / 3; b0 = len(V2); V2 += [(x, y, z), (x + r * math.cos(t - .42), y + r * math.sin(t - .42), z + .006), (x + r * 1.35 * math.cos(t), y + r * 1.35 * math.sin(t), z + .004), (x + r * math.cos(t + .42), y + r * math.sin(t + .42), z + .006)]; F2.append((b0, b0 + 1, b0 + 2, b0 + 3)); mi.append(k)
            b0 = len(V2); V2 += [(x + r * .35 * math.cos(t), y + r * .35 * math.sin(t), z + .009) for t in np.arange(6) * math.pi / 3]; F2.append(tuple(range(b0, b0 + 6))); mi.append(2)
        me.from_pydata(V2, [], F2)
        for q in (leafy("grass", GREEN, .35), flat("fl1", (.92, .90, .86)), flat("fl2", (.95, .66, .08)), flat("fl3", (.90, .42, .55))): me.materials.append(q)
        me.polygons.foreach_set("material_index", mi); me.update(); return me
    return once(f"tuft{i}_{h}_{seed}", f)


def grass(x0, x1, y0, y1, skip=(), L=3.0, h=.17):
    """四角い草むらを敷きつめる。skip: [(x0,x1,y0,y1)] には生やさない。道の上は避ける"""
    r = random.Random(3)
    for x in np.arange(x0, x1, L * .5):
        for y in np.arange(y0, y1, L * .5):
            if y < 16.5 and abs(x - float(PATH(np.array(y)))) < 1.02: continue
            if any(a - L * .22 < x < b + L * .22 and c - L * .22 < y < d + L * .22 for a, b, c, d in skip): continue
            o = inst(tuft_patch(r.randrange(3), L * .5, 420, h), "gr"); o.location = (x, y, float(height(np.array(x), np.array(y))) - .01); o.rotation_euler = (0, 0, r.randrange(4) * math.pi / 2); o.scale = (1.06, 1.06, r.uniform(.8, 1.25))


# ---------- ピーカンナッツの木 ----------
def tree_mesh(seed=1, H=9.0, dens=1.0, nuts=0):
    """枝分かれする幹と、羽のように並ぶ細長い葉。nuts: 実の房の数"""
    def f():
        r = random.Random(seed); g = Geo(); tips = []
        def limb(p, d, L, rad, lv):
            q = Vector(p); n = 4 if lv < 2 else 3
            for i in range(n):
                d = (d + Vector((r.gauss(0, .10), r.gauss(0, .10), .05 if lv else 0))).normalized(); e = q + d * L / n; r1 = rad * (1 - .5 * (i + 1) / n); g.tube(q, e, (rad * (1 - .5 * i / n) + r1) / 2, 0, 10 if lv < 2 else 6)
                if lv >= 2: tips.append((e.copy(), d.copy()))
                q = e
                if lv < 3 and (i >= 1 or lv): 
                    for _ in range(2 if lv < 2 else 2): a = r.uniform(0, 6.28); s = Vector((math.cos(a), math.sin(a), r.uniform(.05, .55))); limb(q, (d * .45 + s * .8).normalized(), L * r.uniform(.52, .72), r1 * .62, lv + 1)
        limb((0, 0, -.1), Vector((0, 0, 1)), H * .52, H * .026, 0); Vv, F = list(g.V), list(g.F); mi = [0] * len(F); nr = np.random.default_rng(seed)
        for p, d in tips:
            for _ in range(max(1, int(round(3 * dens)))):
                a = r.uniform(0, 6.28); ax = Vector((math.cos(a), math.sin(a), r.uniform(-.55, .35))).normalized(); sd = ax.cross(Vector((0, 0, 1))).normalized(); up = sd.cross(ax); Lf = r.uniform(.42, .62) * (H / 9) ** .5; b = p + Vector((r.gauss(0, .16), r.gauss(0, .16), r.gauss(0, .12)))
                for j in range(5):  # 向かい合う小葉
                    u = (j + 1) / 5; c = b + ax * Lf * u - Vector((0, 0, .22 * Lf * u * u))
                    for s in ((-1, 1) if j < 4 else (0,)):
                        dr = (ax * (.55 if s else 1) + sd * s * .85 - Vector((0, 0, .25))).normalized(); w = dr.cross(up).normalized() * .034; l = Lf * .36; b0 = len(Vv); Vv += [tuple(c), tuple(c + dr * l * .45 + w), tuple(c + dr * l), tuple(c + dr * l * .45 - w)]; F.append((b0, b0 + 1, b0 + 2, b0 + 3)); mi.append(1)
        for p, d in r.sample(tips, min(nuts, len(tips))):
            for j in range(3):
                a = j * 2.1 + r.random(); c = p + Vector((.05 * math.cos(a), .05 * math.sin(a), -.10 - .02 * j)); v, q = loft([(-.055, 0, 0, .004, .004), (-.03, 0, 0, .022, .022), (0, 0, 0, .029, .029), (.03, 0, 0, .021, .021), (.05, 0, 0, .006, .006)], 8, seg=10); b0 = len(Vv); Vv += (v + np.array(c)).tolist(); F += [tuple(i + b0 for i in t) for t in q]; mi += [2 if j else 3] * len(q)
        me = bpy.data.meshes.new("tree"); me.from_pydata([tuple(v) for v in Vv], [], F)
        def bark(): k = M("bark", Roughness=.9); n = k.noise(4, 6, .7, vec=k.scale((3, 3, .5))); k.set("Base Color", k.mix(n, (.17, .115, .08), (.40, .30, .22))); k.bump(n, .6, .03); return k.m
        for q in (once("bark", bark), leafy("pleaf", [(.13, .27, .035), (.22, .38, .05), (.38, .47, .08), (.66, .55, .12)], .5), flat("husk", (.26, .38, .09), .5), flat("nut", (.36, .17, .07), .35)): me.materials.append(q)
        me.polygons.foreach_set("material_index", mi); me.update(); return me
    return once(f"tree{seed}", f)


def orchard(near=True):
    T = [tree_mesh(11, 7.5, .8), tree_mesh(12, 6.5, .8), tree_mesh(13, 8.0, .8)]; r = random.Random(6)
    for i, (x, y) in enumerate([(-13, 16), (-19, 23), (-12, 29), (-21, 34), (-8, 36), (15, 30), (21, 25), (13, 40), (24, 38), (4, 44), (-15, 46), (-27, 28), (29, 32), (-3, 54), (20, 52), (-28, 50), (34, 46), (9, 60)]): o = inst(T[i % 3], "or"); s = r.uniform(.8, 1.15); o.location = (x, y, float(height(np.array(x * 1.0), np.array(y * 1.0)))); o.scale = (s,) * 3; o.rotation_euler = (0, 0, r.uniform(0, 6))
    for i in range(70):  # 遠くの森
        a = r.uniform(-1.5, 1.5); d = r.uniform(75, 135); x, y = d * math.sin(a), 15 + d * math.cos(a); o = inst(T[i % 3], "fr"); s = r.uniform(.8, 1.3); o.location = (x, y, float(height(np.array(x), np.array(y))) - .2); o.scale = (s * 1.3, s * 1.3, s); o.rotation_euler = (0, 0, r.uniform(0, 6))


BIG = (0.4, 24.0)
def big_tree(): o = inst(tree_mesh(5, 11.0, 1.15, 90), "big"); o.location = (*BIG, 0); return o


# ---------- 鶏小屋 ----------
def coop(loc=(-6.2, 10.5), yaw=.35):
    e = link(bpy.data.objects.new("coop", None)); e.location = (*loc, 0); e.rotation_euler = (0, 0, yaw); wd, rd, wt = wood("cw", (.42, .25, .13), (.64, .44, .26), (1, 1, .1)), flat("roof", (.62, .20, .12), .7), flat("trim", (.88, .84, .74), .7); g = Geo(); w, d, h = 2.4, 1.6, 1.35; z0 = .5
    for i in range(12): x = -w / 2 + i * w / 12; g.box((x + .005, -d / 2, z0), (x + w / 12 - .005, -d / 2 + .04, z0 + h), 0); g.box((x + .005, d / 2 - .04, z0), (x + w / 12 - .005, d / 2, z0 + h), 0)
    for s in (-1, 1): a, b = sorted((s * w / 2, s * (w / 2 - .04))); g.box((a, -d / 2, z0), (b, d / 2, z0 + h), 0); g.face([(s * w / 2, -d / 2, z0 + h), (s * w / 2, d / 2, z0 + h), (s * w / 2, 0, z0 + h + .7)], 0)
    g.box((-w / 2, -d / 2, z0 - .05), (w / 2, d / 2, z0), 0)
    for x in (-w / 2 + .06, w / 2 - .06):
        for y in (-d / 2 + .06, d / 2 - .06): g.box((x - .05, y - .05, -.1), (x + .05, y + .05, z0), 0)
    for s in (-1, 1): a, b = (0, z0 + h + .74), (s * (d / 2 + .28), z0 + h - .22); g.V += [(x, a[0] if j < 2 else b[0], (a[1] if j < 2 else b[1]) + (.05 if j % 2 else 0)) for x in (-w / 2 - .25, w / 2 + .25) for j in range(4)]; n = len(g.V) - 8; q = [(0, 1, 3, 2), (4, 6, 7, 5), (1, 5, 7, 3), (0, 2, 6, 4), (2, 3, 7, 6), (0, 4, 5, 1)]; g.F += [tuple(n + i for i in t) for t in q]; g.m += [1] * 6
    g.box((-.36, -d / 2 - .03, z0), (.36, -d / 2 + .01, z0 + .82), 3); 
    for a, b in (((-.42, z0), (-.35, z0 + .88)), ((.35, z0), (.42, z0 + .88)), ((-.42, z0 + .82), (.42, z0 + .89))): g.box((a[0], -d / 2 - .05, a[1]), (b[0], -d / 2 + .01, b[1]), 2)
    for sx in (-.82, .82): g.box((sx - .22, -d / 2 - .025, z0 + .55), (sx + .22, -d / 2 + .01, z0 + .97), 3); g.box((sx - .25, -d / 2 - .045, z0 + .50), (sx + .25, -d / 2, z0 + .55), 2); g.box((sx - .25, -d / 2 - .045, z0 + .97), (sx + .25, -d / 2, z0 + 1.02), 2); g.box((sx - .02, -d / 2 - .04, z0 + .55), (sx + .02, -d / 2, z0 + .97), 2)
    g.V += [(x, y, z) for x in (-.28, .28) for y, z in ((-d / 2 - .02, z0), (-d / 2 - 1.15, 0), (-d / 2 - .02, z0 - .04), (-d / 2 - 1.15, -.04))]; n = len(g.V) - 8; g.F += [(n, n + 1, n + 5, n + 4), (n + 2, n + 6, n + 7, n + 3), (n, n + 2, n + 3, n + 1), (n + 4, n + 5, n + 7, n + 6)]; g.m += [0] * 4
    for i in range(6): u = (i + .5) / 6; y, z = -d / 2 - .02 - 1.13 * u, z0 * (1 - u); g.box((-.28, y - .018, z), (.28, y + .018, z + .035), 2)
    o = g.make("coop", [wd, rd, wt, flat("dark", (.035, .022, .015), .9)]); o.parent = e
    # まわりの柵
    f = Geo()
    for i in range(9): x = -2.6 + i * .78; f.tube((x, 1.9, -.1), (x, 1.9, .95), .035, 0, 8)
    for z in (.35, .75): f.tube((-2.7, 1.9, z), (3.7, 1.9, z), .028, 0, 8)
    f.make("fence", [wd]).parent = e; return e


def hen(kind=0):
    """前は +Y、足もとが z=0。返り値: (親, 頭の親)"""
    c = [(.90, .87, .80), (.52, .24, .09), (.85, .60, .32)][kind]; fe = once(f"hen{kind}", lambda: M(f"hen{kind}", Base_Color=c, Roughness=.8, Sheen_Weight=.4).m); red, yel, bk = flat("comb", (.80, .05, .04), .5), flat("beak", (.95, .60, .10), .4), flat("heye", (.01, .01, .01), .1)
    e = link(bpy.data.objects.new("hen", None))
    def ell(c, r, k, rot=None): V, F = loft([(math.sin(t), 0, 0, max(.02, math.cos(t)), max(.02, math.cos(t))) for t in np.linspace(-math.pi / 2, math.pi / 2, 11)], 16, seg=22); return ((V, F, k), Matrix.Translation(c) @ (rot or Matrix()) @ Matrix.Diagonal((*r, 1)))
    def body():
        rx = lambda a: Matrix.Rotation(a, 4, "X"); Q = [ell((0, 0, .30), (.125, .185, .135), 0, rx(.12)), ell((0, .10, .33), (.10, .12, .13), 0)]
        for s in (-1, 1): Q += [ell((s * .115, -.02, .31), (.030, .13, .085), 0, rx(-.15))]
        for i in range(5): Q.append(ell(((i - 2) * .022, -.20 - .01 * abs(i - 2), .43 - .012 * abs(i - 2)), (.016, .055, .12), 0, rx(.55 + .05 * abs(i - 2))))
        g = Geo()
        for s in (-1, 1): g.tube((s * .05, .01, .19), (s * .05, .02, .01), .010, 1, 8); [g.tube((s * .05, .02, .012), (s * .05 + math.sin(a) * .06, .02 + math.cos(a) * .065, .006), .0075, 1, 6) for a in (-.6, 0, .6, math.pi)]
        for i in (1,): k = [j for j, m in enumerate(g.m)]; Q.append(((g.V, g.F, 1), None))
        return solid(f"henb{kind}", Q, [fe, yel])
    def head():
        rx = lambda a: Matrix.Rotation(a, 4, "X"); Q = [ell((0, .03, .08), (.058, .062, .125), 0, rx(-.25)), ell((0, .07, .185), (.052, .058, .054), 0), ell((0, .135, .178), (.016, .036, .015), 1), ell((0, .112, .135), (.013, .015, .028), 2)] + [ell((0, .10 - .035 * i, .243 + .006 * (i == 1)), (.009, .022, .026), 2) for i in range(3)]
        for s in (-1, 1): Q.append(ell((s * .045, .092, .195), (.008, .010, .010), 3))
        return solid(f"henh{kind}", Q, [fe, yel, red, bk])
    inst(once(f"hb{kind}", body), "hb", e); h = link(bpy.data.objects.new("hh", None), e); h.location = (0, .14, .38); inst(once(f"hh{kind}", head), "hh", h); return e, h


def flock(n, spots, seed=1):
    """spots: [(x, y, 向き, 種類, 大きさ, 歩く速さ)]"""
    for i, (x, y, yw, k, s, v) in enumerate(spots):
        e, h = hen(k); e.scale = (s,) * 3; r = random.Random(seed * 10 + i); o = r.uniform(0, 40); per = r.uniform(26, 40)
        for f in range(-1, n + 2):
            u = ((f + o) % per) / per; pk = ez((u - .35) / .10) - ez((u - .75) / .10); bob = pk * (.85 + .15 * math.cos(f * 1.3)); w = v * f
            e.location = (x - math.sin(yw) * w, y + math.cos(yw) * w, 0); e.rotation_euler = (-.32 * bob, .03 * math.sin(f * .5 + i) * (v > 0), yw + .10 * math.sin(f * .07 + i)); h.rotation_euler = (-1.55 * bob, 0, .45 * math.sin(f * .16 + i * 2) * (1 - pk)); h.location = (0, .14 + .012 * math.sin(f * .8) * (v > 0), .38 - .03 * bob)
            for q in (e, h): q.keyframe_insert("location", frame=f); q.keyframe_insert("rotation_euler", frame=f)


# ---------- 畑 ----------
def ridge(x, y0, y1, w=.62, h=.20, axis="y"):
    """畝"""
    n = int((y1 - y0) / .10); r = np.random.default_rng(int(abs(x) * 10) + 1); prof = [(-1, 0), (-.72, .55), (-.42, .95), (0, 1.0), (.42, .95), (.72, .55), (1, 0)]; V = []
    for i in range(n + 1): V += [(x + p * w / 2 + r.normal(0, .012), y0 + (y1 - y0) * i / n, z * h + r.normal(0, .012) - .02 - (.2 if i in (0, n) else 0)) for p, z in prof]
    m = len(prof); return mesh("ridge", V, [(i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j) for i in range(n) for j in range(m - 1)], soil(), True)


def negi_mesh(i):
    def f():
        r = random.Random(i); Q = []; g = Geo(); n = 5; H = r.uniform(.55, .70); g.tube((0, 0, -.04), (0, 0, .17), .020, 0, 12); g.tube((0, 0, .16), (0, 0, .25), .021, 1, 12); Q = [((g.V, [q for q, m in zip(g.F, g.m) if m == k], k), None) for k in (0, 1)]
        for j in range(n):
            a = j * 2.4 + r.random(); l = H * r.uniform(.75, 1.1); b = r.uniform(.05, .17); pt = lambda u: np.array((math.cos(a) * b * u ** 1.6 * l * 1.5, math.sin(a) * b * u ** 1.6 * l * 1.5, .22 + l * u * (1 - .10 * u))); P_ = [pt(u) for u in np.linspace(0, 1, 7)]; V, F = [], []
            for q, u in zip(P_, np.linspace(0, 1, 7)): R = .0165 * (1 - .9 * max(0, u - .55) / .45) * (.8 + .5 * min(u * 3, 1)); V += [(q[0] + R * math.cos(t), q[1] + R * math.sin(t), q[2]) for t in np.arange(8) * math.pi / 4]
            F = [(l_ * 8 + c, l_ * 8 + (c + 1) % 8, l_ * 8 + 8 + (c + 1) % 8, l_ * 8 + 8 + c) for l_ in range(6) for c in range(8)]; Q.append(((V, F, 2), None))
        ng = once("ngr", lambda: M("ngr", Base_Color=(.12, .36, .13), Roughness=.42, Sheen_Weight=.3, Subsurface_Weight=.1, Subsurface_Scale=.02).m); return solid("negi", Q, [flat("ngw", (.88, .88, .78), .4), flat("ngm", (.52, .68, .32), .4), ng])
    return once(f"negi{i}", f)


FX = (3.4, 8.2)
def negi_field(y0=2.0, y1=11.5):
    r = random.Random(2)
    for x in np.arange(3.8, 8.2, .85):
        ridge(x, y0, y1); y = y0 + .15
        while y < y1 - .1: o = inst(negi_mesh(r.randrange(5)), "ng"); s = r.uniform(.85, 1.15); o.scale = (s,) * 3; o.location = (x + r.gauss(0, .02), y, .17); o.rotation_euler = (r.gauss(0, .05), r.gauss(0, .05), r.uniform(0, 6)); y += r.uniform(.10, .15)


def potato(i):
    def f():
        g = np.random.default_rng(i); V, F = loft([(math.sin(t), 0, 0, max(.03, math.cos(t)), max(.03, math.cos(t))) for t in np.linspace(-math.pi / 2, math.pi / 2, 13)], 22, seg=26); V = V * np.array([g.uniform(.85, 1.1), g.uniform(.8, 1.0), g.uniform(1.15, 1.45)]); a = g.uniform(0, 6, 6); V = V * (1 + .06 * np.sin(V[:, [2]] * 3 + a[0]) * np.cos(V[:, [0]] * 2.6 + a[1]) + .05 * np.sin(V[:, [1]] * 4 + a[2])); k = lambda: (lambda k: (k.set("Base Color", k.mix(k.ramp(k.noise(2.2, 6, .7), [(.50, 0.0), (.70, .55)]), (.74, .53, .27), (.24, .14, .075))), k.bump(k.noise(5, 3), .12, .02), k.m)[2])(M("pot", Roughness=.75)); return solid("potato", [((V, F, 0), None)], [once("potm", k)])
    return once(f"pot{i}", f)


def potato_plant():
    """茎と葉、根についたじゃがいも。原点は地面の高さ、下にいもがつく"""
    e = link(bpy.data.objects.new("pl", None)); r = random.Random(4); g = Geo(); lv = Geo()
    for i in range(5):
        a = i * 1.257 + .6; q = Vector((.02 * math.cos(a), .02 * math.sin(a), -.03)); d = Vector((math.cos(a) * .30, math.sin(a) * .30, 1)).normalized()
        for j in range(4):
            n = q + d * .10; g.tube(q, n, .010 - .0012 * j, 0, 8); q = n; d = (d + Vector((math.cos(a) * .18, math.sin(a) * .18, -.04))).normalized()
            if j >= 1:
                for s in (-1, 0, 1):
                    b = a + s * 1.1 + r.gauss(0, .2); ax = Vector((math.cos(b), math.sin(b), r.uniform(-.05, .35))).normalized(); sd = ax.cross(Vector((0, 0, 1))).normalized(); l = r.uniform(.075, .11); w = l * .33; lv.face([tuple(q), tuple(q + ax * l * .35 + sd * w), tuple(q + ax * l * .75 + sd * w * .75), tuple(q + ax * l - Vector((0, 0, .02))), tuple(q + ax * l * .75 - sd * w * .75), tuple(q + ax * l * .35 - sd * w)], 0)
    g.make("st", [flat("pst", (.30, .44, .14), .5)]).parent = e; lv.make("lv", [leafy("pol", [(.10, .24, .04), (.17, .34, .06), (.26, .42, .09)], .35)]).parent = e; rt = Geo()
    for i, (x, y, z, s) in enumerate(((-.085, .02, -.17, .058), (.08, -.03, -.19, .064), (.0, -.075, -.27, .070), (-.05, .05, -.33, .052), (.095, .04, -.33, .048), (-.115, -.05, -.29, .044), (.02, .03, -.41, .040))):
        o = inst(potato(i), "po", e); o.location = (x, y, z); o.scale = (s,) * 3; o.rotation_euler = (r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(0, 6)); p = Vector((0, 0, -.02)); t = Vector((x, y, z)); m = p.lerp(t, .5) + Vector((x * .5, y * .5, .02)); rt.tube(p, m, .0045, 0, 6); rt.tube(m, t, .0035, 0, 6)
    for i in range(18): a = r.uniform(0, 6.28); l = r.uniform(.10, .24); p = Vector((0, 0, -.02)); m = Vector((math.cos(a) * l * .45, math.sin(a) * l * .45, -.05 - l * .4)); rt.tube(p, m, .0025, 0, 5); rt.tube(m, m + Vector((math.cos(a) * l * .15, math.sin(a) * l * .15, -l * .6)), .0016, 0, 5)
    rt.make("rt", [flat("root", (.60, .48, .30), .8)]).parent = e; return e


# ---------- 干し柿と小屋 ----------
def kaki_mesh():
    def f():
        V, F = loft([(-.050, 0, 0, .004, .004), (-.040, 0, 0, .015, .015), (-.012, 0, 0, .030, .029), (.012, 0, 0, .033, .032), (.030, 0, 0, .025, .025), (.036, 0, 0, .008, .008)], 16, seg=20); a = np.arctan2(V[:, 1], V[:, 0]); V[:, :2] *= (1 + .07 * np.sin(a * 4 + V[:, 2] * 30))[:, None]; Q = [((V, F, 0), None)]
        for i in range(4): t = i * math.pi / 2; c, s = math.cos(t), math.sin(t); Q.append((([(0, 0, .036), (.018 * c - .012 * s, .018 * s + .012 * c, .037), (.034 * c, .034 * s, .032), (.018 * c + .012 * s, .018 * s - .012 * c, .037)], [(0, 3, 2, 1), (0, 1, 2, 3)], 1), None))
        k = M("kaki", Roughness=.42, Subsurface_Weight=.35, Subsurface_Radius=(.03, .010, .004), Subsurface_Scale=1.0); rn = k.n("ShaderNodeObjectInfo").outputs["Random"]; k.set("Base Color", k.mix(rn, (.80, .24, .035), (.58, .14, .025))); k.bump(k.noise(40, 4), .25, .004); return solid("kaki", Q, [k.m, flat("calyx", (.30, .24, .10), .8)])
    return once("kakim", f)


HUT = (7.6, 20.0)
def hut():
    """軒の深い、小さな木の小屋。正面は -Y"""
    x0, y0 = HUT; g = Geo(); w, d, h = 4.4, 3.0, 2.5
    for i in range(20): x = -w / 2 + i * w / 20; g.box((x0 + x + .006, y0, 0), (x0 + x + w / 20 - .006, y0 + .06, h), 0)
    for s in (-1, 1): a, b = sorted((s * w / 2, s * (w / 2 - .06))); g.box((x0 + a, y0, 0), (x0 + b, y0 + d, h), 0); g.face([(x0 + s * w / 2, y0, h), (x0 + s * w / 2, y0 + d, h), (x0 + s * w / 2, y0 + d / 2, h + 1.0)], 0)
    g.box((x0 - w / 2, y0 + d - .06, 0), (x0 + w / 2, y0 + d, h), 0); g.box((x0 - .5, y0 - .03, 0), (x0 + .5, y0 + .02, 2.05), 2); g.box((x0 - .56, y0 - .05, 0), (x0 - .48, y0 + .02, 2.1), 3); g.box((x0 + .48, y0 - .05, 0), (x0 + .56, y0 + .02, 2.1), 3); g.box((x0 - .56, y0 - .05, 2.03), (x0 + .56, y0 + .02, 2.12), 3)
    for s, e in ((-1, 1.35), (1, .4)):
        r0, r1 = (y0 + d / 2, h + 1.05), (y0 + d / 2 + s * (d / 2 + e), h + 1.05 - (d / 2 + e) * .62); n = len(g.V); g.V += [(x0 + x, *(r0 if j < 2 else r1)[:1], (r0 if j < 2 else r1)[1] + (.08 if j % 2 else 0)) for x in (-w / 2 - .5, w / 2 + .5) for j in range(4)]; g.F += [tuple(n + i for i in t) for t in ((0, 1, 3, 2), (4, 6, 7, 5), (1, 5, 7, 3), (0, 2, 6, 4), (2, 3, 7, 6), (0, 4, 5, 1))]; g.m += [1] * 6
    for x in (-w / 2, w / 2): g.box((x0 + x - .06, y0 - 1.0, 0), (x0 + x + .06, y0 - .88, 2.22), 3)
    g.tube((x0 - w / 2 - .3, y0 - .94, 2.16), (x0 + w / 2 + .3, y0 - .94, 2.16), .045, 4, 12); return g.make("hut", [wood("hw", (.34, .20, .11), (.56, .38, .22), (1, 1, .1)), flat("hroof", (.30, .27, .26), .8), flat("hdoor", (.30, .42, .38), .7), wood("post", (.26, .15, .08), (.44, .28, .16)), flat("bamboo", (.66, .58, .28), .45)])


def kaki_strings(n, xs, y, z=2.12, m=7, amp=.03, seed=1):
    r = random.Random(seed); st = flat("string", (.82, .74, .58), .9)
    for i, x in enumerate(xs):
        e = link(bpy.data.objects.new("ks", None)); e.location = (x, y + r.uniform(-.02, .02), z); g = Geo(); g.tube((0, 0, .06), (0, 0, -.13 * m - .05), .004, 0, 6); g.make("s", [st]).parent = e
        for j in range(m): o = inst(kaki_mesh(), "k", e); s = r.uniform(1.15, 1.45); o.scale = (s,) * 3; o.location = ((-1) ** j * .028, r.uniform(-.015, .015), -.13 * (j + .8)); o.rotation_euler = (r.gauss(0, .12), r.gauss(0, .12), r.uniform(0, 6))
        a = r.uniform(0, 6)
        for f in range(-1, n + 2): e.rotation_euler = (amp * math.sin(f * .11 + a), amp * .8 * math.sin(f * .09 + a * 2), .2 * math.sin(f * .05 + a)); e.keyframe_insert("rotation_euler", frame=f)


# ---------- ピザ窯 ----------
OVEN = (4.6, 23.6)
def oven(n=1, loc=OVEN, yaw=0.0, s=1.0):
    """正面は -Y。返り値: 親"""
    e = link(bpy.data.objects.new("oven", None)); e.location = (*loc, 0); e.rotation_euler = (0, 0, yaw); e.scale = (s,) * 3; r = random.Random(3)
    cl = M("clay", Roughness=.9); q = cl.noise(3, 6, .65); cl.set("Base Color", cl.mix(q, (.72, .50, .34), (.86, .68, .50))); cl.bump(cl.noise(14, 5), .35, .02); br = M("brick", Roughness=.9); rn = br.n("ShaderNodeNewGeometry").outputs["Random Per Island"]; br.set("Base Color", br.ramp(rn, [(0, (.46, .17, .09)), (.5, (.60, .26, .14)), (1, (.70, .38, .24))])); br.bump(br.noise(20, 4), .3, .01); mo = flat("mortar", (.62, .55, .46), .95)
    g = Geo(); W_, D_ = .85, .80; g.box((-W_ + .02, -D_ + .02, 0), (W_ - .02, D_ - .02, .86), 1)
    for l in range(9):  # れんが
        z = .005 + l * .096; o = (l % 2) * .11
        for sd in (-1, 1):
            x = -W_ - o
            while x < W_: a, b = max(x + .006, -W_), min(x + .214, W_); (b - a > .03) and g.box((a, *sorted((sd * D_, sd * (D_ - .05)))[:1], z), (b, sorted((sd * D_, sd * (D_ - .05)))[1], z + .085), 0); x += .22
            y = -D_ + .06 - o
            while y < D_ - .06: a, b = max(y + .006, -D_ + .056), min(y + .214, D_ - .056); (b - a > .03) and g.box((sorted((sd * W_, sd * (W_ - .05)))[0], a, z), (sorted((sd * W_, sd * (W_ - .05)))[1], b, z + .085), 0); y += .22
    g.box((-W_ - .06, -D_ - .12, .87), (W_ + .06, D_ + .06, .94), 2); g.make("base", [br.m, mo, flat("slab", (.55, .52, .48), .8)]).parent = e
    # ドーム: 入口の部分をあける
    R, H = .78, .72; nu, nv = 72, 26; V, F = [], []; pt = lambda k, i, j: ((R - k) * math.cos(2 * math.pi * i / nu) * math.cos(j / nv * math.pi / 2) ** .8, (R - k) * math.sin(2 * math.pi * i / nu) * math.cos(j / nv * math.pi / 2) ** .8, .94 + (H - k) * math.sin(j / nv * math.pi / 2) ** .9); inn = lambda p: p[1] < 0 and abs(p[0]) < .27 and p[2] < .94 + .20 + .17 * math.sqrt(max(0, 1 - (p[0] / .27) ** 2))
    for k in (0, .10): V += [pt(k, i, j) for j in range(nv + 1) for i in range(nu)]
    N = nu * (nv + 1)
    for k in (0, 1):
        for j in range(nv):
            for i in range(nu):
                t = [k * N + j * nu + i, k * N + j * nu + (i + 1) % nu, k * N + (j + 1) * nu + (i + 1) % nu, k * N + (j + 1) * nu + i]; c = np.mean([V[a] for a in t], 0)
                if not inn(c): F.append(tuple(t if k == 0 else t[::-1]))
    mesh("dome", V, F, cl.m, True, e); a = Geo(); y0, y1 = -.92, -.60  # 入口のアーチ
    for i in range(15):
        t0, t1 = math.pi * i / 15, math.pi * (i + 1) / 15; t0 += .012; t1 -= .012; p = lambda t, r_, y: (r_ * math.cos(t) * 1.0, y, 1.12 + r_ * math.sin(t) * .78); q8 = [p(t, rr, y) for t in (t0, t1) for rr in (.27, .385) for y in (y0, y1)]; n0 = len(a.V); a.V += q8; a.F += [tuple(n0 + v for v in f_) for f_ in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3))]; a.m += [0] * 6
    for sd in (-1, 1):
        for l in range(2): xx = sorted((sd * .27, sd * .385)); a.box((xx[0], y0, .945 + l * .09), (xx[1], y1, 1.028 + l * .09), 0)
    a.make("arch", [br.m]).parent = e; ch = Geo(); ch.tube((0, -.42, 1.45), (0, -.42, 2.15), .105, 0, 20); ch.tube((0, -.42, 2.10), (0, -.42, 2.18), .135, 0, 20); ch.make("ch", [flat("chm", (.24, .22, .21), .6)]).parent = e
    # 火と薪
    g = Geo()
    for i in range(6): x = .30 + r.uniform(-.12, .12); y = .18 + r.uniform(-.2, .2); g.tube((x - .16, y - .1, .98 + .035 * (i % 3)), (x + .14, y + .12, .99 + .04 * (i % 3)), .035, 0, 10)
    g.make("logs", [flat("log", (.08, .045, .03), .9)]).parent = e; fm = once("flame", lambda: W.emit("flame", (1, .36, .06), 14)); fi = once("flamei", lambda: W.emit("flamei", (1, .70, .22), 26))
    for i in range(9):
        V, F = loft([(0, 0, 0, .035, .035), (.06, 0, 0, .062, .062), (.16, .01, 0, .048, .048), (.28, .025, 0, .020, .020), (.36, .03, 0, .003, .003)], 14, seg=14); o = mesh("fl", V, F, fi if i % 3 == 0 else fm, True, e); x, y = .28 + r.uniform(-.16, .14), .16 + r.uniform(-.2, .22); a_ = r.uniform(0, 6); k = r.uniform(.7, 1.15) * (.7 if i % 3 == 0 else 1)
        for f in range(-1, n + 2): o.location = (x + .012 * math.sin(f * .6 + a_), y, .98); o.scale = (k * (1 + .12 * math.sin(f * .8 + a_)), k, k * (1 + .28 * math.sin(f * .9 + a_ * 2) + .12 * math.sin(f * 1.9 + a_))); o.rotation_euler = (.12 * math.sin(f * .5 + a_), .16 * math.sin(f * .7 + a_), f * .1 + a_); [o.keyframe_insert(c, frame=f) for c in ("location", "scale", "rotation_euler")]
    l = bpy.data.lights.new("fire", "POINT"); l.energy = 26; l.color = (1, .46, .14); l.shadow_soft_size = .15; o = link(bpy.data.objects.new("fire", l), e); o.location = (.12, .02, 1.18)
    for f in range(-1, n + 2): l.energy = 26 * (1 + .18 * math.sin(f * .9) + .12 * math.sin(f * 2.1)); l.keyframe_insert("energy", frame=f)
    return e


def pizza_mesh():
    """半径1"""
    def f():
        r = random.Random(5); n = 72; V = []; F = []; g = np.random.default_rng(2); wob = 1 + .025 * np.sin(np.arange(n) * 2 * np.pi / n * 5 + 1) + .015 * np.sin(np.arange(n) * 2 * np.pi / n * 11); prof = [(.02, .0), (.90, .0), (.99, .035), (1.0, .085), (.95, .125), (.88, .105), (.84, .055), (.5, .05), (.02, .05)]
        for q, z in prof: V += [(q * wob[i] * math.cos(2 * math.pi * i / n), q * wob[i] * math.sin(2 * math.pi * i / n), z) for i in range(n)]
        cr = [(l * n + i, l * n + (i + 1) % n, (l + 1) * n + (i + 1) % n, (l + 1) * n + i) for l in range(6) for i in range(n)]; to = [(l * n + i, l * n + (i + 1) % n, (l + 1) * n + (i + 1) % n, (l + 1) * n + i) for l in range(6, 8) for i in range(n)]; Q = [((V, cr, 0), None), ((V, to, 1), None)]
        blob = lambda c, rr, k, h, sd: (([(c[0], c[1], h + .035)] + [(c[0] + rr * q * (1 + .18 * math.sin(3 * t + sd) + .1 * math.sin(5 * t)) * math.cos(t), c[1] + rr * q * (1 + .18 * math.sin(3 * t + sd)) * math.sin(t), h + z) for q, z in ((.6, .032), (.9, .018), (1.0, 0)) for t in np.arange(20) * math.pi / 10], [(0, 1 + i, 1 + (i + 1) % 20) for i in range(20)] + [(1 + l * 20 + i, 21 + l * 20 + i, 21 + l * 20 + (i + 1) % 20, 1 + l * 20 + (i + 1) % 20) for l in range(2) for i in range(20)], k), None)
        for i in range(11): a = i * 2.4; d = .20 + .52 * math.sqrt((i + .5) / 11); Q.append(blob((d * math.cos(a), d * math.sin(a)), r.uniform(.10, .16), 2, .048, i))
        for i in range(7): a = i * 2.4 + 1.1; d = .16 + .52 * math.sqrt((i + .5) / 7); Q.append(blob((d * math.cos(a), d * math.sin(a)), .085, 3, .060, 0))
        for i in range(8):
            a = i * 2.4 + 2.0; d = .12 + .56 * math.sqrt((i + .5) / 8); c = Vector((d * math.cos(a), d * math.sin(a), .10)); t = r.uniform(0, 6); ax, sd = Vector((math.cos(t), math.sin(t), .12)), Vector((-math.sin(t), math.cos(t), 0)); l = .20; Q.append((([tuple(c - ax * l / 2), tuple(c + sd * .055 + Vector((0, 0, .015))), tuple(c + ax * l / 2), tuple(c - sd * .055 + Vector((0, 0, .015)))], [(0, 1, 2, 3)], 4), None))
        k = M("crust", Roughness=.75); nn = k.noise(5, 6, .7); k.set("Base Color", k.ramp(nn, [(.35, (.86, .60, .30)), (.55, (.74, .42, .15)), (.72, (.22, .09, .03))])); k.bump(nn, .4, .04); return solid("pizza", Q, [k.m, once("sauce", lambda: M("sauce", Base_Color=(.70, .10, .03), Roughness=.35, Coat_Weight=.4).m), once("mozz", lambda: M("mozz", Base_Color=(.95, .86, .62), Roughness=.3, Subsurface_Weight=.2, Subsurface_Scale=.05, Coat_Weight=.5).m), flat("tomato", (.82, .06, .03), .22), flat("basil", (.10, .34, .05), .45)])
    return once("pizzam", f)


# ---------- 食卓 ----------
TABLE = (0.0, 18.6)
def table(n=1, people=True, empty=True, wave=True, food=True):
    """木の下の長いテーブル（Y の向きに長い）。手前の席だけがあいている"""
    cx, cy = TABLE; L, Wd, H = 4.6, 1.0, .74; g = Geo(); wd = wood("tw", (.46, .28, .14), (.70, .48, .28), (1, 1, 1))
    for i in range(5): x = -Wd / 2 + i * Wd / 5; g.box((cx + x + .004, cy - L / 2, H - .05), (cx + x + Wd / 5 - .004, cy + L / 2, H), 0)
    for y in (-L / 2 + .3, L / 2 - .3):
        for x in (-.4, .4): g.box((cx + x - .045, cy + y - .045, 0), (cx + x + .045, cy + y + .045, H - .05), 0)
    for s in (-1, 1): g.box((cx + s * .92 - .15, cy - L / 2 + .1, .42), (cx + s * .92 + .15, cy + L / 2 - .1, .465), 0); [g.box((cx + s * .92 - .12, cy + y - .04, 0), (cx + s * .92 + .12, cy + y + .04, .42), 0) for y in (-1.9, 0, 1.9)]
    if empty:  # あいているいす（背もたれは手前）
        y = cy - L / 2 - .42; a = -.62; g.box((cx - .22, y - .22, .42), (cx + .22, y + .22, .46), 1)
        for x in (-.19, .19): g.box((cx + x - .022, y - .22, 0), (cx + x + .022, y - .176, .95), 1); g.box((cx + x - .022, y + .176, 0), (cx + x + .022, y + .22, .42), 1)
        for z in (.62, .76, .89): g.box((cx - .2, y - .21, z), (cx + .2, y - .185, z + .07), 1)
    g.make("table", [wd, flat("chair", (.80, .56, .22), .6)])
    if food:
        r = random.Random(7); wh, bl = once("dish", lambda: M("dish", Base_Color=(.88, .87, .83), Roughness=.25, Coat_Weight=.5).m), once("dish2", lambda: M("dish2", Base_Color=(.20, .36, .46), Roughness=.3, Coat_Weight=.5).m)
        plate = once("platem", lambda: solid("plate", [((lambda q: (q[0], q[1][:-2], 0))(loft([(0, 0, 0, .55, .55), (.03, 0, 0, .70, .70), (.12, 0, 0, 1.0, 1.0), (.13, 0, 0, .97, .97)], 12, seg=36)), None), (([(.72 * math.cos(t), .72 * math.sin(t), .05) for t in np.arange(36) * math.pi / 18], [tuple(range(36))], 0), None)], [wh])); bowl = once("bowlm", lambda: solid("bowl", [((lambda q: (q[0], q[1][:-2], 0))(loft([(0, 0, 0, .40, .40), (.05, 0, 0, .55, .55), (.35, 0, 0, .90, .90), (.62, 0, 0, 1.0, 1.0)], 14, seg=36)), None), (([(.93 * math.cos(t), .93 * math.sin(t), .47) for t in np.arange(36) * math.pi / 18], [tuple(range(36))], 1), None)], [bl, flat("rice", (.93, .91, .85), .7)]))
        put = lambda me, x, y, z, s, rot=0: (lambda o: (setattr(o, "location", (cx + x, cy + y, H + z)), setattr(o, "scale", (s,) * 3), setattr(o, "rotation_euler", (0, 0, rot)), o)[3])(inst(me, "fd"))
        bd = once("board", lambda: solid("board", [((lambda q: (q[0], q[1], 0))(loft([(0, 0, 0, 1, 1), (.06, 0, 0, 1, 1)], 3, seg=40)), None)], [wood("bdw", (.30, .17, .08), (.48, .30, .15))]))
        for y, x in ((-1.35, .02), (.25, -.03), (1.60, .04)): put(bd, x, y, 0, .25); put(pizza_mesh(), x, y, .016, .215, r.uniform(0, 6))
        for y in (-1.75, -.65, .45, 1.55):
            for s in (-1, 1): put(plate, s * .34, y, 0, .115); put(bowl, s * .33, y + .27, 0, .068)
        for i, (x, y) in enumerate(((.05, -.62), (-.05, .92))):  # サラダと、ふかしたじゃがいも
            put(bowl, x, y, 0, .165)
            for j in range(16):
                a = j * 2.4; d = .035 + .10 * math.sqrt(j / 16)
                if i: o = put(potato(j % 5), x + d * math.cos(a), y + d * math.sin(a), .095 + .02 * (j < 6), .036); o.rotation_euler = (j, j * 2, 0)
                else: q = tuft_leaf(); o = put(q, x + d * math.cos(a), y + d * math.sin(a), .085 + .03 * (j < 7), r.uniform(.05, .07), a); o.rotation_euler = (r.uniform(-.7, .7), r.uniform(-.7, .7), a)
        cup = once("cupm", lambda: solid("cup", [((lambda q: (q[0], q[1][:-2], 0))(loft([(0, 0, 0, .8, .8), (.1, 0, 0, .9, .9), (2.0, 0, 0, 1, 1)], 6, seg=24)), None), (([(.96 * math.cos(t), .96 * math.sin(t), 1.6) for t in np.arange(24) * math.pi / 12], [tuple(range(24))], 1), None)], [flat("cupc", (.92, .70, .30), .3), flat("tea", (.35, .16, .05), .1)]))
        for y in (-1.50, -.38, .70, 1.85):
            for s in (-1, 1): put(cup, s * .19, y + .04 * s, 0, .036)
        # 殻つきのピーカンナッツを小皿に
        put(plate, -.02, -2.02, 0, .10); nt = once("nutm", lambda: solid("nutm", [((lambda q: (q[0], q[1], 0))(loft([(-1.7, 0, 0, .05, .05), (-1.1, 0, 0, .7, .7), (0, 0, 0, 1, 1), (1.1, 0, 0, .7, .7), (1.7, 0, 0, .05, .05)], 14, seg=18)), None)], [flat("nut", (.36, .17, .07), .35)]))
        for j in range(12): a = j * 2.4; d = .058 * math.sqrt(j / 12); o = put(nt, -.02 + d * math.cos(a), -2.02 + d * math.sin(a), .020 + .016 * (j < 5), .0125); o.rotation_euler = (math.pi / 2, 0, a * 1.7)
    if not people: return
    who = [("f1", (.80, .42, .30), -1, -1.55), ("f0", (.30, .47, .40), 1, -1.60), ("f5", (.72, .62, .42), -1, -.52), ("f4", (.86, .68, .28), 1, -.50), ("f2", (.55, .62, .74), -1, .58), ("f3", (.60, .34, .26), 1, .60), ("f0", (.86, .82, .74), -1, 1.65), ("f1", (.42, .56, .34), 1, 1.65)]
    for i, (k, col, s, y) in enumerate(who):
        p = Person(k, f"g{i}", col); sc = (1.0, 1.05, .97, .93, 1.0, 1.02, 1.04, .96)[i]; p.arm.scale = (sc,) * 3; yaw = s * math.pi / 2; r = random.Random(i + 3); a = r.uniform(0, 6)
        for f in range(-1, n + 2):
            q = P.sit(4 + 2 * math.sin(f * .07 + a)); q["dz"] = -.415; tw = 30 * s * ez((f - 56 - 3 * i) / 14) if wave else 12 * math.sin(f * .05 + a); q["head"] = (4 + 2.5 * math.sin(f * .22 + a), 0, tw * 1.95 if wave else tw); q["chest"] = (-5 + 1.5 * math.sin(f * .13 + a), 0, tw * .75 if wave else 0)
            eat = max(0, math.sin(f * .085 + a)) ** 2; q["faR"] = (64 + 48 * eat, 0, 18); q["uaR"] = (34 + 12 * eat, -6, 0)
            if wave and i in (1, 2, 5): u = ez((f - 66 - 4 * i) / 12); S_ = "L" if s > 0 else "R"; S_ = "R" if s < 0 else "L"; q["ua" + S_] = tuple(lerp(b, c, u) for b, c in zip(q["ua" + S_], (150, (-24 if S_ == "R" else 24), 0))); q["fa" + S_] = tuple(lerp(b, c, u) for b, c in zip(q["fa" + S_], (28, (16 if S_ == "R" else -16) * math.sin(f * .62), 0)))
            p.set(q, (cx + s * .92, cy + y, 0), yaw, f)


def tuft_leaf():
    return once("sleaf", lambda: solid("sleaf", [(([(0, -1, 0), (.55, -.3, .25), (.6, .4, .1), (0, 1, .2), (-.6, .4, .15), (-.55, -.3, .2)], [(0, 1, 2, 3, 4, 5)], 0), None)], [leafy("lett", [(.22, .46, .06), (.42, .62, .14), (.30, .52, .08)], .3)], False))


def garland(n=1):
    """木から下がる、小さな電球"""
    g = Geo(); wr = flat("wire", (.06, .05, .04), .6); bl = once("bulbw", lambda: W.emit("bulbw", (1, .72, .34), 9)); V, F = loft([(-.045, 0, 0, .004, .004), (-.03, 0, 0, .022, .022), (0, 0, 0, .030, .030), (.03, 0, 0, .016, .016), (.045, 0, 0, .012, .012)], 10, seg=14); bm = once("bwm", lambda: solid("bwm", [((V, F, 0), None)], [bl]))
    for a, b in (((-2.6, 16.0, 3.0), (-.3, 23.0, 3.7)), ((2.6, 16.0, 3.0), (.9, 23.0, 3.7)), ((-2.6, 16.0, 3.0), (2.6, 16.0, 3.0))):
        q = [np.array(a) + (np.array(b) - np.array(a)) * u - np.array((0, 0, 1.0)) * 2.6 * u * (1 - u) * .8 for u in np.linspace(0, 1, 15)]
        for p1, p2 in zip(q, q[1:]): g.tube(p1, p2, .007, 0, 5)
        for p1 in q[1:-1]: o = inst(bm, "bw"); o.location = tuple(p1 - np.array((0, 0, .055)))
    for x in (-2.6, 2.6): g.tube((x, 16.0, 0), (x, 16.0, 3.05), .04, 1, 10)
    g.make("gar", [wr, wood("post", (.26, .15, .08), (.44, .28, .16))])


def birds(n, m=6, y=60, z=(14, 26), seed=2):
    r = random.Random(seed); mt = flat("bird", (.22, .24, .28), .9)
    for i in range(m):
        o = mesh("bd", [(0, .35, 0), (-.10, 0, 0), (0, -.35, 0), (.10, 0, 0), (-1.0, -.12, .28), (1.0, -.12, .28), (-.10, -.18, 0), (.10, -.18, 0)], [(0, 1, 2, 3), (1, 4, 6), (3, 7, 5)], mt); x, yy, zz, a = r.uniform(-14, 6), y + r.uniform(-8, 8), r.uniform(*z), r.uniform(0, 6)
        for f in range(-1, n + 2): o.location = (x + .11 * f, yy, zz + .4 * math.sin(f * .05 + a)); o.rotation_euler = (0, 0, -1.4); fl = math.sin(f * .75 + a); o.scale = (1, 1, 1 + 2.4 * fl); o.keyframe_insert("location", frame=f); o.keyframe_insert("rotation_euler", frame=f); o.keyframe_insert("scale", frame=f)


def leaves_fall(n, box_, m=14, seed=1, size=.05):
    me = once("fleaf", lambda: solid("fleaf", [(([(0, -1, 0), (.32, -.1, .06), (0, 1, 0), (-.32, -.1, .06)], [(0, 1, 2, 3)], 0), None)], [leafy("fleafm", [(.60, .46, .10), (.42, .46, .09), (.72, .50, .14)], .45)], False)); r = random.Random(seed)
    for i in range(m):
        o = inst(me, "lf"); o.scale = (size * r.uniform(.7, 1.2),) * 3; x, y, z = (r.uniform(*b) for b in box_); a = [r.uniform(0, 6) for _ in range(4)]
        for f in range(-1, n + 2): o.location = (x + .25 * math.sin(f * .07 + a[0]) + .004 * f, y + .15 * math.sin(f * .06 + a[1]), z - .014 * f); o.rotation_euler = (a[2] + .9 * math.sin(f * .09 + a[0]), a[3] + .06 * f, a[1] + .03 * f); o.keyframe_insert("location", frame=f); o.keyframe_insert("rotation_euler", frame=f)


def world_all(n, near=(-9, 9, -6, 17), skip=(), tbl=True, ppl=True, wave=False, fire=False):
    ground(); orchard(); big_tree(); coop(); hut(); negi_field(); oven(n if fire else 1); kaki_strings(1, np.arange(HUT[0] - 2.0, HUT[0] + 2.1, .22), HUT[1] - .94, amp=0)
    if tbl: table(n, ppl, True, wave); garland()
    grass(*near, skip=[(FX[0], FX[1] + .2, 1.6, 11.9), (-1.4, 1.4, 15.6, 21.4), (HUT[0] - 2.5, HUT[0] + 2.5, 18.8, 23), (-7.5, -4.8, 9.5, 11.6), *skip])


def grab(q, target, yaw=0.0, off=(0, .02, -.09)):
    """両手の真ん中が target に来るような立ち位置"""
    m = (P.point(q, "haR", off) + P.point(q, "haL", off)) / 2; return Vector(target) - Matrix.Rotation(yaw, 3, "Z") @ m


def pov_arm(side):
    """一人称の手もと: 手と、画面の外までのびる腕。原点は手のひら、腕は +Z へ。side: 1 右 / -1 左"""
    me = Person("hero2", "tmp"); ob = me.ob; gi = ob.vertex_groups["haR" if side > 0 else "haL"].index; keep = {v.index for v in ob.data.vertices if any(g.group == gi and g.weight > .5 for g in v.groups)}; ids = sorted(keep); mp = {a: b for b, a in enumerate(ids)}; c = np.array((side * .222, .02, .81))
    V = np.array([ob.data.vertices[a].co for a in ids]) - c; F = [tuple(mp[a] for a in p.vertices) for p in ob.data.polygons if all(a in keep for a in p.vertices)]; bpy.data.objects.remove(ob); bpy.data.objects.remove(me.arm); skin, shirt = P.mats("hero2")[2], P.mats("hero2")[0]
    a, f = loft([(.085, .003 * side, -.012, .019, .025), (.12, .003 * side, -.012, .027, .029), (.30, 0, -.01, .041, .043), (.42, 0, -.01, .045, .047)], 16, seg=24); b, g = loft([(.30, 0, -.01, .050, .052), (.315, 0, -.01, .058, .060), (.36, 0, -.01, .055, .057), (.365, 0, -.01, .056, .058), (.70, 0, -.01, .072, .074), (1.3, 0, -.01, .085, .088)], 26, seg=28)
    return link(bpy.data.objects.new("arm", solid("arm", [((V, F, 0), None), ((a, f, 0), None), ((b, g, 1), None)], [skin, shirt])))


# ---------- 後半のカット ----------
def d_open(n):
    sky(0); light(-55, 40, 3.6); world_all(n, (-12, 12, -8, 21)); birds(n, 7); S.frog_hops(n, (.35, -2.4), 1.35, 34, 13, .34, 7, .34); leaves_fall(n, ((-3, 3), (-3, 8), (1.5, 4)), 10)
    c = camera(18, 9); D = [0.0]
    for f in range(n + 3): D.append(D[-1] + lerp(.16, .035, ez(f / 34)))  # 走る → ゆっくり歩く
    def fn(f):
        y = -8.2 + D[max(0, f)]; b = lerp(.030, .010, ez(f / 40)); ph = S.PH(f, 0) * lerp(1, .62, 1); p = (.15 + .02 * math.sin(ph), y, 1.50 + b * math.sin(2 * ph)); pit = lerp(-6, 13, ez((f - 14) / 40)) - 13 * ez((f - 84) / 40); yw = 13 * ez((f - 22) / 34) - 24 * ez((f - 60) / 40) + 13 * ez((f - 100) / 28); return p, S.view(p, yw, pit), 7, .012 * math.sin(ph)
    S.cam_fn(c, n, fn)


def d_tree(n):
    sky(0); light(18, 46, 4.2); ground(); orchard(); big_tree(); garland(); leaves_fall(n, ((-2, 3), (20.5, 24), (1.5, 6)), 26, 3); grass(-4, 5, 24, 30)
    c = camera(20, 5); S.cam_fn(c, n, lambda f: ((lambda p: (p, S.view(p, 12 - 16 * f / n, 38 + 22 * ez(f / n)), 5, .05 - .08 * f / n))((-1.9 + .022 * f, 20.6 + .018 * f, 1.52 + .008 * math.sin(f * .45)))))


def d_coop(n):
    sky(0); light(-120, 36, 3.8); ground(); orchard(); coop(); grass(-10, -1, 4.5, 14.5, skip=[(-7.5, -4.8, 9.2, 11.6)], h=.12)
    flock(n, [(-4.75, 7.25, 2.6, 0, 1.15, .003), (-5.55, 7.7, -2.3, 1, 1.05, 0), (-4.15, 8.1, 1.9, 2, 1.0, .004), (-5.0, 8.7, -.9, 0, 1.0, 0), (-6.1, 8.4, .8, 1, 1.0, .005), (-3.7, 9.2, 2.8, 1, .95, 0), (-6.3, 7.1, -1.2, 2, 1.05, 0)])
    c = camera(23, 4.5); S.cam_fn(c, n, lambda f: ((lambda p: (p, S.view(p, 11 - 5 * f / n, -15 + 3 * f / n), 1.9, 0))((-4.25 - .10 * f / n, 5.5 + .007 * f, lerp(1.40, .84, ez(f / 42)) + .006 * math.sin(f * .45)))))


def d_potato(n):
    sky(0); light(-65, 44, 3.8); ground(); orchard(); T = Vector((5.4, 13.6, 0)); [ridge(T.x + d, T.y - 2.2, T.y + 5, .95, .16) for d in (-1.05, 0, 1.05)]; grass(-1, 11, 16, 24); r = random.Random(3); top = .14
    for dx in (-1.05, 0, 1.05):
        for y in np.arange(.75, 4.6, .55):
            e = potato_plant(); e.location = (T.x + dx, T.y + y, top); e.rotation_euler = (0, 0, r.uniform(0, 6))
    for i in range(7): o = inst(potato(i % 6), "dug"); s = r.uniform(.045, .065); o.scale = (s,) * 3; o.location = (T.x - .42 + .13 * (i % 4) - .05, T.y - .12 - .14 * (i // 4) - .05 * (i % 2), top + .03 - .02 * (i % 4 == 0)); o.rotation_euler = (1.4, i, i * 2.0)
    pl = potato_plant(); lift = lambda f: .02 * math.sin(f * 1.1) * (8 < f < 24) + .06 * ez((f - 8) / 14) + .33 * ez((f - 22) / 13); cam_ = lambda f: Vector((T.x + .10, T.y - .84 - .06 * ez((f - 22) / 14), .90 + .005 * math.sin(f * .4))); A = [(sd, pov_arm(sd)) for sd in (-1, 1)]
    for f in range(-1, n + 2):
        z = lift(f); pl.location = (T.x, T.y, top + z); pl.rotation_euler = (-.75 * ez((f - 26) / 14), .06 * math.sin(f * .16) * ez((f - 30) / 10), .25 * ez((f - 30) / 30)); pl.keyframe_insert("location", frame=f); pl.keyframe_insert("rotation_euler", frame=f)
        for sd, o in A:  # 手は茎の根もと、ひじは画面の下のすみへ
            hd = pl.matrix_basis @ Vector((sd * .040, -.030, .075 + .012 * sd)); el = cam_(f) + Vector((sd * .34, .02, -.46)); d = (el - hd).normalized(); x = (Vector((sd, 0, 0)) * .55 + Vector((0, -.4, .7))).normalized() * sd; y = d.cross(x).normalized(); x = y.cross(d); o.location = hd; o.rotation_mode = "QUATERNION"; o.rotation_quaternion = Matrix((x, y, d)).transposed().to_quaternion(); o.keyframe_insert("location", frame=f); o.keyframe_insert("rotation_quaternion", frame=f)
    cr = once("crumb", lambda: solid("crumb", [((lambda q: (q[0], q[1], 0))(loft([(-1, 0, 0, .2, .2), (-.4, 0, 0, .9, .8), (.4, 0, 0, .8, .9), (1, 0, 0, .2, .2)], 6, seg=8)), None)], [soil()], False))
    for i in range(70):  # こぼれる土
        o = inst(cr, "cr"); s = r.uniform(.006, .020); o.scale = (s,) * 3; t0 = r.uniform(20, 46); a, d = r.uniform(0, 6.28), r.uniform(.02, .17); z0 = lift(t0) - r.uniform(.05, .3)
        for f in range(-1, n + 2): t = max(0, f - t0) / 24; o.location = (T.x + d * math.cos(a) * (1 + t), T.y + d * math.sin(a) * (1 + t), max(top + .005, top + z0 - 4.9 * t * t) if f >= t0 else -1); o.keyframe_insert("location", frame=f)
    for i in range(90): o = inst(cr, "cl"); s = r.uniform(.012, .035); o.scale = (s,) * 3; a, d = r.uniform(0, 6.28), r.uniform(.08, .34); o.location = (T.x + d * math.cos(a), T.y + d * math.sin(a), top + .005 - .25 * max(0, d - .3))
    c = camera(22, 4)
    S.cam_fn(c, n, lambda f: (tuple(cam_(f)), (T.x + .01, T.y - .02, top + .06 + .50 * lift(f)), None, .04)); rim_ = area((T.x - 1.2, T.y - .3, 1.6), T, 1.0, 14, (1, .9, .75)); rim_.visible_camera = False


def d_negi(n):
    sky(0); light(35, 32, 4.0); ground(); orchard(); hut(); negi_field(1.0, 14); grass(-2, 14, 12, 22, skip=[(3.4, 8.4, 11, 14.4), (5, 10.2, 18.8, 23)]); grass(8.4, 12, 1, 12); grass(0, 3, 1, 12)
    c = camera(20, 4); S.cam_fn(c, n, lambda f: ((lambda p: (p, S.view(p, 3 - 4 * f / n, -13 + 5 * f / n), 1.7, 0))((5.92, 1.6 + .040 * f, lerp(.86, .98, f / n) + .008 * math.sin(f * .42)))))


def d_kaki(n):
    sky(0); light(200, 34, 3.8); ground(); orchard(); hut(); grass(3, 13, 14, 19, skip=[(5, 10.2, 18.8, 23)]); kaki_strings(n, np.arange(HUT[0] - 2.1, HUT[0] + 2.2, .20), HUT[1] - .94, amp=.035, m=8)
    c = camera(24, 2.6); S.cam_fn(c, n, lambda f: ((lambda p: (p, (HUT[0] - .15 + .004 * f, HUT[1] - .94, 1.78), .95 + .1 * f / n, .03))((HUT[0] - .95 + .013 * f, HUT[1] - 1.75 + .002 * f, 1.42 + .006 * math.sin(f * .4)))))


def d_pizza(n):
    sky(.15); light(205, 30, 2.8, (1, .80, .56)); ground(); orchard(); big_tree(); oven(n); grass(1, 10, 24.5, 29); ox, oy = OVEN; out = lambda f: ez((f - 8) / 26); h = Person("hero2", "me"); h.eyes = []; e = link(bpy.data.objects.new("peel", None)); wd = wood("pw", (.62, .42, .22), (.80, .60, .36)); g = Geo(); g.box((-.20, -.20, 0), (.20, .20, .012), 0); g.tube((0, -.18, .006), (0, -1.30, .006), .016, 0, 12); g.make("pe", [wd]).parent = e; pz = inst(pizza_mesh(), "pz", e); pz.location = (0, 0, .014); pz.scale = (.185,) * 3
    for f in range(-1, n + 2):
        u = out(f); y = oy - .10 - .98 * u; z = .975 + .13 * u; e.location = (ox - .02, y, z); e.rotation_euler = (.16 * u, 0, .10 * ez((f - 36) / 20)); e.keyframe_insert("location", frame=f); e.keyframe_insert("rotation_euler", frame=f)
        q = {"root": (-6, 0, 0), "chest": (-6, 0, -10), "head": (0, 0, 0), "uaR": (6 + 10 * (1 - u), -6, 0), "faR": (72, 0, 20), "uaL": (36 + 14 * (1 - u), 4, 0), "faL": (46, 0, -26)}; m = (P.point(q, "haR") + P.point(q, "haL")) / 2; h.set(q, (ox - .02 - m.x, oy - 1.08 - .68 - m.y + .05 * (1 - u), 1.105 - .03 - m.z), 0, f); h.eyes.append(h.eye.copy())
    h.ob.hide_render = True; c = camera(23, 5)
    S.cam_fn(c, n, lambda f: (tuple(h.eyes[-1] + Vector((.05, .30 - .06 * out(f), .02 + .006 * math.sin(f * .4)))), (ox, oy - .50 - .50 * out(f), 1.16 - .10 * out(f)), None, .02))


def d_table(n):
    sky(.40, 1.05); light(-128, 30, 3.6, (1, .74, .46)); world_all(n, (-6, 6, 12, 26), wave=True); birds(n, 4, 70); leaves_fall(n, ((-3, 3), (15, 21), (1.5, 4.5)), 16, 5); cx, cy = TABLE; fg = W.frog(s=.17); fg.location = (cx + .40, cy - 2.12, .74); fg.rotation_euler = (0, 0, math.pi + .3)
    c = camera(20, 6); S.cam_fn(c, n, lambda f: ((lambda p: (p, S.view(p, 2 * math.sin(f * .02), lerp(-5, -11, ez(f / (n * .9)))), lerp(5.0, 2.6, ez(f / n)), 0))((.06 + .012 * math.sin(f * .23), lerp(11.6, 14.75, ez((f + 12) / (n + 6))), 1.53 + .012 * abs(math.sin(f * .23))))))


def d_home(n):
    sky(1.0, 1.05); light(-48, 16, 4.6, (1, .60, .30)); world_all(n, (-10, 10, 4, 24), fire=True); birds(n, 6, 80, (18, 32), 5); leaves_fall(n, ((-4, 4), (6, 14), (1, 5)), 12, 8); x, y = -.62, 6.6; g = Geo(); g.box((x - .05, y - .05, 0), (x + .05, y + .05, .98), 0); g.box((x - .50, y - .075, .62), (x + .50, y - .045, .96), 1); g.make("sign", [wood("post", (.26, .15, .08), (.44, .28, .16)), wood("sgn", (.60, .40, .22), (.78, .58, .36))])
    t = inst(W.glyph("おかえり", .205, .006, flat("ink", (.16, .075, .035), .7)), "tx"); t.location = (x, y - .078, .775); t.rotation_euler = (math.pi / 2, 0, 0); fr = W.frog(s=.30)
    for f in range(-1, n + 2): b = 1 + .025 * math.sin(f * .22); fr.location = (x + .02, y - .02, .975); fr.scale = (.30 / b ** .5, .30 / b ** .5, .30 * b); fr.rotation_euler = (0, 0, math.pi + .35 - .75 * ez((f - 40) / 22) * 0 + .06 * math.sin(f * .1)); [fr.keyframe_insert(k, frame=f) for k in ("location", "scale", "rotation_euler")]
    k = area((x + .8, y - 2.2, 2.2), (x, y, .9), 1.0, 26, (1, .82, .62)); k.visible_camera = False
    c = camera(22, 5.6); S.cam_fn(c, n, lambda f: ((lambda p: (p, S.view(p, -1.5, lerp(9, 17, ez(f / n))), lerp(2.6, 5.5, ez((f - 30) / 40)), 0))((-.30 + .10 * f / n, lerp(4.35, 3.75, ez(f / n)), lerp(1.12, 1.42, ez(f / n))))))


FN = {"popen": d_open, "ptree": d_tree, "pcoop": d_coop, "ppotato": d_potato, "pnegi": d_negi, "pkaki": d_kaki, "ppizza": d_pizza, "ptable": d_table, "home": d_home}
