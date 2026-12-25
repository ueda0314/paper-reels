"""Blender（bpy）用の部品: 質感・床・食べ物・菌・光。1単位 = 10cm。素材はすべて計算で作る（外部素材なし）"""
import math, random
import bpy, numpy as np
from mathutils import Vector

C = bpy.context


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = C.scene
    s.world = bpy.data.worlds.new("w")
    return s


def link(o, parent=None):
    C.scene.collection.objects.link(o)
    if parent: o.parent = parent
    return o


def mesh(name, v, f, mat=None, smooth=False, parent=None):
    m = bpy.data.meshes.new(name); m.from_pydata([tuple(map(float, p)) for p in v], [], [tuple(map(int, q)) for q in f]); m.update()
    if smooth: m.polygons.foreach_set("use_smooth", [True] * len(m.polygons))
    o = bpy.data.objects.new(name, m)
    if mat: m.materials.append(mat)
    return link(o, parent)


def box(name, size, loc, mat, bevel=0.0, parent=None, seg=3):
    x, y, z = [s / 2 for s in size]
    v = [(a * x, b * y, c * z) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]
    o = mesh(name, v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], mat, parent=parent)
    o.location = loc
    if bevel:
        b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = seg
        o.data.polygons.foreach_set("use_smooth", [True] * 6)
    return o


# ---------- 質感 ----------
class M:
    """ノードを短く書くための小さな道具"""
    def __init__(self, name, **p):
        self.m = bpy.data.materials.new(name); self.m.use_nodes = True
        self.t = self.m.node_tree; self.b = next(n for n in self.t.nodes if n.type == "BSDF_PRINCIPLED")
        self.out = next(n for n in self.t.nodes if n.type == "OUTPUT_MATERIAL")
        self.co = self.n("ShaderNodeTexCoord").outputs["Object"]
        for k, v in p.items(): self.set(k.replace("_", " "), v)

    def n(self, kind, **a):
        x = self.t.nodes.new(kind)
        for k, v in a.items(): setattr(x, k, v)
        return x

    def set(self, k, v):
        i = self.b.inputs[k]
        if isinstance(v, bpy.types.NodeSocket): self.t.links.new(v, i)
        elif isinstance(v, (tuple, list)) and len(v) == 3 and i.type == "RGBA": i.default_value = (*v, 1)
        else: i.default_value = v

    def put(self, node, i, v):
        i = node.inputs[i]
        if isinstance(v, bpy.types.NodeSocket): self.t.links.new(v, i)
        else: i.default_value = v

    def scale(self, s, src=None):
        x = self.n("ShaderNodeMapping"); self.put(x, "Vector", src or self.co); x.inputs["Scale"].default_value = s
        return x.outputs[0]

    def noise(self, scale, detail=4, rough=.55, vec=None, dist=0):
        x = self.n("ShaderNodeTexNoise"); self.put(x, "Vector", vec or self.co)
        self.put(x, "Scale", scale); self.put(x, "Detail", detail); self.put(x, "Roughness", rough); self.put(x, "Distortion", dist)
        return x.outputs[0]

    def voro(self, scale, vec=None, out="Distance", feature="F1"):
        x = self.n("ShaderNodeTexVoronoi", feature=feature); self.put(x, "Vector", vec or self.co); self.put(x, "Scale", scale)
        return x.outputs[out]

    def ramp(self, fac, stops):
        x = self.n("ShaderNodeValToRGB"); self.put(x, 0, fac); e = x.color_ramp.elements
        while len(e) < len(stops): e.new(.5)
        for q, (p, c) in zip(e, stops): q.position = p; q.color = (*c, 1) if isinstance(c, tuple) else (c, c, c, 1)
        return x.outputs[0]

    def math(self, op, a, b=0.0, c=None):
        x = self.n("ShaderNodeMath", operation=op); self.put(x, 0, a); self.put(x, 1, b)
        if c is not None: self.put(x, 2, c)
        return x.outputs[0]

    def mix(self, f, a, b):
        x = self.n("ShaderNodeMix", data_type="RGBA"); self.put(x, 0, f)
        for i, v in ((6, a), (7, b)): self.put(x, i, (*v, 1) if isinstance(v, tuple) else v)
        return x.outputs[2]

    def bump(self, h, strength=.3, dist=.02, normal=None):
        x = self.n("ShaderNodeBump"); self.put(x, "Height", h); self.put(x, "Strength", strength); self.put(x, "Distance", dist)
        if normal: self.put(x, "Normal", normal)
        self.set("Normal", x.outputs[0]); return x.outputs[0]


def plain(name, col, rough=.5, metal=0.0, **k):
    return M(name, Base_Color=col, Roughness=rough, Metallic=metal, **k).m


def m_tile():
    k = M("tile"); rnd = k.n("ShaderNodeObjectInfo").outputs["Random"]
    marb = k.noise(1.1, 7, .62, dist=1.2)
    base = k.ramp(marb, [(.3, (.40, .35, .285)), (.55, (.53, .475, .395)), (.75, (.62, .565, .485))])
    k.set("Base Color", k.mix(k.math("MULTIPLY", rnd, .25), base, (.36, .305, .24)))
    k.set("Roughness", k.ramp(k.noise(3, 5), [(.3, .13), (.75, .32)]))
    k.set("Coat Weight", .5); k.set("Coat Roughness", .06); k.bump(k.noise(2.2, 3), .12, .03); return k.m


def m_steel():
    k = M("steel", Metallic=1.0); g = k.noise(6, 6, .7, vec=k.scale((1, 60, 1)))
    k.set("Base Color", k.ramp(g, [(.3, .42), (.7, .66)])); k.set("Roughness", k.ramp(g, [(.3, .2), (.7, .38)])); k.bump(g, .12, .005); return k.m


def m_wood():
    k = M("wood"); g = k.noise(2.2, 8, .65, vec=k.scale((.35, 5, 1)), dist=1.5); f = k.noise(20, 4, .6, vec=k.scale((.25, 9, 1)))
    c = k.ramp(g, [(.25, (.36, .19, .085)), (.5, (.56, .33, .16)), (.75, (.68, .44, .24))])
    k.set("Base Color", k.mix(k.math("MULTIPLY", f, .45), c, (.27, .13, .055))); k.set("Roughness", .33); k.set("Coat Weight", .3)
    k.set("Coat Roughness", .15); k.bump(f, .12, .008); return k.m


def m_melon():
    """スイカの断面: 中心からの距離で 赤 → 白 → 緑の皮"""
    k = M("melon"); s = k.n("ShaderNodeSeparateXYZ"); k.put(s, 0, k.co)
    r = k.math("SQRT", k.math("ADD", k.math("POWER", s.outputs[0], 2.0), k.math("POWER", s.outputs[1], 2.0)))
    n = k.noise(5, 5, .6); r2 = k.math("ADD", r, k.math("MULTIPLY", k.math("SUBTRACT", n, .5), .07))
    fl = k.mix(k.ramp(k.noise(9, 6, .7), [(.35, 0.0), (.7, 1.0)]), (.62, .018, .022), (.80, .085, .055))
    c = k.mix(k.ramp(r2, [(.80, 0.0), (.905, 1.0)]), fl, (.80, .74, .50))
    ang = k.math("ARCTAN2", s.outputs[1], s.outputs[0])
    st = k.math("SINE", k.math("ADD", k.math("MULTIPLY", ang, 34.0), k.math("MULTIPLY", k.noise(4, 4), 9.0)))
    skin = k.mix(k.ramp(st, [(.35, 0.0), (.6, 1.0)]), (.012, .055, .012), (.10, .24, .045))
    k.set("Base Color", k.mix(k.ramp(r, [(.965, 0.0), (.985, 1.0)]), c, skin))
    k.set("Subsurface Weight", .22); k.set("Subsurface Radius", (.12, .04, .02)); k.set("Subsurface Scale", .5)
    k.set("Roughness", k.ramp(k.noise(14, 4), [(.35, .12), (.7, .42)])); k.set("Coat Weight", .6); k.set("Coat Roughness", .08)
    b = k.bump(k.voro(26), .35, .03); k.bump(k.noise(7, 6, .7), .5, .05, normal=b); return k.m


def m_bread():
    k = M("bread"); at = k.n("ShaderNodeAttribute", attribute_name="crust").outputs["Fac"]
    v = k.voro(11, vec=None); v2 = k.voro(27); h = k.math("ADD", k.ramp(v, [(.05, 0.0), (.38, 1.0)]), k.math("MULTIPLY", v2, .6))
    crumb = k.mix(k.ramp(v, [(.0, 0.0), (.3, 1.0)]), (.60, .43, .25), (.86, .74, .55))
    crust = k.mix(k.noise(6, 5), (.24, .085, .022), (.50, .235, .075))
    k.set("Base Color", k.mix(at, crumb, crust)); k.set("Roughness", .82); k.set("Subsurface Weight", .15); k.set("Subsurface Scale", .2)
    k.bump(h, .8, .035); return k.m


def m_gummy(col=(.85, .06, .03)):
    k = M("gummy", Base_Color=col, Roughness=.16, IOR=1.42, Transmission_Weight=.72, Subsurface_Weight=.4, Subsurface_Scale=.4, Coat_Weight=.4)
    k.bump(k.noise(9, 3), .12, .02); return k.m


def m_germ(e=.6):
    k = M("germ", Base_Color=(.16, .72, .10), Roughness=.35, Subsurface_Weight=.3, Subsurface_Scale=.05, Emission_Color=(.18, 1.0, .10), Emission_Strength=e)
    return k.m


def m_water(tint=(1, .93, .92)):
    return M("water", Base_Color=tint, Roughness=.02, IOR=1.33, Transmission_Weight=1.0).m


# ---------- 床 ----------
def tiles(n0, n1, m0, m1, size=3.0, mat=None):
    mat = mat or m_tile(); src = None
    k = M("grout", Roughness=.9); k.set("Base Color", k.mix(k.noise(8, 5), (.20, .18, .155), (.36, .33, .29))); k.bump(k.noise(30, 4), .6, .01)
    box("grout", ((n1 - n0) * size, (m1 - m0) * size, .1), ((n0 + n1) / 2 * size, (m0 + m1) / 2 * size, -.075), k.m)
    rng = random.Random(4)
    for i in range(n0, n1):
        for j in range(m0, m1):
            loc = ((i + .5) * size, (j + .5) * size, -.1)
            if src is None: src = o = box("t", (size - .07, size - .07, .2), loc, mat, .035)
            else:
                o = link(bpy.data.objects.new("t", src.data)); o.location = loc
                b = o.modifiers.new("b", "BEVEL"); b.width = .035; b.segments = 3
            o.rotation_euler = (rng.uniform(-.0015, .0015), rng.uniform(-.0015, .0015), 0)
            # 模様がタイルごとに変わるよう、中身だけ90度ずつ回す
            o.rotation_euler.z = rng.choice([0, 1, 2, 3]) * math.pi / 2


def carpet(cx, cy, w, h, dens=520, length=.17, z=0, seed=1, parent=None):
    rng = np.random.default_rng(seed); n = int(w * h * dens)
    P = np.c_[rng.uniform(-w / 2, w / 2, n), rng.uniform(-h / 2, h / 2, n)]
    a = rng.uniform(0, 2 * np.pi, n); L = length * rng.uniform(.7, 1.15, n); ln = rng.uniform(.3, 1.3, n); wd = .0085
    d = np.c_[np.cos(a), np.sin(a)]; s = np.c_[-d[:, 1], d[:, 0]] * wd; V = []
    for u, q in ((0, 1), (.4, 1), (.75, .9), (1, .35)):
        c = P + d * (L * ln * u ** 2)[:, None]; zz = L * (u - .25 * ln * u * u)
        V += [np.c_[c - s * q, zz], np.c_[c + s * q, zz]]
    V = np.stack(V, 1).reshape(-1, 3); b = np.arange(n)[:, None] * 8
    F = np.concatenate([b + np.array([i, i + 1, i + 3, i + 2]) for i in (0, 2, 4)])
    k = M("carpet", Roughness=.9, Sheen_Weight=.3); isl = k.n("ShaderNodeNewGeometry").outputs["Random Per Island"]
    k.set("Base Color", k.ramp(isl, [(0, (.045, .075, .13)), (.55, (.085, .135, .215)), (1, (.20, .27, .37))]))
    m = bpy.data.meshes.new("c"); m.from_pydata(V, [], F.tolist()); m.materials.append(k.m); m.polygons.foreach_set("use_smooth", [True] * len(F)); m.update()
    o = link(bpy.data.objects.new("carpet", m), parent); o.location = (cx, cy, z)
    box("cb", (w, h, .06), (cx, cy, z - .03), plain("cb", (.03, .045, .08), .95), parent=parent); return o


# ---------- 食べ物 ----------
def melon(loc=(0, 0, 0), rot=(0, 0, 0), R=1.15, th=.36, half=.48, drops=26):
    """くし形に切ったスイカ1切れ。原点は切れ目の真ん中、底が z=0"""
    e = link(bpy.data.objects.new("melon", None)); nr, na = 26, 26; V, F = [], []
    rng = random.Random(3)
    for z in (0, 1):
        for i in range(nr + 1):
            for j in range(na + 1):
                r = .05 + .95 * i / nr; a = -half + 2 * half * j / na
                V.append((r * math.cos(a), r * math.sin(a), z * th / R))
    N = (nr + 1) * (na + 1); g = lambda z, i, j: z * N + i * (na + 1) + j
    for i in range(nr):
        for j in range(na):
            F += [(g(0, i, j), g(0, i, j + 1), g(0, i + 1, j + 1), g(0, i + 1, j)), (g(1, i, j), g(1, i + 1, j), g(1, i + 1, j + 1), g(1, i, j + 1))]
        F += [(g(0, i, 0), g(0, i + 1, 0), g(1, i + 1, 0), g(1, i, 0)), (g(0, i, na), g(1, i, na), g(1, i + 1, na), g(0, i + 1, na))]
    for j in range(na):
        F += [(g(0, 0, j), g(1, 0, j), g(1, 0, j + 1), g(0, 0, j + 1)), (g(0, nr, j), g(0, nr, j + 1), g(1, nr, j + 1), g(1, nr, j))]
    o = mesh("flesh", V, F, m_melon(), True, e); o.scale = (R, R, R); o.location = (-.62 * R, 0, 0)
    b = o.modifiers.new("b", "BEVEL"); b.width = .022; b.segments = 3; b.limit_method = "ANGLE"
    seed = plain("seed", (.012, .007, .005), .22, Coat_Weight=.6); w = m_water()
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12); sp = C.object; sm = sp.data; bpy.data.objects.remove(sp)
    sm.polygons.foreach_set("use_smooth", [True] * len(sm.polygons)); dm = sm.copy(); sm.materials.append(seed); dm.materials.append(w)
    for z in (0, 1):
        for i in range(9):
            r = (.40 + .27 * ((i * .618) % 1)) * R; a = (-half + .1) + (2 * half - .2) * (i + .5) / 9
            q = link(bpy.data.objects.new("seed", sm), e); q.location = (r * math.cos(a) - .62 * R, r * math.sin(a), z * th + (-.004 if z else .004))
            q.scale = (.062, .036, .022); q.rotation_euler = (0, 0, a + rng.uniform(-.4, .4))
    for i in range(drops):
        r = rng.uniform(.15, .88) * R; a = rng.uniform(-half * .9, half * .9); s = rng.uniform(.008, .026)
        q = link(bpy.data.objects.new("drop", dm), e); q.location = (r * math.cos(a) - .62 * R, r * math.sin(a), th + s * .15); q.scale = (s, s, s * .6)
    e.location = loc; e.rotation_euler = rot; return e


def bread(loc=(0, 0, 0), rot=(0, 0, 0), butter=False, W=1.05, th=.2):
    e = link(bpy.data.objects.new("bread", None)); n = 88; out = []
    for i in range(n):  # 山形食パンの輪郭
        t = 2 * math.pi * i / n; x, y = math.cos(t), math.sin(t); p = (abs(x) ** 5 + abs(y) ** 5) ** -.2; x *= p; y *= p
        if y > .25: x *= 1 + .11 * math.sin((y - .25) / .75 * math.pi); y += .07 * math.cos(x * 2.0)
        out.append((x * W / 2, y * W / 2))
    V, F, cr = [], [], []; rings = 9
    for z in (0, 1):
        for k in range(rings + 1):
            s = 1 - k / rings * .98 if k else 1
            if k == 1: s = .955
            for x, y in out: V.append((x * s, y * s, z * th + (0 if k else (.02 if z == 0 else -.02)))); cr.append(1.0 if k == 0 else (.75 if k == 1 else 0.0))
    N = (rings + 1) * n; g = lambda z, k, i: z * N + k * n + i % n
    for i in range(n):
        F.append((g(0, 0, i), g(0, 0, i + 1), g(1, 0, i + 1), g(1, 0, i)))
        for k in range(rings): F += [(g(1, k, i), g(1, k, i + 1), g(1, k + 1, i + 1), g(1, k + 1, i)), (g(0, k, i), g(0, k + 1, i), g(0, k + 1, i + 1), g(0, k, i + 1))]
    F += [tuple(g(1, rings, i) for i in range(n)), tuple(g(0, rings, n - 1 - i) for i in range(n))]
    o = mesh("br", V, F, m_bread(), True, e); at = o.data.attributes.new("crust", "FLOAT", "POINT"); at.data.foreach_set("value", cr)
    if butter:
        k = M("butter", Base_Color=(.93, .66, .17), Roughness=.2, Subsurface_Weight=.4, Subsurface_Scale=.15, Coat_Weight=.5); k.bump(k.noise(4, 4), .5, .05)
        V, F = [], []; m = 60
        for z, s0 in ((0, 1), (.03, 1.0), (.05, .94), (.05, .5), (.055, .02)):
            for i in range(m):
                a = 2 * math.pi * i / m; r = .40 * (1 + .10 * math.sin(3 * a + 1) + .06 * math.sin(7 * a)) * s0; V.append((r * math.cos(a), r * math.sin(a) - .03, th + z))
        for l in range(4):
            for i in range(m): F.append((l * m + i, l * m + (i + 1) % m, (l + 1) * m + (i + 1) % m, (l + 1) * m + i))
        F.append(tuple(4 * m + i for i in range(m))); mesh("spread", V, F, k.m, True, e)
        box("pat", (.27, .25, .11), (.05, .02, th + .09), k.m, .03, e).rotation_euler = (.05, .04, .4)
    e.location = loc; e.rotation_euler = rot; return e


def gummy(loc=(0, 0, 0), rot=(0, 0, 0), s=1.0, col=(.85, .06, .03)):
    """クマ形グミ（あおむけ、底が z=0）"""
    P = [(0, -.02, .16, .25, .29, .17), (0, .36, .19, .205, .185, .17), (-.165, .50, .17, .085, .085, .08), (.165, .50, .17, .085, .085, .08),
         (0, .34, .335, .10, .075, .07), (-.075, .43, .325, .028, .028, .03), (.075, .43, .325, .028, .028, .03),
         (-.20, .10, .27, .085, .13, .085), (.20, .10, .27, .085, .13, .085), (-.17, -.27, .23, .115, .13, .15), (.17, -.27, .23, .115, .13, .15)]
    obs = []
    for x, y, z, a, b, c in P:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=18, location=(x, y, z)); o = C.object; o.scale = (a, b, c); obs.append(o)
    bpy.ops.object.select_all(action="DESELECT")
    for o in obs: o.select_set(True)
    C.view_layer.objects.active = obs[0]; bpy.ops.object.join(); o = C.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    r = o.modifiers.new("r", "REMESH"); r.mode = "VOXEL"; r.voxel_size = .011; r.use_smooth_shade = True
    q = o.modifiers.new("s", "SMOOTH"); q.factor = .5; q.iterations = 6
    o.data.materials.clear(); o.data.materials.append(m_gummy(col)); o.location = loc; o.rotation_euler = rot; o.scale = (s, s, s); return o


# ---------- 菌 ----------
def germ_mesh(mat=None):
    """長さ1・太さ約0.45のカプセル形"""
    V, F = [], []; n, m = 14, 6; R = .23
    prof = [(-.5 + R - R * math.cos(t), R * math.sin(t)) for t in np.linspace(0.12, math.pi / 2, m)]; prof += [(-x, r) for x, r in reversed(prof)]
    for x, r in prof: V += [(x, r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n)) for i in range(n)]
    for l in range(len(prof) - 1): F += [(l * n + i, l * n + (i + 1) % n, (l + 1) * n + (i + 1) % n, (l + 1) * n + i) for i in range(n)]
    F += [tuple(range(n))[::-1], tuple((len(prof) - 1) * n + i for i in range(n))]
    me = bpy.data.meshes.new("germ"); me.from_pydata(V, [], F); me.polygons.foreach_set("use_smooth", [True] * len(F)); me.materials.append(mat or m_germ()); me.update(); return me


# ---------- カメラ・光・アニメ ----------
def camera(lens=50, fstop=2.8, focus=None):
    c = bpy.data.cameras.new("cam"); o = link(bpy.data.objects.new("cam", c)); c.lens = lens; c.sensor_fit = "VERTICAL"; c.sensor_height = 36; c.clip_start = .01; c.clip_end = 500
    c.dof.use_dof = True; c.dof.aperture_fstop = fstop; C.scene.camera = o; return o


def look(cam, p, t, roll=0.0):
    p, t = Vector(p), Vector(t); q = (t - p).to_track_quat("-Z", "Y"); e = q.to_matrix().to_euler(); cam.location = p; cam.rotation_mode = "QUATERNION"
    from mathutils import Quaternion
    cam.rotation_quaternion = q @ Quaternion((0, 0, 1), roll)


def key_cam(cam, keys, ease=False):
    """keys: [(frame, 位置, 注視点, ピント距離 or None)] をコマごとに補間して打つ"""
    f0, f1 = keys[0][0], keys[-1][0]; last = None
    for f in range(f0 - 1, f1 + 2):
        i = 0
        while i < len(keys) - 2 and f >= keys[i + 1][0]: i += 1
        a, b = keys[i], keys[i + 1]; u = (f - a[0]) / max(1, b[0] - a[0])
        if ease: u = min(1, max(0, u)); u = u * u * (3 - 2 * u)
        L = lambda p, q: tuple(x + (y - x) * u for x, y in zip(p, q))
        look(cam, L(a[1], b[1]), L(a[2], b[2]))
        if last is not None and last.dot(cam.rotation_quaternion) < 0: cam.rotation_quaternion.negate()
        last = cam.rotation_quaternion.copy()
        fa = a[3] if len(a) > 3 and a[3] else (Vector(a[2]) - Vector(a[1])).length; fb = b[3] if len(b) > 3 and b[3] else (Vector(b[2]) - Vector(b[1])).length
        cam.data.dof.focus_distance = fa + (fb - fa) * u
        cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_quaternion", frame=f); cam.data.dof.keyframe_insert("focus_distance", frame=f)


def anim(o, fn, f0, f1):
    """fn(frame) -> (位置, 回転) をコマごとに打つ"""
    for f in range(f0 - 1, f1 + 2):
        p, r = fn(f); o.location = p; o.rotation_euler = r
        o.keyframe_insert("location", frame=f); o.keyframe_insert("rotation_euler", frame=f)


def area(loc, target, size, power, col=(1, 1, 1), sy=None):
    l = bpy.data.lights.new("a", "AREA"); l.energy = power; l.size = size; l.color = col
    if sy: l.shape = "RECTANGLE"; l.size_y = sy
    o = link(bpy.data.objects.new("a", l)); o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return o


def sun(rot, power, col=(1, .93, .82), ang=.012):
    l = bpy.data.lights.new("s", "SUN"); l.energy = power; l.color = col; l.angle = ang
    o = link(bpy.data.objects.new("s", l)); o.rotation_euler = rot; return o


def world(col, power):
    w = C.scene.world; w.use_nodes = True; b = next((n for n in w.node_tree.nodes if n.type == "BACKGROUND"), None)
    if b is None:
        b = w.node_tree.nodes.new("ShaderNodeBackground"); o = w.node_tree.nodes.new("ShaderNodeOutputWorld"); w.node_tree.links.new(b.outputs[0], o.inputs[0])
    b.inputs[0].default_value = (*col, 1); b.inputs[1].default_value = power
