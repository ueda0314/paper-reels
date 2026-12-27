"""料理クイズの食材と小道具（コチニータ・ピビルの回で作ったもの）"""
from chars import *


def val(k, v=0.0):
    n = k.n("ShaderNodeValue"); n.outputs[0].default_value = v; return n


def grid(fn, nu, nv, mat, name="grid", parent=None, thick=0.0):
    o = mesh(name, [fn(i / nu, j / nv) for i in range(nu + 1) for j in range(nv + 1)], [(i * (nv + 1) + j, i * (nv + 1) + j + 1, (i + 1) * (nv + 1) + j + 1, (i + 1) * (nv + 1) + j) for i in range(nu) for j in range(nv)], mat, True, parent)
    if thick: o.modifiers.new("s", "SOLIDIFY").thickness = thick
    return o


def pork(loc, s=1.0, rot=0.0):
    """かたまり肉。cover: 赤いペーストのつき具合 0〜1。戻り値 (物, cover, wet)"""
    k = M("pork"); cv = val(k); wet = val(k, .3); sp = k.n("ShaderNodeSeparateXYZ"); k.put(sp, 0, k.co); X, Y, Z = sp.outputs
    meat = k.ramp(k.noise(3.2, 6, .6, vec=k.scale((.6, 1.6, 2.2)), dist=.8), [(.3, (.42, .085, .075)), (.5, (.60, .19, .16)), (.7, (.70, .33, .27))])
    marb = k.ramp(k.noise(2.6, 7, .62, vec=k.scale((.7, 2.2, 3.2)), dist=1.6), [(.55, 0.0), (.62, 1.0)]); meat = k.mix(k.math("MULTIPLY", marb, .8), meat, (.86, .72, .62))
    fat = k.ramp(k.math("ADD", Z, k.math("MULTIPLY", k.math("SUBTRACT", k.noise(2.4, 5), .5), .55)), [(.36, 0.0), (.41, 1.0)]); c = k.mix(fat, meat, k.mix(k.noise(4, 5), (.78, .55, .44), (.90, .78, .66)))
    pst = k.mix(k.ramp(k.noise(7, 8, .75), [(.36, 0.0), (.62, 1.0)]), (.20, .018, .006), (.60, .105, .018)); pst = k.mix(k.ramp(k.voro(17), [(.0, 1.0), (.10, 1.0), (.16, 0.0)]), pst, (.10, .03, .012)); n = k.noise(1.9, 6, .6); m = k.math("GREATER_THAN", k.math("ADD", n, k.math("SUBTRACT", k.math("MULTIPLY", cv.outputs[0], 1.1), 1.0)), .20)
    soft = k.ramp(k.math("ADD", n, k.math("SUBTRACT", k.math("MULTIPLY", cv.outputs[0], 1.1), 1.0)), [(.12, 0.0), (.24, 1.0)])
    k.set("Base Color", k.mix(soft, c, pst)); k.set("Roughness", k.mix(soft, (.34,) * 3, (.62,) * 3)); k.set("Coat Weight", wet.outputs[0]); k.set("Coat Roughness", .28); k.set("Subsurface Weight", .22); k.set("Subsurface Scale", .10); k.set("Subsurface Radius", (1, .3, .2))
    k.bump(k.math("ADD", k.noise(5, 6, .65, vec=k.scale((.5, 1.4, 2))), k.math("MULTIPLY", k.math("MULTIPLY", soft, k.noise(13, 8, .8)), 2.2)), .9, .09)
    o = ball((0, 0, 0), 1.0, k.m, seg=120); V = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get("co", V); V = V.reshape(-1, 3); V = np.sign(V) * np.abs(V) ** np.array([.62, .62, .55]) * np.array([.98, .66, .44])
    x, y, z = V.T; n_ = V / np.linalg.norm(V, axis=1, keepdims=True); r = .055 * np.sin(x * 3.1 + 1) * np.sin(y * 4 + z * 3) + .035 * np.sin(x * 7 + y * 5 + 2) + .022 * np.sin(x * 15 + z * 9) * np.sin(y * 13) - .07 * np.exp(-((x - .28 + .3 * y) / .07) ** 2) * (z > -.1) - .05 * np.exp(-((x + .42 - .2 * y) / .06) ** 2) * (z > -.1); V = V + n_ * r[:, None]; V[:, 2] = np.maximum(V[:, 2], -.42)
    o.data.vertices.foreach_set("co", V.reshape(-1)); o.data.update(); o.location = loc; o.scale = (s, s, s); o.rotation_euler.z = rot; o["h"] = .40 * s; return o, cv.outputs[0], wet.outputs[0]


def citrus(r=.42, cut=True, loc=(0, 0, 0), parent=None):
    """すっぱいオレンジ。cut なら半分（断面は +Z）"""
    k = M("orange"); s = k.n("ShaderNodeSeparateXYZ"); k.put(s, 0, k.co); X, Y, Z = s.outputs; q = k.math("DIVIDE", k.math("SQRT", k.math("ADD", k.math("POWER", X, 2.0), k.math("POWER", Y, 2.0))), r); ang = k.math("ARCTAN2", Y, X)
    rind = k.mix(k.noise(2, 4), (.86, .30, .015), (.92, .42, .03))
    if cut:
        seg = k.math("ABSOLUTE", k.math("SINE", k.math("MULTIPLY", ang, 5.0))); wall = k.math("GREATER_THAN", k.math("MULTIPLY", seg, q), .13); pulp = k.mix(k.noise(12, 5, .6, vec=k.scale((1, 1, .2))), (.90, .36, .02), (.98, .62, .10))
        c = k.mix(k.math("MULTIPLY", wall, k.ramp(q, [(.10, 0.0), (.14, 1.0), (.82, 1.0), (.85, 0.0)])), (.95, .84, .58), pulp); top = k.math("GREATER_THAN", Z, -.012); c = k.mix(top, rind, k.mix(k.ramp(q, [(.94, 0.0), (.955, 1.0)]), c, rind))
    else: c = rind
    k.set("Base Color", c); k.set("Roughness", .28); k.set("Coat Weight", .45); k.set("Subsurface Weight", .2); k.set("Subsurface Scale", .08); k.bump(k.voro(34), .25, .012)
    if not cut: return ball(loc, (r, r, r * .96), k.m, parent)
    pr = [(.001, 0)] + [(r * i / 30, 0) for i in range(1, 31)] + [(r * math.cos(t), -r * .92 * math.sin(t)) for t in np.linspace(.05, 1.569, 16)]; o = lathe(pr, k.m, loc, parent); return o


def onion_red(loc, r=.45):
    o = onion(loc, r); m = o.data.materials[0].copy(); o.data.materials[0] = m; ra = next(n for n in m.node_tree.nodes if n.type == "VALTORGB")
    for e, c in zip(ra.color_ramp.elements, ((.16, .012, .055), (.30, .03, .12), (.44, .09, .22))): e.color = (*c, 1)
    return o


def m_redonion():
    k = M("redon", Roughness=.18, Coat_Weight=.5, Subsurface_Weight=.25, Subsurface_Scale=.05); s = k.n("ShaderNodeSeparateXYZ"); k.put(s, 0, k.co)
    k.set("Base Color", k.mix(k.ramp(k.math("ADD", s.outputs[2], .5), [(.45, 0.0), (.55, 1.0)]), (.84, .60, .74), (.46, .035, .20))); return k.m


def sliver(mat, r, sweep=3.4, w=.07, h=.05, a0=0.0):
    n = 22; V = []
    for j in range(n + 1): a = a0 + sweep * j / n; f = 1 + w / r; t = min(1, 6 * min(j, n - j) / n + .25); V += [(r * math.cos(a), r * math.sin(a), -h * t), (r * f * math.cos(a), r * f * math.sin(a), -h * t), (r * f * math.cos(a), r * f * math.sin(a), h * t), (r * math.cos(a), r * math.sin(a), h * t)]
    return mesh("sl", V, [(4 * j + c, 4 * j + (c + 1) % 4, 4 * j + 4 + (c + 1) % 4, 4 * j + 4 + c) for j in range(n) for c in range(4)] + [(0, 1, 2, 3), (4 * n + 3, 4 * n + 2, 4 * n + 1, 4 * n)], mat, True)


def mortar(loc, r=1.0):
    k = M("lava", Roughness=.85); k.set("Base Color", k.ramp(k.noise(9, 6, .7), [(.3, (.045, .042, .04)), (.7, (.16, .15, .14))])); k.bump(k.voro(16), .8, .04)
    e = link(bpy.data.objects.new("mortar", None)); e.location = loc
    lathe([(.001, .25), (r * .7, .22), (r * .95, .5), (r, .95), (r * .93, 1.0), (r * .82, .92), (r * .62, .55), (.001, .42)], k.m, parent=e)
    for i in range(3): a = i * 2.094 + .5; ball((r * .55 * math.cos(a), r * .55 * math.sin(a), .14), (.2, .2, .17), k.m, e)
    p = link(bpy.data.objects.new("pestle", None), e); lathe([(.001, 0), (.18, .03), (.23, .15), (.17, .5), (.13, 1.0), (.15, 1.35), (.10, 1.5), (.001, 1.52)], k.m, parent=p); return e, p


def m_paste():
    k = M("paste"); k.set("Base Color", k.mix(k.noise(8, 6, .7), (.36, .022, .006), (.64, .075, .012))); k.set("Roughness", .35); k.set("Coat Weight", .4); k.set("Subsurface Weight", .15); k.set("Subsurface Scale", .05); k.bump(k.noise(9, 7, .75), .9, .07); return k.m


def cheese(loc, rot=0.0, s=1.0):
    k = M("cheese", Base_Color=(.93, .44, .06), Roughness=.4, Subsurface_Weight=.35, Subsurface_Scale=.12, Coat_Weight=.15); k.bump(k.noise(6, 4), .15, .02); a = .42; pts = [(0, 0), (1.5 * math.cos(-a), 1.5 * math.sin(-a))] + [(1.55 * math.cos(t), 1.55 * math.sin(t)) for t in np.linspace(-a, a, 9)] + [(1.5 * math.cos(a), 1.5 * math.sin(a))]; n = len(pts)
    o = mesh("cheese", [(x - .8, y, 0) for x, y in pts] + [(x - .8, y, .72) for x, y in pts], [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], k.m); b = o.modifiers.new("b", "BEVEL"); b.width = .04; b.segments = 3
    hole = plain("hole", (.70, .27, .03), .6)
    for x, y, z, r in ((.1, -.40, .42, .13), (-.25, -.24, .22, .09), (.45, -.55, .22, .10)): ball((x, y, z), (r, .05, r), hole, o, rot=(0, 0, -a))
    for x, y, r in ((.2, .1, .14), (-.2, -.02, .09), (.48, -.2, .1)): ball((x, y, .715), (r, r, .02), hole, o)
    o.location = loc; o.rotation_euler.z = rot; o.scale = (s, s, s); return o


def m_banana():
    lf = M("bl"); sx = lf.n("ShaderNodeSeparateXYZ"); lf.put(sx, 0, lf.co); vn = lf.math("ABSOLUTE", lf.math("SINE", lf.math("ADD", lf.math("MULTIPLY", sx.outputs[1], 24.0), lf.math("MULTIPLY", sx.outputs[0], 3.0)))); c = lf.mix(lf.math("POWER", vn, .6), (.10, .22, .03), (.17, .34, .055)); lf.set("Base Color", lf.mix(lf.math("MULTIPLY", lf.noise(1.3, 5), .5), c, (.30, .40, .09))); lf.set("Roughness", .30); lf.set("Coat Weight", .3); lf.bump(vn, .30, .02); return lf.m


class LeafWrap:
    """肉の左右から折りたたむバナナの葉。set(t): 0=広げた形 1=包んだ形"""
    def __init__(self, loc, hx=1.20, hz=1.10, w=1.02, mat=None):
        self.N, self.J = 60, 20; self.hx, self.hz, self.w = hx, hz, w; self.o = grid(lambda u, v: (0, 0, 0), self.N, self.J, mat or m_banana(), "wrap", thick=.03); self.o.location = loc; self.set(0)

    def set(self, t):
        L = self.hx + self.hz + 1.28; V = []
        for i in range(self.N + 1):
            s = -L + 2 * L * i / self.N; sg = 1 if s > 0 else -1; a = abs(s); tt = min(1, max(0, t * 1.25 - (.25 if sg > 0 else 0))); x = z = 0.0; d = 0.0; n = 40
            for q in range(n):  # 角を丸めながら進む
                m = a * (q + .5) / n; f = lambda c: (lambda y: y * y * (3 - 2 * y))(min(1, max(0, (m - c) / .28 + .5))); d = (f(self.hx) + f(self.hx + self.hz)) * math.pi / 2 * tt; x += math.cos(d) * a / n; z += math.sin(d) * a / n
            for j in range(self.J + 1): y = -self.w + 2 * self.w * j / self.J; V.append((sg * x, y * (1 - .16 * (a / L) ** 3 + .05 * math.sin(s * 5)), z + .012 + .03 * math.sin(y * 5 + s * 2) * (1 - tt) + (.045 if sg > 0 else 0) * tt))
        self.o.data.vertices.foreach_set("co", np.array(V).reshape(-1)); self.o.data.update()


def parcel(loc, mat=None):
    """包み終わった形。ひもは strings に入る"""
    b = box("parcel", (2.15, 1.75, 1.0), loc, mat or m_banana(), .24, seg=6); tw = plain("tw", (.64, .49, .29), .9); st = [box("tw", (.09, 1.80, 1.05), (x, 0, 0), tw, .24, b) for x in (-.52, .52)] + [box("tw", (2.20, .09, 1.05), (0, 0, 0), tw, .24, b)]; return b, st


def shreds(loc, R=.95, h=.62, n=1000, seed=2):
    """ほぐした肉の山"""
    rng = np.random.default_rng(seed); V, F = [], []; k = M("shred", Roughness=.42, Coat_Weight=.35, Subsurface_Weight=.2, Subsurface_Scale=.06); rd = k.n("ShaderNodeNewGeometry").outputs["Random Per Island"]; k.set("Base Color", k.ramp(rd, [(0, (.36, .045, .012)), (.45, (.58, .115, .028)), (.8, (.68, .21, .065)), (1, (.74, .38, .20))])); k.bump(k.noise(26, 4, vec=k.scale((1, 1, 1))), .5, .02); S = 9
    for i in range(n):
        q = R * rng.uniform(0, 1) ** .55; a = rng.uniform(0, 6.283); c = np.array([q * math.cos(a), q * math.sin(a), h * (1 - (q / R) ** 1.9) * rng.uniform(.75, 1.05) + .05]); cl = int(3 * (a + q * 2)); d = cl * 2.4 + rng.normal(0, .35); L = rng.uniform(.14, .62); r = rng.choice([.016, .024, .036, .062], p=[.3, .35, .25, .10]) * rng.uniform(.8, 1.2); bend = rng.normal(0, .45); b0 = len(V); til = rng.normal(0, .22) - .0
        p = np.zeros(3) ; P = []
        for j in range(S): e = d + bend * (j / (S - 1) - .5); P.append(p.copy()); p = p + np.array([math.cos(e), math.sin(e), til * math.cos(j)]) * L / (S - 1)
        P = np.array(P); P = P - P.mean(0) + c; rr = np.hypot(P[:, 0], P[:, 1]); P[:, 2] = np.maximum(P[:, 2] - .28 * np.maximum(0, rr - q), .03)
        for j in range(S):
            t = P[min(S - 1, j + 1)] - P[max(0, j - 1)]; t /= np.linalg.norm(t); u = np.cross(t, (0, 0, 1)); u /= np.linalg.norm(u) + 1e-9; w = np.cross(u, t); f = r * (.45 + .55 * math.sin(math.pi * (j + .5) / S)) * (1 + .2 * rng.normal())
            for m in range(5): g = 2 * math.pi * m / 5; V.append(P[j] + (u * math.cos(g) * 1.7 + w * math.sin(g)) * f)
        for j in range(S - 1): F += [(b0 + j * 5 + m, b0 + j * 5 + (m + 1) % 5, b0 + j * 5 + 5 + (m + 1) % 5, b0 + j * 5 + 5 + m) for m in range(5)]
        F += [tuple(b0 + m for m in range(5))[::-1], tuple(b0 + (S - 1) * 5 + m for m in range(5))]
    o = mesh("shreds", V, F, k.m, True); o.location = loc; ball((0, 0, 0), (R * .8, R * .8, h * .8), plain("sc", (.25, .05, .015), .7), o); return o


def plate(loc, s=1.0):
    o = lathe([(.001, 0), (1.2, 0), (1.35, .05), (1.9, .30), (2.25, .36), (2.27, .40), (1.9, .37), (1.3, .13), (1.2, .10), (.001, .10)], plain("china", (.86, .86, .84), .10, Coat_Weight=.8), loc); o.scale = (s, s, s); return o


def glassbowl(loc, r=1.2):
    g = M("glass", Base_Color=(.95, .98, .97), Roughness=.02, Transmission_Weight=1.0, IOR=1.18).m; o = lathe([(.001, .04), (r * .5, .04), (r * .85, .35), (r, .95), (r * 1.03, .97), (r * 1.03, .93), (r * .90, .30), (r * .55, 0), (.001, 0)], g, loc); return o


def stream(mat, n=1):
    """注ぐ液の細い流れ。set(上, 下, 太さ)"""
    o = lathe([(1, i / 20) for i in range(21)], mat, n=20, wob=lambda a, r, z: (r * (1 + .18 * math.sin(z * 17 + a)) * (1.25 - .45 * z), z))
    def st(top, bot, r): o.location = (top[0], top[1], bot); o.scale = (r, r, max(.001, top[2] - bot)); o.hide_render = r <= 0
    return st


def bottle(mat, parent=None):
    e = link(bpy.data.objects.new("bottle", None), parent); lathe([(.001, 0), (.36, 0), (.38, .06), (.38, 1.1), (.30, 1.35), (.13, 1.6), (.12, 1.95), (.15, 1.97), (.15, 2.05), (.10, 2.05), (.10, 1.9)], mat, parent=e); return e
