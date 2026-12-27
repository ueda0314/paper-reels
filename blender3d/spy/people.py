"""人物: 体の断面をつないだメッシュ + 骨。走り・跳び・滑りこみなどの姿勢を式で作る。1単位 = 1m。前は +Y、右は +X"""
import math
import bpy, numpy as np
from mathutils import Matrix, Vector, Euler
from lib import C, M, link, mesh, plain

SEG = 36
BONES = {  # 名前: (親, 関節の位置)
    "root": (None, (0, 0, .95)), "chest": ("root", (0, 0, 1.13)), "head": ("chest", (0, -.01, 1.50)),
    "thL": ("root", (-.095, 0, .92)), "shL": ("thL", (-.095, 0, .50)), "ftL": ("shL", (-.095, 0, .085)),
    "thR": ("root", (.095, 0, .92)), "shR": ("thR", (.095, 0, .50)), "ftR": ("shR", (.095, 0, .085)),
    "uaL": ("chest", (-.195, 0, 1.425)), "faL": ("uaL", (-.215, 0, 1.15)), "haL": ("faL", (-.225, 0, .90)),
    "uaR": ("chest", (.195, 0, 1.425)), "faR": ("uaR", (.215, 0, 1.15)), "haR": ("faR", (.225, 0, .90)),
    "tFL": ("root", (0, 0, .97)), "tFR": ("root", (0, 0, .97)), "tBL": ("root", (0, 0, .97)), "tBR": ("root", (0, 0, .97)),
}
sm = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
_mesh, _mats = {}, {}


class Parts:
    def __init__(s): s.V, s.F, s.mat, s.W, s.n = [], [], [], [], 0

    def add(s, V, F, mat, W):
        """W: {骨: 重み(頂点数ぶん)}"""
        V = np.asarray(V, float); s.V.append(V); s.F += [tuple(i + s.n for i in f) for f in F]; s.mat += list(mat) if hasattr(mat, "__len__") else [mat] * len(F)
        s.W.append((s.n, len(V), W)); s.n += len(V)


def loft(keys, n, axis="z", pw=2.0, seg=SEG):
    """keys: [(軸の位置, cx, cy, rx, ry)] をなめらかに補間して筒にする"""
    from scipy.interpolate import PchipInterpolator
    K = np.array(sorted(keys)); t = np.linspace(K[0, 0], K[-1, 0], n); q = PchipInterpolator(K[:, 0], K[:, 1:])(t); a = np.arange(seg) * 2 * np.pi / seg
    c, s_ = np.cos(a), np.sin(a); r = (np.abs(c) ** pw + np.abs(s_) ** pw) ** (-1 / pw); V = []
    for ti, (cx, cy, rx, ry) in zip(t, q): V.append(np.c_[cx + rx * c * r, cy + ry * s_ * r, np.full(seg, ti)])
    V = np.concatenate(V); F = [(l * seg + i, l * seg + (i + 1) % seg, (l + 1) * seg + (i + 1) % seg, (l + 1) * seg + i) for l in range(n - 1) for i in range(seg)]
    F += [tuple(range(seg))[::-1], tuple((n - 1) * seg + i for i in range(seg))]
    if axis == "y": V = np.c_[V[:, 0], V[:, 2], V[:, 1]]; F = [f[::-1] for f in F]
    return V, F


def body(coat):
    """0 上着 1 ズボン 2 肌 3 髪 4 シャツ 5 ネクタイ 6 靴 7 サングラス"""
    p = Parts(); one = lambda V: np.ones(len(V))
    hem = .64 if coat else .80
    keys = [(hem, 0, -.01, .222 if coat else .205, .182 if coat else .15), (.78, 0, -.002, .212, .175 if coat else .158), (.95, 0, 0, .182, .136), (1.08, 0, .005, .162, .115), (1.25, 0, .005, .185, .125), (1.36, 0, 0, .205, .115), (1.43, 0, -.005, .185, .098), (1.475, 0, -.012, .115, .08), (1.505, 0, -.012, .072, .068)]
    V, F = loft(keys, 120, pw=2.3, seg=88); z = V[:, 2]; x, y = V[:, 0], V[:, 1]
    V[:, 1] += .010 * np.where(y > 0, 1, 0) * np.exp(-((x - .012) / .014) ** 2) * (z < 1.2)  # 前の合わせ
    ch = sm(z, .98, 1.22); tail = 1 - sm(z, .74, .97); base = (1 - ch) * (1 - tail); a = np.arctan2(y, x); l = .5 - .5 * np.cos(a) * 1.0; l = sm(l, .47, .53) if coat else sm(l, .35, .65); f = sm(np.sin(a), -.35, .35)
    W = {"chest": ch, "root": base, "tFL": tail * l * f, "tFR": tail * (1 - l) * f, "tBL": tail * l * (1 - f), "tBR": tail * (1 - l) * (1 - f)}
    ce = np.array([V[list(q)].mean(0) for q in F]); top = 1.475; vw = np.clip((ce[:, 2] - 1.17) / (top - 1.17), 0, 1) * .062
    m = np.zeros(len(F), int)
    if coat:  # すその合わせ目を割る（走ると左右に開く）
        ok = [i for i, q in enumerate(F) if len(q) == 4 and not (ce[i, 2] < .93 and abs(ce[i, 0]) < .008)]; F = [F[i] for i in ok]; m = m[ok]; v, f = loft([(.76, 0, 0, .13, .09), (.86, 0, 0, .15, .105), (.98, 0, 0, .15, .10)], 6); p.add(v, f, 1, {"root": np.ones(len(v))})
    p.add(V, F, m, W)
    if coat:  # ベルト
        q = [(1.035, 0, .002, .174, .128), (1.04, 0, .002, .180, .134), (1.075, 0, .003, .177, .131), (1.08, 0, .003, .170, .124)]; v, f = loft(q, 8, pw=2.3); u = sm(v[:, 2], .98, 1.22); p.add(v, f[:-2], 5, {"chest": u, "root": 1 - u})
    # 襟とネクタイ
    for s in (-1, 1):
        L = [(s * .068, .062, 1.475), (s * .052, .098, 1.43), (s * .012, .137, 1.19), (s * .055, .142, 1.27), (s * .098, .121, 1.37), (s * .108, .100, 1.41)]
        v = [np.array(q) + (0, d, 0) for d in (.014, 0) for q in L]; f = [tuple(range(6))[::s], tuple(range(6, 12))[::-s]] + [(i, (i + 1) % 6, 6 + (i + 1) % 6, 6 + i) for i in range(6)]
        p.add(v, f, 0, {"chest": np.ones(12)})
    # シャツの三角とネクタイ: 胸の面に沿わせた、なめらかな帯
    from scipy.interpolate import PchipInterpolator
    K = np.array(sorted(keys)); prof = PchipInterpolator(K[:, 0], K[:, 1:])
    def strip(zs, hw, off, mat, nx=9):
        V = []
        for z_, w_ in zip(zs, hw):
            _, cy, rx, ry = prof(z_)
            for u in np.linspace(-1, 1, nx): x_ = u * w_; V.append((x_, cy + ry * (1 - min(.99, abs(x_) / rx) ** 2.3) ** (1 / 2.3) + off, z_))
        F = [(i * nx + j, i * nx + j + 1, (i + 1) * nx + j + 1, (i + 1) * nx + j) for i in range(len(zs) - 1) for j in range(nx - 1)]; p.add(V, [f[::-1] for f in F], mat, {"chest": np.ones(len(V))})
    zs = np.linspace(1.17, 1.49, 26); strip(zs, .004 + .064 * np.clip((zs - 1.17) / .27, 0, 1), .004, 4)
    zt = np.linspace(1.175, 1.468, 26); strip(zt, np.interp(zt, [1.175, 1.24, 1.42, 1.434, 1.45, 1.468], [.030, .028, .015, .015, .021, .018]), .009, 5, 5)
    # 首と頭
    V, F = loft([(1.44, 0, -.012, .058, .06), (1.50, 0, -.008, .054, .058), (1.58, 0, .0, .054, .06)], 8); p.add(V, F, 2, {"head": sm(V[:, 2], 1.45, 1.53), "chest": 1 - sm(V[:, 2], 1.45, 1.53)})
    hk = [(1.555, 0, .038, .018, .028), (1.565, 0, .030, .038, .052), (1.59, 0, .018, .056, .076), (1.63, 0, .008, .067, .088), (1.68, 0, .002, .073, .093), (1.73, 0, -.004, .074, .095), (1.775, 0, -.008, .062, .080), (1.80, 0, -.010, .036, .048), (1.808, 0, -.010, .008, .01)]
    V, F = loft(hk, 72, seg=72, pw=2.15); x, y, z = V.T; fr = y > 0
    V[:, 1] += fr * (.024 * np.exp(-(x / .011) ** 2) * np.exp(-((z - 1.655) / .017) ** 2) + .012 * np.exp(-(x / .009) ** 2) * np.exp(-((z - 1.68) / .02) ** 2)  # 鼻
                     - .010 * np.exp(-((np.abs(x) - .031) / .016) ** 2) * np.exp(-((z - 1.692) / .012) ** 2) + .005 * np.exp(-((z - 1.712) / .008) ** 2) * (np.abs(x) < .055)  # 目のくぼみ・まゆ
                     + .005 * np.exp(-(x / .022) ** 2) * np.exp(-((z - 1.612) / .007) ** 2) - .004 * np.exp(-(x / .03) ** 2) * np.exp(-((z - 1.598) / .006) ** 2))
    ce = np.array([V[list(q)].mean(0) for q in F]); ax = np.abs(ce[:, 0]); fz = ce[:, 1] > .04; eye = fz & (((ax - .031) / .013) ** 2 + ((ce[:, 2] - 1.690) / .0055) ** 2 < 1); brow = fz & (ax > .014) & (ax < .052) & (np.abs(ce[:, 2] - 1.7035 - .20 * (ax - .014)) < .0042)
    p.add(V, F, np.where(eye | brow, 3, 2), {"head": one(V)})  # 目とまゆは黒い面で
    H = V.copy(); c = np.array([0, -.008, 1.70]); H = c + (H - c) * np.array([1.10, 1.10, 1.085]); H[:, 2] += .008 * (H[:, 2] > 1.76); H[:, 1] += .006 * np.sin(H[:, 0] * 160) * (H[:, 2] > 1.72)
    ce = np.array([H[list(q)].mean(0) for q in F]); line = 1.738 - .115 * sm(-ce[:, 1], -.055, .03); line = np.where(ce[:, 1] < -.03, 1.605, line)
    keep = [q for q, zc, lc in zip(F, ce[:, 2], line) if zc > lc]; p.add(H, keep, 3, {"head": one(H)})
    for s in (-1, 1):
        V, F = loft([(1.645, s * .074, -.008, .006, .010), (1.67, s * .078, -.012, .009, .018), (1.70, s * .080, -.014, .010, .019), (1.712, s * .078, -.014, .004, .008)], 8, seg=12); p.add(V, F, 2, {"head": one(V)})
        # サングラス
        g = [(s * .008, .098, 1.703), (s * .060, .080, 1.706), (s * .056, .081, 1.672), (s * .040, .092, 1.665), (s * .014, .100, 1.672)]; g += [(a_ * .97, b_ - .010, c_) for a_, b_, c_ in g]
        p.add(g, [tuple(range(5)), tuple(range(9, 4, -1))] + [(i, 5 + i, 5 + (i + 1) % 5, (i + 1) % 5) for i in range(5)], 7, {"head": np.ones(10)})
        b = [(s * .060, .080, 1.705), (s * .082, -.01, 1.700), (s * .082, -.01, 1.694), (s * .060, .080, 1.697)]; p.add(b, [(0, 1, 2, 3)], 7, {"head": np.ones(4)})
        # 腕
        S = "R" if s > 0 else "L"
        V, F = loft([(.905, s * .225, .006, .034, .036), (1.02, s * .222, .004, .041, .043), (1.15, s * .215, 0, .050, .052), (1.30, s * .205, 0, .057, .062), (1.40, s * .190, -.002, .062, .068), (1.45, s * .160, -.004, .045, .055), (1.468, s * .135, -.006, .015, .03)], 34, seg=22); z = V[:, 2]
        up = sm(z, 1.09, 1.21); sh = sm(z, 1.41, 1.47) * .5; p.add(V, F, 0, {"ua" + S: up * (1 - sh), "fa" + S: 1 - up, "chest": up * sh})
        V, F = loft([(.888, s * .225, .008, .029, .03), (.925, s * .225, .008, .031, .032)], 3, seg=18); p.add(V, F, 4, {"fa" + S: one(V)})
        V, F = loft([(.745, s * .218, .030, .006, .012), (.765, s * .219, .030, .015, .030), (.80, s * .222, .022, .019, .040), (.85, s * .225, .014, .019, .041), (.90, s * .225, .008, .021, .025)], 14, seg=18); p.add(V, F, 2, {"ha" + S: one(V)})
        V, F = loft([(.785, s * .205, .068, .007, .008), (.82, s * .210, .058, .011, .012), (.865, s * .218, .030, .012, .015)], 8, seg=12); p.add(V, F, 2, {"ha" + S: one(V)})
        # 脚と靴
        V, F = loft([(.055, s * .095, -.012, .062, .072), (.12, s * .095, -.008, .058, .066), (.30, s * .095, -.012, .062, .070), (.50, s * .095, .0, .067, .073), (.72, s * .097, 0, .080, .088)] + ([(.84, s * .085, 0, .062, .070), (.88, s * .075, 0, .03, .04)] if coat else [(.90, s * .090, -.005, .088, .106), (.96, s * .080, -.005, .078, .105)]), 44, seg=28); z = V[:, 2]
        th = sm(z, .43, .57); hp = sm(z, .88, .98) * .7; p.add(V, F, 1, {"th" + S: th * (1 - hp), "sh" + S: 1 - th, "root": th * hp})
        V, F = loft([(-.085, s * .095, .045, .012, .02), (-.07, s * .095, .050, .034, .045), (.0, s * .095, .052, .038, .050), (.08, s * .098, .036, .042, .035), (.15, s * .100, .028, .040, .027), (.185, s * .100, .022, .024, .020), (.195, s * .1, .02, .006, .01)], 22, "y", 2.6, 24)
        V[:, 2] = np.maximum(V[:, 2], .001); p.add(V, F, 6, {"ft" + S: one(V)})
    return p


def mats(kind):
    if kind in _mats: return _mats[kind]
    def cloth(name, col=None, r=.75, wet=.0):
        k = M(name, Roughness=r, Sheen_Weight=.25, Coat_Weight=wet, Coat_Roughness=.25)
        k.set("Base Color", col if col else k.n("ShaderNodeObjectInfo").outputs["Color"]); k.bump(k.noise(240, 2), .15, .002, normal=None); return k.m
    skin = M("skin", Base_Color=(.50, .30, .21), Roughness=.42, Subsurface_Weight=.12, Subsurface_Scale=.01).m; hair = plain("hair", (.010, .008, .007), .38); shirt = plain("shirt", (.62, .62, .64), .7); shoe = plain("shoe", (.008, .008, .009), .18, Coat_Weight=.5)
    glass = plain("shades", (.004, .004, .005), .05); black = plain("tie", (.006, .006, .007), .5)
    glove = plain("glove", (.10, .050, .026), .38)
    if kind == "hero": m = [cloth("coat", (.30, .215, .125), .62, .15), cloth("trs", (.012, .013, .016)), glove, hair, plain("tn", (.015, .015, .017), .7), black, shoe, None]
    elif kind == "agent": m = [cloth("suit", (.010, .011, .014), .6), cloth("strs", (.010, .011, .014), .6), skin, hair, shirt, black, shoe, glass]
    else: m = [cloth("civ"), cloth("civt", (.03, .032, .04)), skin, hair, shirt, black, shoe, None]
    _mats[kind] = [q or glass for q in m] if kind == "agent" else m; return _mats[kind]


def rots(pose): return {b: Euler([math.radians(v) for v in pose.get(b, (0, 0, 0))]).to_matrix() for b in BONES}


def low(q):
    """腰から見た、いちばん低い足先の高さ"""
    lo = 9
    for S in "LR":
        T = q["root"]; P = Vector((0, 0, 0))
        for a, b in (("root", "th"), ("th", "sh"), ("sh", "ft")): P = P + T @ (Vector(BONES[b + S][1]) - Vector(BONES[a if a == "root" else a + S][1])); T = T @ q[b + S]
        for v in ((0, .18, -.085), (0, -.08, -.085)): lo = min(lo, (P + T @ Vector(v)).z)
    return lo


class Person:
    def __init__(s, kind="agent", name="p", color=(.05, .05, .06)):
        if kind not in _mesh:
            p = body(kind == "hero"); V = np.concatenate(p.V); keep = [i for i, m in enumerate(p.mat) if not (m == 7 and kind != "agent") ]
            me = bpy.data.meshes.new(kind); me.from_pydata(V.tolist(), [], [p.F[i] for i in keep]); ms = mats(kind); skin2 = mats("agent")[2]
            for m in ms: me.materials.append(m or ms[0])
            idx = [p.mat[i] for i in keep]
            if kind == "hero":  # 頭だけ肌色（手は手ぶくろ）
                me.materials.append(skin2); zc = [V[list(p.F[i])][:, 2].mean() for i in keep]; idx = [8 if m == 2 and z > 1.4 else m for m, z in zip(idx, zc)]
            me.polygons.foreach_set("material_index", idx); me.polygons.foreach_set("use_smooth", [m not in (7,) for m in idx]); me.update(); _mesh[kind] = (me, p.W)
        me, W = _mesh[kind]; ad = bpy.data.armatures.new(name); s.arm = link(bpy.data.objects.new(name, ad)); C.view_layer.objects.active = s.arm
        bpy.ops.object.mode_set(mode="EDIT")
        for b, (pa, h) in BONES.items():
            e = ad.edit_bones.new(b); e.head = h; e.tail = Vector(h) + Vector((0, 0, .1)); e.roll = 0
            if pa: e.parent = ad.edit_bones[pa]
        bpy.ops.object.mode_set(mode="OBJECT")
        s.ob = link(bpy.data.objects.new(name + "_m", me), s.arm); s.ob.color = (*color, 1); first = me.get("w") is None
        for b in BONES: s.ob.vertex_groups.new(name=b)
        if first:
            me["w"] = 1; gi = {b: i for i, b in enumerate(BONES)}
            for off, n, w in W:
                for b, a in w.items():
                    g = s.ob.vertex_groups[gi[b]]
                    for i in np.nonzero(a > .001)[0]: g.add([off + int(i)], float(a[i]), "REPLACE")
        md = s.ob.modifiers.new("a", "ARMATURE"); md.object = s.arm; s.R = {b: ad.bones[b].matrix_local.to_3x3() for b in BONES}
        for pb in s.arm.pose.bones: pb.rotation_mode = "QUATERNION"
        s.last = {}

    def set(s, pose, loc, yaw=0.0, frame=None, ground=None, tilt=(0, 0)):
        """pose: {骨: (x, y, z) 度}。ground を渡すと、低いほうの足がその高さに来るように腰の高さを決める"""
        q = rots(pose)
        dz = pose.get("dz", 0.0); case = getattr(s, "case", None)
        if ground is not None:
            lo = low(q); dz = ground - .95 - lo + pose.get("lift", 0.0); s.low = lo; w = pose.get("mw", 0.0)
            if w > 0: dz += (ground - .95 + pose["mdz"] / w - dz) * .62 * w  # 走りの上下動をひかえめに
        for b, r in q.items():
            pb = s.arm.pose.bones[b]; R = s.R[b]; m = (R.transposed() @ r @ R).to_quaternion()
            if b in s.last and s.last[b].dot(m) < 0: m.negate()
            s.last[b] = m; pb.rotation_quaternion = m
            if frame is not None: pb.keyframe_insert("rotation_quaternion", frame=frame)
        pb = s.arm.pose.bones["root"]; pb.location = s.R["root"].transposed() @ Vector((0, 0, dz)); s.arm.location = loc; s.arm.rotation_euler = (math.radians(tilt[0]), math.radians(tilt[1]), yaw)
        T = q["root"]; P = Vector(BONES["root"][1]) + Vector((0, 0, dz)); pr = "root"  # 目の位置（一人称のカメラ用）
        for b in ("chest", "head"): P = P + T @ (Vector(BONES[b][1]) - Vector(BONES[pr][1])); T = T @ q[b]; pr = b
        s.eye = Matrix.Rotation(yaw, 3, "Z") @ (P + T @ Vector((0, .06, .19))) + Vector(loc)
        if case:  # かばんは右手からぶら下げる（向きは体と同じ、少し揺れる）
            T = q["root"]; pt = Vector(BONES["root"][1]) + Vector((0, 0, dz)); pr = "root"
            for b in ("chest", "uaR", "faR", "haR"): pt = pt + T @ (Vector(BONES[b][1]) - Vector(BONES[pr][1])); T = T @ q[b]; pr = b
            case.location = pt + T @ Vector((0, .02, -.09)); case.rotation_euler = (math.radians(.35 * pose.get("uaR", (0, 0, 0))[0] + pose.get("caseX", 0)), 0, 0)
            if frame is not None: case.keyframe_insert("location", frame=frame); case.keyframe_insert("rotation_euler", frame=frame)
        if frame is not None: pb.keyframe_insert("location", frame=frame); s.arm.keyframe_insert("location", frame=frame); s.arm.keyframe_insert("rotation_euler", frame=frame)


# ---------- 姿勢 ----------
_mean = {}
def run(ph, k=1.0, lean=14):
    p = _run(ph, k, lean); c = (round(k, 2), lean)
    if c not in _mean: v = [_run(i * math.pi / 8, k, lean) for i in range(8)]; _mean[c] = .025 * k + sum(r["lift"] - low(rots(r)) for r in v) / 8
    p["mw"] = 1.0; p["mdz"] = _mean[c]; return p


def _run(ph, k, lean):
    """ph: 走りの位相（2πで左右2歩）。k: 動きの大きさ"""
    p = {"root": (-lean, 0, 7 * math.sin(ph) * k), "chest": (-3, 0, -17 * math.sin(ph) * k), "head": (lean - 2, 0, 10 * math.sin(ph) * k)}
    for S, o in (("R", 0), ("L", math.pi)):
        a = ph + o; hip = 22 + 44 * math.sin(a) * k + lean * .6; kn = 12 + 92 * k * (.5 + .5 * math.cos(a - .15)) ** 1.5
        p["th" + S] = (hip, 0, 0); p["sh" + S] = (-kn, 0, 0); p["ft" + S] = (-8 - 30 * k * max(0, math.sin(-a - .1)) + 14 * max(0, math.sin(a)), 0, 0)
        sw = -math.sin(a) * 48 * k; p["ua" + S] = (sw - 6, (-10 if S == "R" else 10), 0); p["fa" + S] = (92 + 16 * math.sin(-a) * k, 0, (14 if S == "R" else -14)); p["ha" + S] = (8, 0, 0)
        p["tF" + S] = (max(8, hip * .80), 0, 0); p["tB" + S] = (min(-20 - 12 * math.sin(2 * ph + o), -6), 0, 0)
    p["lift"] = .055 * k * max(0, -math.cos(2 * (ph + .75))); return p


def stand(sway=0.0, tail=0.0):
    p = {"root": (0, 0, 0), "chest": (1, 0, sway * 2), "head": (-2, 0, 0), "thL": (1, -4, 0), "thR": (-1, 4, 0), "shL": (-2, 0, 0), "shR": (-2, 0, 0), "ftL": (1, 4, 0), "ftR": (3, -4, 0), "uaL": (2, 5, 0), "uaR": (0, -5, 0), "faL": (12, 0, 0), "faR": (10, 0, 0)}
    for i, b in enumerate(("tFL", "tFR", "tBL", "tBR")): p[b] = (tail * (4 * math.sin(sway * 5 + i)), tail * (6 + 3 * math.sin(sway * 4 + i * 1.7)), 0)
    return p


LEAP = {"root": (-16, 0, -6), "chest": (4, 0, 14), "head": (12, 0, -8), "thR": (92, 0, 0), "shR": (-62, 0, 0), "ftR": (4, 0, 0), "thL": (-30, 0, 0), "shL": (-38, 0, 0), "ftL": (-34, 0, 0),
        "uaL": (88, 16, 0), "faL": (48, 0, 0), "uaR": (-66, -20, 0), "faR": (52, 0, 0), "tFR": (70, 0, 0), "tFL": (4, 0, 0), "tBL": (-40, 4, 0), "tBR": (-34, -4, 0)}
SLIDE = {"root": (62, 0, 10), "chest": (-16, 0, -6), "head": (-26, 0, 0), "thR": (30, 0, 0), "shR": (-8, 0, 0), "ftR": (4, 0, 0), "thL": (62, -16, 0), "shL": (-104, 0, 0), "ftL": (-20, 0, 0),
         "uaL": (-52, 24, 0), "faL": (18, 0, 0), "uaR": (36, -34, 0), "faR": (62, 0, 0), "tFL": (50, 0, 0), "tFR": (30, 0, 0), "tBL": (6, 8, 0), "tBR": (6, -8, 0)}
CROUCH = {"root": (-38, 0, 0), "chest": (-14, 0, 6), "head": (34, 0, 0), "thR": (118, -8, 0), "shR": (-112, 0, 0), "ftR": (34, 0, 0), "thL": (62, 10, 0), "shL": (-122, 0, 0), "ftL": (30, 0, 0),
          "uaL": (62, 14, 0), "faL": (12, 0, 0), "uaR": (-40, -40, 0), "faR": (30, 0, 0), "tFR": (96, 0, 0), "tFL": (52, 0, 0), "tBL": (18, 14, 0), "tBR": (18, -14, 0)}


SC = ("dz", "lift", "mw", "mdz")
def mix(a, b, u):
    u = min(1, max(0, u)); u = u * u * (3 - 2 * u); o = {}
    for k in set(a) | set(b):
        x, y = a.get(k, 0.0 if k in SC else (0, 0, 0)), b.get(k, 0.0 if k in SC else (0, 0, 0))
        o[k] = x + (y - x) * u if k in SC else tuple(p + (q - p) * u for p, q in zip(x, y))
    return o
