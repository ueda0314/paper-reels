"""キャラクター案。原点は足元の真ん中（z=0 が調理台の天面）、正面は -Y"""
from kitchen import *


def blob(parts, voxel=.05, smooth=8, mat=None, parent=None):
    """だ円の球をくっつけて、なめらかな1つの形にする。parts: (x, y, z, rx, ry, rz[, 回転])"""
    obs = [ball(p[:3], tuple(p[3:6]), None, rot=p[6] if len(p) > 6 else (0, 0, 0), seg=32) for p in parts]
    bpy.ops.object.select_all(action="DESELECT")
    for o in obs: o.select_set(True)
    C.view_layer.objects.active = obs[0]; bpy.ops.object.join(); o = C.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    r = o.modifiers.new("r", "REMESH"); r.mode = "VOXEL"; r.voxel_size = voxel; r.use_smooth_shade = True; q = o.modifiers.new("s", "SMOOTH"); q.factor = .5; q.iterations = smooth
    m = bpy.data.meshes.new_from_object(o.evaluated_get(C.evaluated_depsgraph_get())); bpy.data.objects.remove(o); m.materials.clear()
    if mat: m.materials.append(mat)
    return link(bpy.data.objects.new("blob", m), parent)


def limb(a, b, c, r0, r1, n=14):
    """a→b→c と曲がる腕を球の列で作る"""
    out = []
    for i in range(n + 1):
        t = i / n; p = [(1 - t) ** 2 * x + 2 * t * (1 - t) * y + t * t * z for x, y, z in zip(a, b, c)]; r = r0 + (r1 - r0) * t; out.append((*p, r, r, r))
    return out


def fur(o, n, length, color, comb=(0, .15, -.55), rad=.011, seed=1, skip=None):
    """表面から毛を生やす。color(P, N) -> RGB、length は数字か関数"""
    me = o.data; me.calc_loop_triangles(); nv = len(me.vertices); V = np.empty(nv * 3); me.vertices.foreach_get("co", V); V = V.reshape(-1, 3)
    NN = np.empty(nv * 3); me.vertices.foreach_get("normal", NN); NN = NN.reshape(-1, 3); T = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get("vertices", T); T = T.reshape(-1, 3)
    ar = np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1); rng = np.random.default_rng(seed); q = rng.choice(len(T), n, p=ar / ar.sum())
    u, v = rng.random(n), rng.random(n); f = u + v > 1; u[f], v[f] = 1 - u[f], 1 - v[f]; W = np.c_[1 - u - v, u, v][:, :, None]
    P = (V[T[q]] * W).sum(1); N = (NN[T[q]] * W).sum(1); N /= np.linalg.norm(N, axis=1, keepdims=True)
    if skip is not None: k = ~skip(P); P, N = P[k], N[k]; n = len(P)
    L = (length(P) if callable(length) else np.full(n, length)) * rng.uniform(.7, 1.15, n); cl = rng.normal(0, .16, (n, 3))
    cb = np.array(comb) + cl; cb -= N * (cb * N).sum(1, keepdims=True); pts = []
    for t in (0, .33, .66, 1): pts.append(P + (N * (t * .72)) * L[:, None] + cb * (t * t * 1.05 * L)[:, None])
    c = bpy.data.hair_curves.new("fur"); c.add_curves([4] * n); c.attributes["position"].data.foreach_set("vector", np.stack(pts, 1).reshape(-1).astype(np.float32))
    ra = c.attributes.get("radius") or c.attributes.new("radius", "FLOAT", "POINT"); ra.data.foreach_set("value", np.tile([rad, rad * .85, rad * .55, rad * .12], n).astype(np.float32))
    col = np.clip(color(P, N) * rng.uniform(.78, 1.18, (n, 1)), 0, 1); a = c.attributes.new("fcol", "FLOAT_COLOR", "CURVE"); a.data.foreach_set("color", np.c_[col, np.ones(n)].reshape(-1).astype(np.float32))
    k = M("fur", Roughness=.55, Sheen_Weight=.25); k.set("Base Color", k.n("ShaderNodeAttribute", attribute_name="fcol").outputs["Color"]); c.materials.append(k.m)
    return link(bpy.data.objects.new("fur", c), o.parent)


def eye(loc, r, parent, look=(0, -1, 0), iris=None):
    ball(loc, (r, r * .7, r * 1.12), plain("eye", (.012, .008, .006), .04, Coat_Weight=1.0), parent); w = M("hl", Emission_Color=(1, 1, 1), Emission_Strength=1.6).m
    ball((loc[0] - r * .32, loc[1] - r * .60, loc[2] + r * .42), (r * .25, r * .10, r * .28), w, parent, seg=20); ball((loc[0] + r * .32, loc[1] - r * .62, loc[2] - r * .38), (r * .11, r * .05, r * .12), w, parent, seg=16)


def m_onion_cloth(name, col=(.70, .05, .025)):
    """たぬき専用の柄: 玉ねぎの輪切り（二重の輪と芯）を散らした布"""
    k = M(name); d = k.voro(1.9); r = k.ramp(d, [(0, 1.0), (.07, 1.0), (.085, 0.0), (.16, 0.0), (.175, 1.0), (.205, 1.0), (.22, 0.0), (.275, 0.0), (.29, 1.0), (.335, 1.0), (.35, 0.0)])
    k.set("Base Color", k.mix(r, col, (.92, .83, .62))); k.set("Roughness", .8); k.set("Sheen Weight", .3); k.bump(k.noise(40, 2), .2, .01); return k


def scarf(parent, z, rx, ry, col=(.72, .045, .03), y=0.0, cloth=None):
    """首に巻いた赤いバンダナ。どの案にも共通の目印"""
    k = M("scarf"); wv = k.noise(40, 2); s = k.voro(3.2); k.set("Base Color", k.mix(k.ramp(s, [(.0, 1.0), (.16, 1.0), (.19, 0.0)]), col, (.90, .84, .72))); k.set("Roughness", .8); k.set("Sheen Weight", .3); k.bump(wv, .2, .01); k = cloth or k
    V, F, n, m = [], [], 90, 12
    for i in range(n):
        a = 2 * math.pi * i / n
        for j in range(m): b = 2 * math.pi * j / m; q = .19 * (1 + .18 * math.sin(a * 11 + 2 * math.sin(b))); V.append(((rx + q * math.cos(b)) * math.cos(a), y + (ry + q * math.cos(b)) * math.sin(a), z + q * 1.25 * math.sin(b) - .12 * max(0, -math.sin(a))))
    F = [(i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + (j + 1) % m, i * m + (j + 1) % m) for i in range(n) for j in range(m)]; mesh("sc", V, F, k.m, True, parent)
    G = 18; V, F = [], []  # 前に垂れる三角
    for i in range(G + 1):
        for j in range(G + 1):
            u = j / G * 2 - 1; v = i / G; w = 1 - v; V.append((u * rx * .80 * w, y - ry * (1.10 - .10 * (u * w) ** 2 * 5) - .10 - .10 * math.sin(v * 2.4) + .05 * math.sin(u * 7 * w), z - .12 - v * 1.05))
    F = [(i * (G + 1) + j, i * (G + 1) + j + 1, (i + 1) * (G + 1) + j + 1, (i + 1) * (G + 1) + j) for i in range(G) for j in range(G)]; o = mesh("tri", V, F, k.m, True, parent); o.modifiers.new("s", "SOLIDIFY").thickness = .06


def spatula(parent, loc, rot):
    e = link(bpy.data.objects.new("spa", None), parent); w = m_oak(1.05); tube([(0, 0, -1.2), (0, 0, 1.7)], [.10, .085], w, e); ball((0, 0, 2.15), (.36, .075, .6), w, e); e.location = loc; e.rotation_euler = rot; return e


def tanuki(loc, rot=0.0, n=1.0, serious=False, hands=None, tool="spatula"):
    e = link(bpy.data.objects.new("tanuki", None)); CR, BR, DK = np.array([.80, .66, .46]), np.array([.36, .20, .095]), np.array([.045, .026, .018])
    ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); mx = lambda c, d, t: c * (1 - t[:, None]) + d * t[:, None]
    body = blob([(0, 0, -.6, 1.75, 1.5, 2.1), (0, -.25, -1.2, 1.9, 1.65, 1.7)], .07, 10, plain("sk", (.20, .11, .05), .9), e)
    def cb(P, N): return mx(np.tile(BR, (len(P), 1)), CR, ss(1.25, .95, np.hypot(P[:, 0] / 1.05, (P[:, 2] + .7) / 1.7)) * (P[:, 1] < 0))
    fur(body, int(60000 * n), .34, cb, seed=2, rad=.013)
    H = 2.95; head = blob([(0, 0, H, 1.72, 1.45, 1.38), (-.95, -.2, H - .42, .95, .95, .80), (.95, -.2, H - .42, .95, .95, .80), (0, -1.18, H - .42, .66, .62, .46)], .05, 9, plain("sk2", (.16, .09, .045), .9), e)
    def ch(P, N):
        x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2] - H; c = np.tile(BR, (len(P), 1)); fr = ss(-.35, -.75, y)
        c = mx(c, CR, fr * ss(.15, -.1, z + .15 * x) * 1.0); c = mx(c, CR * 1.12, ss(.0, -.4, y) * np.maximum(ss(1.08, .90, np.hypot(x / .40, (z - .86) / .46)), ss(.20, .13, x) * ss(.72, .60, z))); c = mx(c, CR, fr * ss(.75, .55, np.hypot(x, (z + .42) / .75)))
        d = np.hypot(((x - .86) * .80 + (z + .02) * .60) / .74, (-(x - .86) * .60 + (z + .02) * .80) / .42)
        d = np.hypot(((x - .84) * .83 - (z + .06) * .55) / .66, ((x - .84) * .55 + (z + .06) * .83) / .43); return mx(c, DK, fr * ss(1.08, .88, d))
    fl = lambda P: .15 + .24 * ss(-.8, .1, P[:, 1]) + .16 * ss(.9, 1.6, np.abs(P[:, 0])); eyes = np.array([[.62, -1.32, H + .08], [-.62, -1.32, H + .08], [0, -1.74, H - .26]])
    fur(head, int(110000 * n), fl, ch, comb=(0, .5, -.35), seed=3, rad=.0095, skip=lambda P: (np.min([np.linalg.norm(P - q, axis=1) for q in eyes], 0) < .23) | ((np.abs(P[:, 0]) < .30) & (np.abs(P[:, 2] - H + .55) < .07) & (P[:, 1] < -1.3)))
    for s in (-1, 1):
        ear = blob([(s * 1.12, .05, H + 1.22, .46, .22, .46), (s * 1.02, .05, H + .95, .5, .26, .4)], .04, 5, plain("sk3", (.05, .03, .02), .9), e)
        fur(ear, int(14000 * n), .17, lambda P, N, s=s: mx(np.tile(DK, (len(P), 1)), CR, ss(.36, .22, np.hypot(P[:, 0] - s * 1.12, P[:, 2] - H - 1.18)) * (P[:, 1] < 0)), comb=(0, 0, .3), seed=5)
        eye((s * .62, -1.33, H + .08), .235, e)
        hand = (hands or ((-1.55, -2.45, .30), (1.75, -2.25, 1.15)))[s > 0]; arm = blob(limb((s * 1.35, -.2, 1.0), (s * 2.6, -.9, .5), hand, .50, .38) + [(*hand, .44, .44, .38)], .05, 5, plain("sk4", (.04, .024, .018), .9), e)
        fur(arm, int(24000 * n), .22, lambda P, N: np.tile(DK, (len(P), 1)) * 1.25, comb=(0, -.4, -.3), seed=7)
    nose = blob([(0, -1.80, H - .24, .21, .15, .14), (0, -1.82, H - .31, .12, .11, .11)], .02, 4, M("nose", Base_Color=(.018, .012, .012), Roughness=.25, Coat_Weight=.5).m, e)
    mt = plain("mo", (.03, .012, .01), .6)
    if serious:  # きりっとしたまぶたと、頭に巻いた赤いバンダナ
        lid = plain("lid", (.035, .02, .014), .85)
        for s in (-1, 1): o = lathe([(.30 * math.sin(t), .30 * math.cos(t)) for t in np.linspace(.001, 1.45, 16)], lid, (s * .62, -1.33, H + .135), e, 40); o.scale = (1, .84, .95); o.rotation_euler = (0, -s * .42, 0)
    for s in (-1, 1): tube([(0, -1.86, H - .48), (s * .14, -1.86, H - .59), (s * .32, -1.79, H - (.51 if not serious or s > 0 else .60))], [.034, .034, .022], mt, e)
    (headband(e, H + .80) if serious else scarf(e, 1.62, 1.33, 1.18, y=-.1, cloth=m_onion_cloth("onion_s"))); return finish_tanuki(e, H, tool, loc, rot)


def old_leaf(e, H):
    lf = m_leaf((.13, .33, .05)); G = 16; V = []  # 頭の葉っぱ
    for i in range(G + 1):
        for j in range(G + 1): v = i / G; u = j / G * 2 - 1; w = .42 * math.sin(math.pi * v ** .8) ** .9; V.append((u * w, -v * 1.35 + .5, .16 * math.sin(v * 3) + .10 * abs(u) * w * 2))
    F = [(i * (G + 1) + j, i * (G + 1) + j + 1, (i + 1) * (G + 1) + j + 1, (i + 1) * (G + 1) + j) for i in range(G) for j in range(G)]; o = mesh("leaf", V, F, lf, True, e); o.modifiers.new("s", "SOLIDIFY").thickness = .03; o.location = (.05, -.1, H + 1.60); o.rotation_euler = (.12, .1, .5); tube([(0, .5, 0), (0, .75, .1), (0, .95, .28)], .035, lf, o)


def finish_tanuki(e, H, tool, loc, rot):
    q = spatula(e, (1.22, -.80, H + .98), (-.10, .95, 0)); q.scale = (.62, .62, .62)  # 耳にはさんだ木のスプーン
    (spatula(e, (1.75, -2.45, 1.2), (.15, .22, 0)) if tool == "spatula" else None); e.location = loc; e.rotation_euler.z = rot; return e


def headband(parent, z):
    k = m_onion_cloth("hband"); P = [(.0, -.24), (.10, -.2), (.13, 0), (.10, .2), (0, .24)]
    o = lathe([(1 + r, h) for r, h in P], k.m, (0, -.02, z), parent, 90, lambda a, r, h: (r + .012 * math.sin(a * 13 + h * 9), h * (1 + .12 * math.sin(a * 5)) + .05 * math.sin(a * 2))); o.scale = (1.66, 1.42, 1); o.rotation_euler = (.10, 0, 0)
    ball((1.72, .15, z + .02), (.2, .22, .2), k.m, parent)
    for dz, L in ((.25, 1.5), (-.35, 1.3)):  # 風になびく結び目の端
        V = []; G = 14
        for i in range(G + 1): v = i / G; c = (1.75 + v * L, .15 + .15 * math.sin(v * 5), z + dz * v + .16 * math.sin(v * 6 + dz * 4)); V += [(c[0], c[1], c[2] - .10 - .12 * v), (c[0], c[1] + .05, c[2] + .10 + .12 * v)]
        o = mesh("tail", V, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(G)], k.m, True, parent); o.modifiers.new("s", "SOLIDIFY").thickness = .05


def smoke(loc, w=.5, h=1.6, rot=(0, 0, 0), seed=1, parent=None, power=.55, col=(.80, .86, 1), alpha=.5):
    """湯気: ゆらぐ透ける板。+Z に向かって吹き出す"""
    rng = random.Random(seed); e = link(bpy.data.objects.new("smoke", None), parent); e.location = loc; e.rotation_euler = rot
    for i in range(4):
        k = M("smoke", Base_Color=(0, 0, 0), Roughness=1.0); q = k.n("ShaderNodeSeparateXYZ"); k.put(q, 0, k.co); X, Z = q.outputs[0], q.outputs[2]; sd = rng.uniform(0, 50); zz = k.math("DIVIDE", Z, h)
        nz = k.noise(2.2 / w * .5, 5, .6, vec=vec3(k, k.math("ADD", X, sd), k.math("MULTIPLY", Z, .8), sd), dist=.8); wd = k.math("ADD", k.math("MULTIPLY", zz, w), w * .16)
        d = k.math("SUBTRACT", 1.0, k.math("DIVIDE", k.math("ABSOLUTE", k.math("ADD", X, k.math("MULTIPLY", k.math("MULTIPLY", k.math("SUBTRACT", nz, .5), zz), w * 1.5))), wd))
        a = k.math("MULTIPLY", k.ramp(k.math("ADD", d, k.math("MULTIPLY", k.math("SUBTRACT", nz, .6), 1.5)), [(.05, 0.0), (.8, 1.0)]), k.ramp(zz, [(0, 0.0), (.06, 1.0), (.4, .7), (1, 0.0)]))
        k.set("Alpha", k.math("MULTIPLY", a, alpha)); k.set("Emission Color", col); k.set("Emission Strength", power)
        W = w * 1.6; o = mesh("sm", [(-W, 0, 0), (W, 0, 0), (W, 0, h), (-W, 0, h)], [(0, 1, 2, 3)], k.m, parent=e); o.location = (0, (i - 1.5) * .08, 0); o.visible_shadow = False
    return e


def grip(e, h, d, mat, base, r=.30, spread=.30):
    """3本指のやわらかい手。h は手首、d は指の向き"""
    d = Vector(d).normalized(); u = d.cross(Vector((0, 0, 1))); u = (u if u.length > .1 else Vector((1, 0, 0))).normalized(); w = u.cross(d); h = Vector(h); ball(tuple(h), r, base, e)
    for a in (.5, math.pi - .5, -math.pi / 2):
        o = u * math.cos(a) + w * math.sin(a); tube([tuple(h + o * r * .55 + d * r * .5), tuple(h + o * spread * 1.35 + d * (r + .22)), tuple(h + o * spread * .75 + d * (r + .52))], [.12, .14, .115], mat, e)


def pot(loc, rot=0.0, serious=False, arms=None, lid=0.0, eye_look=(0, 0)):
    """ホーロー鍋のロボット。ふたが帽子。本気モードでは腕が4本になり、バンダナを頭に巻き、取っ手から湯気を吹く。
    arms: [(右左 -1/1, 段 0/1, 手首の位置, 指の向き)]"""
    from mathutils import Matrix
    e = link(bpy.data.objects.new("pot", None)); k = M("enamel", Base_Color=(.80, .17, .055), Roughness=.16, Coat_Weight=.9, Coat_Roughness=.03); k.bump(k.noise(1.2, 2), .05, .05); en = k.m
    cr = plain("cream", (.86, .78, .63), .2, Coat_Weight=.7); st = plain("st", (.72, .72, .70), .22, 1.0); wd = m_oak(); H = 3.0; dk = plain("rub", (.05, .045, .045), .55)
    lathe([(.001, -3), (1.3, -3), (1.6, -2.6), (1.62, -.2), (1.45, .55), (1.0, .85), (.6, .9)], cr, parent=e); lathe([(1.635, -1.2), (1.66, -1.2), (1.66, -.95), (1.635, -.95)], en, parent=e); lathe([(.5, .75), (.5, 1.4)], st, parent=e)
    # 胸の温度計（本気モードで振り切れる）
    q = lathe([(.001, 0), (.44, 0), (.44, .08), (.38, .12), (.38, .07), (.001, .07)], st, parent=e); q.matrix_local = Matrix.Translation((0, -1.56, -.42)) @ Matrix.Rotation(math.pi / 2, 4, "X"); f = lathe([(.001, .075), (.37, .075)], plain("dial", (.93, .90, .82), .3), parent=q)
    for i in range(7): a = math.radians(210 - 40 * i); box("tk", (.09, .025, .01), (.29 * math.cos(a), .29 * math.sin(a), .08), plain("tk", (.75, .06, .02) if i > 4 else (.08, .07, .06), .5), parent=q).rotation_euler.z = a
    a = math.radians(-28 if serious else 130); nd = box("nd", (.27, .035, .02), (.11 * math.cos(a), .11 * math.sin(a), .10), plain("nd", (.75, .05, .02), .4), parent=q); nd.rotation_euler.z = a
    P = [(.001, H - 1.55), (1.2, H - 1.55), (1.65, H - 1.35), (1.95, H - .8), (2.02, H), (2.0, H + .85), (1.98, H + .95)]; u = np.linspace(0, 6, 60); q = np.c_[np.interp(u, range(7), [p[0] for p in P]), np.interp(u, range(7), [p[1] for p in P])]; q = np.array([q[max(0, i - 4):i + 5].mean(0) if 4 < i < 55 else q[i] for i in range(60)]); lathe([tuple(p) for p in q], en, parent=e)
    lathe([(1.98, H + .92), (2.08, H + .92), (2.1, H + 1.0), (2.04, H + 1.07), (1.9, H + 1.07)], st, parent=e)
    L = link(bpy.data.objects.new("lid", None), e); L.location = (0, 0, lid)  # ふた（はね上げて動かせる）
    lathe([(2.0, H + 1.05), (1.92, H + 1.22), (1.55, H + 1.52), (.9, H + 1.76), (.3, H + 1.84), (.001, H + 1.85)], en, parent=L); lathe([(.001, H + 1.8), (.16, H + 1.8), (.14, H + 2.0), (.34, H + 2.1), (.40, H + 2.24), (.3, H + 2.38), (.001, H + 2.42)], wd, parent=L)
    blob([(0, -1.55, H - .12, 1.38, .62, .80)], .04, 2, plain("fc", (.018, .02, .026), .06, Coat_Weight=1.0), e)
    g = M("glow", Base_Color=(0, 0, 0), Emission_Color=(1, .30, .035) if serious else (1, .78, .42), Emission_Strength=7.0 if serious else 3.2).m; ex, ez = eye_look
    for s in (-1, 1):
        if serious: ball((s * .58, -2.09, H + .0), (.36, .07, .085), g, e, rot=(0, -s * .36, s * .22))
        else: ball((s * .56 + ex, -2.10, H - .02 + ez), (.20, .07, .27), g, e, rot=(0, 0, s * .22))
        lathe([(.001, 0), (.42, 0), (.42, .22), (.3, .3), (.001, .3)], st, parent=e).matrix_local = Matrix.Translation((s * 1.93, 0, H + .3)) @ Matrix.Rotation(s * math.pi / 2, 4, "Y"); tube([(s * 2.1, 0, H + .55), (s * 2.55, 0, H + .5), (s * 2.55, 0, H + .1), (s * 2.1, 0, H + .05)], .13, wd, e)
        if serious: smoke((s * 2.45, -.1, H + .45), .62, 2.3, (0, s * .85, 0), 3 + s, e, .55, (1, .84, .70), .34)
    tube([(-.20, -2.17, H - .43), (0, -2.19, H - .43), (.24, -2.17, H - .38)] if serious else [(-.22, -2.17, H - .36), (0, -2.19, H - .46), (.22, -2.17, H - .36)], .035, g, e)
    if arms is None: arms = [(-1, 0, (-1.6, -2.4, .50), (0, -.8, -.6)), (1, 0, (1.75, -2.3, 1.15), (0, -1, 0))]
    for s, up, h, d in arms:
        a = (s * 1.45, -.1, .1) if not up else (s * 1.15, .25, .72); m = [(p + q) / 2 for p, q in zip(a, h)]; b = (m[0] + s * .75, m[1] + .1, m[2] - .35 + .5 * up)
        ball(a, .42 if not up else .34, en, e); tube([a, b, h], .16, st, e); ball(b, .26, cr, e); grip(e, h, d, dk, cr)
    if serious:
        hb = link(bpy.data.objects.new("hb", None), e); hb.scale = (1.20, 1.36, 1); headband(hb, H + .70)
    else: scarf(e, 1.12, .95, .95, cloth=m_onion_cloth("onion_s"))
    e.location = loc; e.rotation_euler.z = rot; return e


def mitt(loc, rot=0.0):
    """鍋つかみのキャラクター"""
    e = link(bpy.data.objects.new("mitt", None)); k = M("quilt"); s = k.n("ShaderNodeSeparateXYZ"); k.put(s, 0, k.co); X, Z = s.outputs[0], s.outputs[2]
    a = k.math("ABSOLUTE", k.math("SINE", k.math("MULTIPLY", k.math("ADD", X, Z), 3.3))); b = k.math("ABSOLUTE", k.math("SINE", k.math("MULTIPLY", k.math("SUBTRACT", X, Z), 3.3))); h = k.math("POWER", k.math("MULTIPLY", a, b), .45)
    k.set("Base Color", k.mix(k.ramp(h, [(.0, 0.0), (.3, 1.0)]), (.50, .20, .02), (.86, .47, .07))); k.set("Roughness", .85); k.set("Sheen Weight", .4); n = k.bump(h, .9, .16); k.bump(k.noise(38, 3), .25, .015, normal=n)
    lin = M("cuff", Base_Color=(.86, .80, .68), Roughness=.9, Sheen_Weight=.4); lin.bump(lin.noise(30, 3), .4, .02)
    blob([(0, 0, 3.3, 1.65, .92, 1.75), (0, 0, 2.2, 1.68, .95, 1.6), (0, 0, .8, 1.5, .95, 1.4), (0, 0, -.6, 1.5, .95, 1.4), (1.65, 0, 2.15, .62, .62, .95, (0, .55, 0)), (2.05, 0, 2.85, .56, .58, .8, (0, .25, 0)), (1.3, 0, 1.55, .7, .7, .8)], .05, 12, k.m, e)
    # 縁どり
    for s in (-1, 1): eye((s * .55, -.93, 3.35), .225, e); ball((s * .98, -.86, 2.92), (.24, .06, .14), M("ck", Base_Color=(.85, .20, .12), Roughness=.9).m, e)
    mt = plain("mo", (.06, .02, .01), .6); tube([(-.24, -1.0, 2.98), (0, -1.03, 2.84), (.24, -1.0, 2.98)], [.03, .035, .03], mt, e)
    for s in (-1, 1):
        h = (-1.6, -2.3, .38) if s < 0 else (1.75, -2.2, 1.15); blob(limb((s * 1.35, -.2, .9), (s * 2.3, -.9, .3), h, .30, .30) + [(*h, .46, .44, .42), (h[0] - s * .34, h[1], h[2] + .26, .19, .2, .26)], .045, 6, lin.m, e)
    scarf(e, 1.35, 1.36, .86); t = tube([(-.0, 0, 4.95), (-.25, 0, 5.35), (0, 0, 5.62), (.25, 0, 5.35), (.02, 0, 4.95)], .07, lin.m, e); spatula(e, (1.75, -2.5, 1.2), (.15, .22, 0)); e.location = loc; e.rotation_euler.z = rot; return e
