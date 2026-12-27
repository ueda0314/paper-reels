"""人物: 体の断面をつないだメッシュ + 骨。体と走りの式は、予告編『消えた60秒』の people.py から。頭・顔・手は作り直した。1単位 = 1m。前は +Y、右は +X"""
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


# ---------- 顔 ----------
HC, HR = (0.0, .004, 1.715), (.128, .128, .148)
def surf(x, z, off=0.0):
    u = 1 - (x / HR[0]) ** 2 - ((z - HC[2]) / HR[2]) ** 2; return HC[1] + HR[1] * math.sqrt(max(u, .02)) + off


def patch(p, cx, cz, fn, mat, off, n=28, rings=5):
    """顔の面に沿う平たい形。fn(角度) -> (dx, dz)"""
    V = [(cx, surf(cx, cz, off), cz)]
    for k in range(1, rings + 1):
        for i in range(n): dx, dz = fn(2 * math.pi * i / n); x, z = cx + dx * k / rings, cz + dz * k / rings; V.append((x, surf(x, z, off * (1 if k < rings else .2)), z))
    F = [(0, 1 + (i + 1) % n, 1 + i) for i in range(n)] + [(1 + (k - 1) * n + i, 1 + (k - 1) * n + (i + 1) % n, 1 + k * n + (i + 1) % n, 1 + k * n + i) for k in range(1, rings) for i in range(n)]
    p.add(V, F, mat, {"head": np.ones(len(V))})


def stroke(p, P, w, mat, off=.004):
    """顔の面に沿う太い線。P: [(x, z)]"""
    P = np.array(P, float); d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; nn = np.c_[-d[:, 1], d[:, 0]]; m = len(P); V = []
    ww = w * np.sqrt(np.clip(1 - (np.linspace(-1, 1, m) * .93) ** 4, 0, 1))
    for e, o in ((-1, .3), (0, 1), (1, .3)): Q = P + nn * (ww * e)[:, None]; V += [(x, surf(x, z, off * o), z) for x, z in Q]
    F = [(r * m + i, r * m + i + 1, (r + 1) * m + i + 1, (r + 1) * m + i) for r in range(2) for i in range(m - 1)]; p.add(V, F, mat, {"head": np.ones(3 * m)})


def head(p, face, hair, hat):
    one = lambda V: {"head": np.ones(len(V))}; cx, cy, cz = HC; rx, ry, rz = HR; ts = np.linspace(-1, 1, 41)
    keys = [(cz + rz * math.sin(t * math.pi / 2), 0, cy, max(.004, rx * math.cos(t * math.pi / 2)), max(.004, ry * math.cos(t * math.pi / 2))) for t in np.linspace(-1, 1, 19)]
    V, F = loft(keys, 60, seg=56); p.add(V, F, 2, one(V))
    V, F = loft([(-.012, 0, 0, .004, .004), (0, 0, 0, .013, .012), (.014, 0, 0, .004, .004)], 9, "y", seg=14); V += np.array([0, surf(0, 1.690) + .004, 1.690]); p.add(V, F, 2, one(V))  # 鼻
    for s in (-1, 1):
        V, F = loft([(1.660, s * .124, -.004, .008, .012), (1.685, s * .132, -.006, .013, .022), (1.715, s * .134, -.008, .013, .024), (1.735, s * .128, -.006, .006, .010)], 10, seg=14); p.add(V, F, 2, one(V))  # 耳
        el = lambda a, b: (lambda t: (a * math.cos(t), b * math.sin(t)))
        if face == "pain":
            patch(p, s * .048, 1.712, el(.0165, .0125), 8, .0022); patch(p, s * .046, 1.711, el(.0085, .0095), 7, .0040); patch(p, s * .046 + .003, 1.715, el(.0025, .0028), 8, .0052)
            stroke(p, [(s * (.022 + .054 * u), 1.760 - .030 * u ** 1.3) for u in np.linspace(0, 1, 12)], .0058, 3)   # ハの字のまゆ
            stroke(p, [(s * (.030 + .038 * u), 1.727 - .010 * u ** 2) for u in np.linspace(0, 1, 9)], .0032, 3)
            stroke(p, [(s * (.032 + .032 * u), 1.692 + .003 * u) for u in np.linspace(0, 1, 8)], .0018, 9)
            stroke(p, [(s * .010, 1.752), (s * .009, 1.760), (s * .010, 1.768)], .0014, 9)
        elif face == "smile":
            stroke(p, [(s * .046 + .021 * u, 1.704 + .015 * (1 - u * u)) for u in np.linspace(-1, 1, 15)], .0042, 3); stroke(p, [(s * .046 + .020 * u, 1.748 + .006 * (1 - u * u)) for u in np.linspace(-1, 1, 10)], .0036, 3)
        else:
            patch(p, s * .046, 1.710, el(.0095, .0140), 7, .0030); patch(p, s * .046 + .003, 1.716, el(.0030, .0035), 8, .0046); stroke(p, [(s * .046 + .020 * u, 1.746 + .006 * (1 - u * u)) for u in np.linspace(-1, 1, 10)], .0036, 3)
        patch(p, s * .078, 1.668, el(.017, .011), 9, .0016)
    if face == "pain":  # あえぐ口
        patch(p, 0, 1.633, lambda t: (.034 * math.cos(t) * (1 - .12 * math.sin(t)), .025 * math.sin(t)), 7, .0024); patch(p, 0, 1.650, lambda t: (.022 * math.cos(t), .0050 * math.sin(t)), 8, .0046); patch(p, 0, 1.619, lambda t: (.019 * math.cos(t), .008 * math.sin(t)), 9, .0042)
        for x, z, r in ((.088, 1.742, .0085), (-.094, 1.715, .0075), (-.066, 1.785, .0070), (.099, 1.680, .0065), (.040, 1.792, .0055), (-.085, 1.655, .006)):  # 汗
            V, F = loft([(-1.0, 0, 0, .1, .1), (-.8, 0, 0, .72, .5), (-.2, 0, 0, 1, .7), (.7, 0, 0, .55, .4), (1.8, 0, 0, .05, .05)], 12, seg=12); V = V * r + np.array([x, surf(x, z) + r * .25, z]); p.add(V, F, 10, one(V))
    else:  # 笑った口
        w = .034 if face == "smile" else .026; f_ = lambda t: (w * math.cos(t), (.0045 if math.sin(t) > 0 else .024) * math.sin(t)); patch(p, 0, 1.652, f_, 7, .0024); patch(p, 0, 1.636, lambda t: (.017 * math.cos(t), .0065 * math.sin(t)), 9, .0042)
    # 髪
    g = {0: 1.085, 1: 1.11, 2: 1.10, 3: 1.06}[hair]; V, F = loft(keys, 64, seg=72); H = np.array(HC) + (V - np.array(HC)) * g; H[:, 2] += .010; th = np.arctan2(H[:, 0], H[:, 1])
    H += ((H - np.array(HC)) * (.020 * np.sin(th * 13 + H[:, 2] * 25) * sm(H[:, 2], 1.6, 1.78))[:, None]); ce = np.array([H[list(q)].mean(0) for q in F]); a = np.arctan2(ce[:, 0], ce[:, 1]); fr = np.abs(a)
    lo = {0: 1.655, 1: 1.52 + .05, 2: 1.60, 3: 1.67}[hair]; line = 1.784 + .012 * np.abs(np.sin(a * 5.2 + .6)) - .008 * np.cos(a * 3); line = line + (lo - line) * sm(fr, .95, 1.5 if hair != 1 else 1.25)
    p.add(H, [q for q, zc, lc in zip(F, ce[:, 2], line) if zc > lc], 3, one(H))
    if hair == 1:  # うしろで束ねる
        V, F = loft([(1.50, 0, -.150, .010, .012), (1.56, 0, -.158, .034, .034), (1.66, 0, -.150, .042, .040), (1.74, 0, -.130, .024, .026)], 16, seg=18); p.add(V, F, 3, one(V))
    if hat:
        V, F = loft([(1.800, 0, 0, .262, .268), (1.806, 0, 0, .264, .270), (1.812, 0, 0, .258, .264), (1.822, 0, 0, .150, .152), (1.86, 0, 0, .138, .140), (1.90, 0, 0, .122, .124), (1.918, 0, 0, .085, .087), (1.924, 0, 0, .008, .008)], 40, seg=64); p.add(V, F, 11, one(V))
        V, F = loft([(1.824, 0, 0, .1525, .1545), (1.832, 0, 0, .1500, .152), (1.848, 0, 0, .1455, .1475)], 5, seg=64); p.add(V, F[:-2], 5, one(V))


KINDS = {  # suit, 顔, 髪, 帽子
    "hero": (True, "pain", 0, False), "hero2": (False, "calm", 0, False), "f0": (False, "smile", 0, False), "f1": (False, "smile", 1, False), "f2": (False, "smile", 1, True), "f3": (False, "calm", 3, True), "f4": (False, "calm", 1, False), "f5": (False, "smile", 3, False)}


def body(coat, suit=True, face="pain", hair=0, hat=False):
    """0 上着 1 ズボン 2 肌 3 髪 4 シャツ 5 ネクタイ 6 靴 7 口の中・黒目 8 白 9 ほお 10 汗 11 麦わら"""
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
    for s in ((-1, 1) if suit else ()):
        L = [(s * .068, .062, 1.475), (s * .052, .098, 1.43), (s * .012, .137, 1.19), (s * .055, .142, 1.27), (s * .098, .121, 1.37), (s * .108, .100, 1.41)]
        v = [np.array(q) + (0, d, 0) for d in (.014, 0) for q in L]; f = [tuple(range(6))[::s], tuple(range(6, 12))[::-s]] + [(i, (i + 1) % 6, 6 + (i + 1) % 6, 6 + i) for i in range(6)]
        p.add(v, f, 0, {"chest": np.ones(12)})
    # シャツの三角とネクタイ: 胸の面に沿わせた、なめらかな帯
    from scipy.interpolate import PchipInterpolator
    K = np.array(sorted(keys)); prof = PchipInterpolator(K[:, 0], K[:, 1:])
    def strip(zs, hw, off, mat, nx=9):
        if not suit: return
        V = []
        for z_, w_ in zip(zs, hw):
            _, cy, rx, ry = prof(z_)
            for u in np.linspace(-1, 1, nx): x_ = u * w_; V.append((x_, cy + ry * (1 - min(.99, abs(x_) / rx) ** 2.3) ** (1 / 2.3) + off, z_))
        F = [(i * nx + j, i * nx + j + 1, (i + 1) * nx + j + 1, (i + 1) * nx + j) for i in range(len(zs) - 1) for j in range(nx - 1)]; p.add(V, [f[::-1] for f in F], mat, {"chest": np.ones(len(V))})
    zs = np.linspace(1.17, 1.49, 26); strip(zs, .004 + .064 * np.clip((zs - 1.17) / .27, 0, 1), .004, 4)
    zt = np.linspace(1.175, 1.468, 26); strip(zt, np.interp(zt, [1.175, 1.24, 1.42, 1.434, 1.45, 1.468], [.030, .028, .015, .015, .021, .018]), .009, 5, 5)
    # 首と頭（大きめで丸い、人形らしい頭）
    V, F = loft([(1.44, 0, -.012, .052, .054), (1.50, 0, -.008, .046, .05), (1.60, 0, .0, .046, .05)], 8); p.add(V, F, 2, {"head": sm(V[:, 2], 1.45, 1.53), "chest": 1 - sm(V[:, 2], 1.45, 1.53)})
    k0 = len(p.V); head(p, face, hair, hat)
    for i in range(k0, len(p.V)): p.V[i] = p.V[i] - np.array([0, 0, .038])
    for s in (-1, 1):
        S = "R" if s > 0 else "L"
        # 腕
        S = "R" if s > 0 else "L"
        V, F = loft([(.905, s * .225, .006, .034, .036), (1.02, s * .222, .004, .041, .043), (1.15, s * .215, 0, .050, .052), (1.30, s * .205, 0, .057, .062), (1.40, s * .190, -.002, .062, .068), (1.45, s * .160, -.004, .045, .055), (1.468, s * .135, -.006, .015, .03)], 34, seg=22); z = V[:, 2]
        up = sm(z, 1.09, 1.21); sh = sm(z, 1.41, 1.47) * .5; p.add(V, F, 0, {"ua" + S: up * (1 - sh), "fa" + S: 1 - up, "chest": up * sh})
        V, F = loft([(.888, s * .225, .008, .029, .03), (.925, s * .225, .008, .031, .032)], 3, seg=18); p.add(V, F, 4 if suit else 0, {"fa" + S: one(V)})
        # 手: てのひら・指4本・親指
        one_ = lambda V: {"ha" + S: np.ones(len(V))}
        V, F = loft([(.808, s * .224, .012, .011, .036), (.83, s * .225, .012, .0155, .041), (.86, s * .225, .010, .0165, .039), (.90, s * .225, .008, .019, .026)], 14, seg=20, pw=2.4); p.add(V, F, 2, one_(V))
        for j, (y, l) in enumerate(((.041, .072), (.022, .080), (.002, .074), (-.017, .058))):
            z0 = .826; V, F = loft([(z0 - l, s * (.214 - .006), y + .002, .004, .004), (z0 - l * .93, s * (.216 - .005), y + .001, .0085, .0085), (z0 - l * .5, s * .220, y, .0096, .0098), (z0, s * .225, y, .0105, .0108)], 9, seg=12); p.add(V, F, 2, one_(V))
        V, F = loft([(.782, s * .206, .070, .004, .004), (.788, s * .207, .068, .009, .0095), (.82, s * .212, .058, .0108, .012), (.866, s * .220, .030, .013, .016)], 9, seg=12); p.add(V, F, 2, one_(V))
        # 脚と靴
        V, F = loft([(.055, s * .095, -.012, .062, .072), (.12, s * .095, -.008, .058, .066), (.30, s * .095, -.012, .062, .070), (.50, s * .095, .0, .067, .073), (.72, s * .097, 0, .080, .088)] + ([(.84, s * .085, 0, .062, .070), (.88, s * .075, 0, .03, .04)] if coat else [(.90, s * .090, -.005, .088, .106), (.96, s * .080, -.005, .078, .105)]), 44, seg=28); z = V[:, 2]
        th = sm(z, .43, .57); hp = sm(z, .88, .98) * .7; p.add(V, F, 1, {"th" + S: th * (1 - hp), "sh" + S: 1 - th, "root": th * hp})
        V, F = loft([(-.085, s * .095, .045, .012, .02), (-.07, s * .095, .050, .034, .045), (.0, s * .095, .052, .038, .050), (.08, s * .098, .036, .042, .035), (.15, s * .100, .028, .040, .027), (.185, s * .100, .022, .024, .020), (.195, s * .1, .02, .006, .01)], 22, "y", 2.6, 24)
        V[:, 2] = np.maximum(V[:, 2], .001); p.add(V, F, 6, {"ft" + S: one(V)})
    return p


def mats(kind):
    if kind in _mats: return _mats[kind]
    def cloth(name, col=None, r=.8):
        k = M(name, Roughness=r, Sheen_Weight=.3); k.set("Base Color", col if col else k.n("ShaderNodeObjectInfo").outputs["Color"]); k.bump(k.noise(220, 2), .15, .002); return k.m
    skin = M("skin", Base_Color=(.72, .42, .28), Roughness=.5, Subsurface_Weight=.12, Subsurface_Scale=.012).m
    st = M("straw", Roughness=.8); w = st.n("ShaderNodeTexWave", wave_type="RINGS", rings_direction="Z"); st.put(w, 0, st.co); st.put(w, "Scale", 22); st.set("Base Color", st.mix(w.outputs[0], (.62, .42, .17), (.80, .60, .30))); st.bump(w.outputs[0], .3, .004)
    H = {"hero": (.018, .014, .012), "hero2": (.018, .014, .012), "f0": (.05, .028, .016), "f1": (.025, .016, .012), "f2": (.09, .045, .02), "f3": (.30, .29, .28), "f4": (.03, .02, .015), "f5": (.45, .44, .43)}[kind]
    suit = kind == "hero"
    _mats[kind] = [cloth("suit", (.060, .095, .20), .7) if suit else (cloth("ws", (.78, .78, .76)) if kind == "hero2" else cloth("top")), cloth("trs", (.045, .065, .13) if suit else (.09, .14, .24)), skin, plain("hair", H, .5), plain("shirt", (.80, .80, .82), .7),
                   plain("tie", (.55, .03, .035) if suit else (.30, .06, .04), .5), plain("shoe", (.02, .014, .01) if suit else (.16, .09, .05), .3 if suit else .8), plain("mouth", (.035, .008, .010), .4), plain("white", (.85, .85, .85), .35), plain("cheek", (.80, .27, .20), .6),
                   M("sweat", Base_Color=(.65, .85, 1), Roughness=.05, Emission_Color=(.5, .8, 1), Emission_Strength=.25, Coat_Weight=1).m, st.m]
    return _mats[kind]


def rots(pose): return {b: Euler([math.radians(v) for v in pose.get(b, (0, 0, 0))]).to_matrix() for b in BONES}


def low(q):
    """腰から見た、いちばん低い足先の高さ"""
    lo = 9
    for S in "LR":
        T = q["root"]; P = Vector((0, 0, 0))
        for a, b in (("root", "th"), ("th", "sh"), ("sh", "ft")): P = P + T @ (Vector(BONES[b + S][1]) - Vector(BONES[a if a == "root" else a + S][1])); T = T @ q[b + S]
        for v in ((0, .18, -.085), (0, -.08, -.085)): lo = min(lo, (P + T @ Vector(v)).z)
    return lo


def point(pose, b, off=(0, 0, 0)):
    """姿勢から、骨 b の上の点の位置（足もとが原点、向きは +Y）"""
    q = rots(pose); chain = []
    while b: chain.append(b); b = BONES[b][0]
    chain = chain[::-1]; P = Vector(BONES["root"][1]) + Vector((0, 0, pose.get("dz", 0.0))); T = q["root"]
    for a, c in zip(chain, chain[1:]): P = P + T @ (Vector(BONES[c][1]) - Vector(BONES[a][1])); T = T @ q[c]
    return P + T @ Vector(off)


class Person:
    def __init__(s, kind="agent", name="p", color=(.05, .05, .06)):
        if kind not in _mesh:
            su, fa, ha, ht = KINDS[kind]; p = body(False, su, fa, ha, ht); V = np.concatenate(p.V); me = bpy.data.meshes.new(kind); me.from_pydata(V.tolist(), [], p.F)
            for m in mats(kind): me.materials.append(m)
            idx = p.mat
            me.polygons.foreach_set("material_index", idx); me.polygons.foreach_set("use_smooth", [True] * len(idx)); me.update(); _mesh[kind] = (me, p.W)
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
        dz = pose.get("dz", 0.0)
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
        s.eye = Matrix.Rotation(yaw, 3, "Z") @ (P + T @ Vector((0, .10, .18))) + Vector(loc)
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


PANT = {"root": (-34, 0, 0), "chest": (-20, 0, 0), "head": (18, 0, 0), "thR": (56, -7, 0), "shR": (-42, 0, 0), "ftR": (18, 0, 0), "thL": (50, 7, 0), "shL": (-34, 0, 0), "ftL": (16, 0, 0),
        "uaL": (66, 12, 0), "faL": (22, 0, 0), "uaR": (66, -12, 0), "faR": (22, 0, 0)}
def sit(lean=6): return {"root": (-lean * .3, 0, 0), "chest": (-lean, 0, 0), "head": (lean, 0, 0), "thR": (88, -5, 0), "shR": (-86, 0, 0), "thL": (88, 5, 0), "shL": (-86, 0, 0), "uaL": (34, 6, 0), "faL": (62, 0, -14), "uaR": (34, -6, 0), "faR": (62, 0, 14)}


SC = ("dz", "lift", "mw", "mdz")
def mix(a, b, u):
    u = min(1, max(0, u)); u = u * u * (3 - 2 * u); o = {}
    for k in set(a) | set(b):
        x, y = a.get(k, 0.0 if k in SC else (0, 0, 0)), b.get(k, 0.0 if k in SC else (0, 0, 0))
        o[k] = x + (y - x) * u if k in SC else tuple(p + (q - p) * u for p, q in zip(x, y))
    return o
