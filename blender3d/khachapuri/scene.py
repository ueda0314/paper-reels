"""ハチャプリの回の3D。キッチン・ロボット・カットの型は cochinita/scene.py, scene2.py と共通。
usage: scene.py <shot,..|all> [stills 0,.5,1] ; SC=解像度% SPP= THREADS= OUT= PART=i/n"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "cochinita")); os.environ.setdefault("OUT", f"{HERE}/out/frames")
import importlib.util
_s = importlib.util.spec_from_file_location("scene", f"{HERE}/../cochinita/scene.py"); S1 = importlib.util.module_from_spec(_s); sys.modules["scene"] = S1; _s.loader.exec_module(S1)
import scene2 as S2
from scene2 import *

# ---------- 食材 ----------
WHITE = (.90, .86, .76)


def m_dough():
    """生地。bake 0=生 1=焼き色がついた"""
    k = M("dough"); bk = val(k); sp = k.n("ShaderNodeSeparateXYZ"); k.put(sp, 0, k.co); n = k.noise(2.2, 6, .6); raw = k.mix(k.noise(5, 6, .7), (.80, .66, .47), (.90, .80, .63))
    hi = k.math("ADD", k.math("MULTIPLY", sp.outputs[2], .75), k.math("MULTIPLY", n, .75)); br = k.ramp(hi, [(.30, (.74, .47, .20)), (.52, (.60, .28, .07)), (.72, (.36, .12, .025))]); sp2 = k.ramp(k.noise(4.5, 5, .7), [(.60, 0.0), (.67, 1.0)]); br = k.mix(k.math("MULTIPLY", sp2, .85), br, (.10, .035, .012))
    f = k.ramp(k.math("ADD", k.math("MULTIPLY", bk.outputs[0], 1.5), k.math("SUBTRACT", n, .75)), [(.0, 0.0), (.75, 1.0)]); k.set("Base Color", k.mix(f, raw, br)); k.set("Roughness", .62); k.set("Subsurface Weight", .22); k.set("Subsurface Scale", .08); k.bump(k.math("ADD", k.noise(7, 6, .65), k.math("MULTIPLY", sp2, .4)), .30, .03); return k.m, bk.outputs[0]


def m_melt():
    """とけたチーズ。bake で焦げ目がつく"""
    k = M("melt"); bk = val(k); n = k.noise(3.4, 6, .66, dist=.5); c = k.mix(k.noise(2.0, 4), (.92, .68, .28), (.95, .80, .46)); sp = k.ramp(k.math("ADD", n, k.math("MULTIPLY", k.math("SUBTRACT", bk.outputs[0], 1.0), .4)), [(.50, 0.0), (.60, 1.0)]); d = k.ramp(k.math("ADD", n, k.math("MULTIPLY", k.math("SUBTRACT", bk.outputs[0], 1.0), .4)), [(.58, 0.0), (.68, 1.0)])
    k.set("Base Color", k.mix(d, k.mix(sp, c, (.66, .30, .06)), (.22, .07, .015))); k.set("Roughness", .24); k.set("Coat Weight", .6); k.set("Subsurface Weight", .3); k.set("Subsurface Scale", .10); k.bump(k.math("ADD", k.noise(5, 5, .6), k.math("MULTIPLY", k.voro(6), .5)), .5, .05); return k.m, bk.outputs[0]


def m_curd(): k = M("curd", Base_Color=(.97, .74, .40), Emission_Color=(1, .72, .30), Emission_Strength=.10, Roughness=.42, Subsurface_Weight=.4, Subsurface_Scale=.10, Coat_Weight=.25); k.bump(k.noise(14, 5), .25, .015); return k.m


class Boat:
    """set(t): 0=丸くのばした生地 1=舟の形。bake は焼き色、fill はとけたチーズの高さ、cut は右はしをちぎった形"""
    FI = [0, .3, .6, .85, .97, 1, 1, 1, 1, 1, 1, 1, 1]; FE = [0, 0, 0, 0, 0, .05, .18, .40, .64, .85, .97, 1.0, .93]
    ZB = [.16, .16, .16, .17, .20, .28, .42, .53, .54, .43, .26, .12, 0]; ZF = [.17, .17, .17, .17, .17, .17, .17, .17, .17, .16, .12, .06, 0]

    def __init__(self, loc=(0, 0, 0), rot=0.0, s=1.0, cut=False):
        self.e = empty("boat", None, loc); self.e.rotation_euler.z = rot; self.e.scale = (s, s, s); self.cut = cut; self.J = 72; self.m, self.bake = m_dough(); I, J = len(self.FI), self.J
        self.o = mesh("boat", [(0, 0, 0)] * (I * J), [(i * J + j, i * J + (j + 1) % J, (i + 1) * J + (j + 1) % J, (i + 1) * J + j) for i in range(I - 1) for j in range(J)], self.m, True, self.e); q = self.o.modifiers.new("s", "SUBSURF"); q.levels = q.render_levels = 2; self.ch = None; self.set(0)

    @staticmethod
    def inner(a, k=1.0): c, s = math.cos(a), math.sin(a); return 1.38 * c * k, .70 * math.copysign(abs(s) ** 1.12, s) * k

    def set(self, t):
        V = []
        for fi, fe, zb, zf in zip(self.FI, self.FE, self.ZB, self.ZF):
            for j in range(self.J):
                a = 2 * math.pi * j / self.J; c, s = math.cos(a), math.sin(a); xi, yi = self.inner(a, fi); xo, yo = 1.98 * c + .42 * c ** 13, 1.08 * math.copysign(abs(s) ** 1.06, s) * (1 - .34 * abs(c) ** 7); x, y = xi + (xo - xi) * fe, yi + (yo - yi) * fe; w = 1 + .07 * math.sin(3 * a + 1) + .05 * math.sin(7 * a)
                r = 1.62 * (fi * .72 + .28 * fe) * (1 + .03 * math.sin(3 * a + .5) + .015 * math.sin(8 * a)); u = min(1, max(0, t * 1.5 - .5 * (1 - abs(c)))); z = zf * (1 - u) + zb * w * u * (1 - .22 * abs(c) ** 10); x, y = r * c * (1 - t) + x * t, r * s * .94 * (1 - t) + y * t
                if self.cut and x > 1.42: x = 1.42 + .10 * math.sin(y * 16) + .05 * math.sin(z * 25); z *= .85
                V.append((x, y, z))
        self.o.data.vertices.foreach_set("co", np.array(V).reshape(-1)); self.o.data.update()

    def melt(self, lvl=.40, bake=1.0):
        """とけたチーズの面を足す"""
        self.cm, self.cb = m_melt(); self.cb.default_value = bake; f = lambda u, v: (*self.inner(v * 2 * math.pi, u * 1.10), lvl + .10 * (1 - u * u) + .025 * math.sin(9 * u * math.cos(6.283 * v) + 2) * math.sin(7 * u * math.sin(6.283 * v)) - .10 * max(0, u - .9) * 10 * .3)
        self.ch = grid(f, 22, 72, self.cm, "melt", self.e); return self

    def egg(self, x=.0, y=.0, z=.50):
        w = M("wht", Base_Color=(.93, .91, .84), Roughness=.12, Coat_Weight=.8, Subsurface_Weight=.4, Subsurface_Scale=.08); self.w = lathe([(.001, .055), (.30, .05), (.46, .035), (.55, .0), (.50, -.03)], w.m, (x, y, z), self.e, wob=lambda a, r, z: (r * (1 + .10 * math.sin(3 * a + 1) + .05 * math.sin(5 * a)), z)); self.y = ball((x, y, z + .10), (.30, .30, .20), m_yolk(), self.e); return self

    def pile(self, seed=5, n=900):
        o = shreds((0, 0, .18), 1.0, .62, n, seed); o.parent = self.e; o.scale = (1.36, .70, 1); o.data.materials[0] = m_curd()
        for c in o.children: c.data.materials[0] = o.data.materials[0]
        return o

    def butter(self, x=.30, y=-.12, z=.62): self.b = box("butter", (.36, .34, .15), (x, y, z), m_butter(), .035, self.e, 4); self.b.rotation_euler = (.12, -.10, .5); return self


def m_yolk(): return M("yolk", Base_Color=(.96, .38, .010), Roughness=.08, Coat_Weight=1.0, Subsurface_Weight=.35, Subsurface_Scale=.12).m
def m_butter(): return M("butter", Base_Color=(.93, .70, .22), Roughness=.32, Subsurface_Weight=.4, Subsurface_Scale=.10, Coat_Weight=.3).m


def m_dusting(r):
    """板にうすく広がった粉。ふちが消えていく"""
    k = M("dst", Base_Color=(.90, .87, .80), Roughness=.95); q = k.n("ShaderNodeSeparateXYZ"); k.put(q, 0, k.co); d = k.math("SQRT", k.math("ADD", k.math("MULTIPLY", q.outputs[0], q.outputs[0]), k.math("MULTIPLY", k.math("MULTIPLY", q.outputs[1], q.outputs[1]), 2.4))); k.set("Alpha", k.ramp(k.math("ADD", k.math("DIVIDE", d, r), k.math("MULTIPLY", k.math("SUBTRACT", k.noise(9, 8, .8), .5), 1.6)), [(.35, .85), (.75, 0.0)])); return k.m


def dusting(r=2.2): o = mesh("dst", [(-2.45, -1.48, 0), (2.45, -1.48, 0), (2.45, 1.48, 0), (-2.45, 1.48, 0)], [(0, 1, 2, 3)], m_dusting(r)); o.location = (0, 1.9, B + .006); return o


def m_flour(): k = M("flour", Base_Color=(.88, .83, .73), Roughness=.95); k.bump(k.noise(7, 8, .8), .9, .07); return k.m


def bag(loc, s=1.0, opened=False):
    """小麦粉の紙袋。小麦の穂の印つき"""
    e = empty("bag", None, loc); k = M("kraft", Roughness=.85); k.set("Base Color", k.mix(k.noise(20, 5, .7), (.50, .32, .17), (.62, .43, .25))); k.bump(k.noise(5, 6, .7), .5, .05); box("bg", (1.0, .62, 1.35), (0, 0, .675), k.m, .07, e, 4); lb = plain("lb", (.88, .84, .74), .7); box("lbl", (.74, .02, .80), (0, -.315, .68), lb, .02, e); wh = plain("wh", (.72, .42, .08), .6); tube([(0, -.34, .36), (.01, -.34, .70), (0, -.34, .98)], .014, wh, e)
    for i in range(5):
        for q in (-1, 1): ball((q * .075, -.335, .62 + i * .075), (.036, .018, .066), wh, e, rot=(0, q * .55, 0), seg=12)
    ball((0, -.335, 1.02), (.034, .018, .066), wh, e, seg=12)
    if opened: lathe([(.001, .02), (.40, .0), (.44, .03), (.40, .10)], m_flour(), (0, 0, 1.32), e).scale = (1, .6, 1)
    else: box("fold", (1.0, .14, .22), (0, 0, 1.42), k.m, .04, e); box("clip", (.30, .20, .10), (0, 0, 1.44), plain("clip", (.70, .08, .04), .4), .03, e)
    e.scale = (s,) * 3; return e


def milk(loc, s=1.0): e = empty("milk", None, loc); lathe([(.001, 0), (.33, 0), (.36, .05), (.36, .95), (.30, 1.2), (.17, 1.42), (.16, 1.62), (.19, 1.64), (.19, 1.70), (.001, 1.70)], M("mk", Base_Color=(.93, .92, .88), Roughness=.08, Coat_Weight=1.0, Subsurface_Weight=.2, Subsurface_Scale=.05).m, parent=e); lathe([(.20, 1.60), (.20, 1.74), (.001, 1.76)], plain("cap", (.08, .22, .45), .3, Coat_Weight=.5), parent=e); e.scale = (s,) * 3; return e


def sulguni(loc, s=1.0):
    """白くて平たい丸いチーズ"""
    e = empty("sul", None, loc); k = M("sg", Base_Color=(.97, .78, .54), Roughness=.30, Coat_Weight=.5, Subsurface_Weight=.4, Subsurface_Scale=.12); sp = k.n("ShaderNodeSeparateXYZ"); k.put(sp, 0, k.co); k.bump(k.math("ADD", k.noise(3, 5), k.math("MULTIPLY", k.math("MULTIPLY", k.math("SINE", k.math("MULTIPLY", sp.outputs[0], 38.0)), k.math("SINE", k.math("MULTIPLY", sp.outputs[1], 38.0))), .35)), .55, .035); lathe([(.001, .0), (.80, .0), (.96, .06), (1.02, .22), (.98, .40), (.86, .49), (.5, .505), (.001, .50)], k.m, parent=e, wob=lambda a, r, z: (r * (1 + .02 * math.sin(3 * a) + .012 * math.sin(7 * a)), z + .015 * math.sin(2 * a + 1) * (z > .1))); e.scale = (s,) * 3; return e


def egg(loc, r=.24, rot=(0, 0, 0), parent=None): k = M("shell", Base_Color=(.80, .56, .38), Roughness=.45, Subsurface_Weight=.15, Subsurface_Scale=.05); k.bump(k.noise(40, 3), .06, .004); return lathe([(max(.001, math.sin(a) * (1 - .10 * math.cos(a))) * r, -math.cos(a) * r * 1.30) for a in np.linspace(0, math.pi, 24)], k.m, loc, parent, 40)


def eggs(loc):
    e = empty("eggs", None, loc); lathe([(.001, 0), (.26, 0), (.44, .16), (.50, .30), (.47, .30), (.38, .14), (.001, .05)], plain("eb", (.10, .28, .30), .2, Coat_Weight=.7), parent=e)
    e.scale = (.78,) * 3
    for i, (x, y, z) in enumerate(((-.17, -.10, .30), (.17, -.08, .31), (0, .16, .32), (.01, -.02, .60))): o = egg((x, y, z), .185, parent=e); o.rotation_euler = (1.2, .3 * i, i * 1.9)
    return e


def butterdish(loc): e = empty("bd", None, loc); box("bdp", (1.1, .66, .06), (0, 0, .03), plain("bdp", (.85, .85, .82), .12, Coat_Weight=.8), .03, e); box("bb", (.82, .42, .32), (0, 0, .22), m_butter(), .05, e, 4); e.scale = (.72,) * 3; return e


# ---------- 冷蔵庫 ----------
S2.ORDER[:] = ["flour", "milk", "cheese", "egg", "butter"]; S2.OFF.update(flour=1.20, milk=1.25, cheese=.42, egg=.70, butter=.45); S2.SIDE = "butter"
_inside, _hide = S2.inside, S2.hide


def inside(dark=False):
    I0 = _inside(dark)
    for L in I0.values():
        for o in L:
            for c in [o] + list(o.children_recursive): c.hide_render = True
    z = FLOOR + 11.46; return dict(flour=[bag((FX - .80, FY - 1.95, z), .72)], milk=[milk((FX + .80, FY - 1.95, z), .66)], cheese=[sulguni((FX + .02, FY - 1.05, z), .43)], egg=[eggs((FX - .70, FY - .92, z))], butter=[butterdish((FX + .68, FY - .85, z))])


S2.inside = inside


# ---------- ふだんの場面 ----------
def heap(loc, r=1.3, h=.75, well=0.0):
    """粉の山"""
    o = grid(lambda u, v: (0, 0, 0), 26, 64, m_flour(), "heap"); o.location = loc
    def st(t, well=well):
        V = []
        for i in range(27):
            for j in range(65):
                u = i / 26; a = 6.2832 * j / 64; R = r * (.35 + .65 * t ** .5) * (1 + .06 * math.sin(3 * a) + .04 * math.sin(7 * a + 1)); z = h * t * (.5 + .5 * math.cos(math.pi * min(1, u))) + .025 * math.sin(u * 14 + 3 * a) * math.sin(5 * a) * u * (1 - u) * 4 * t * (1 - well)
                if well: z += h * well * .62 * math.exp(-((u - .56) / .20) ** 2) * (1 + .10 * math.sin(5 * a) + .06 * math.sin(11 * a + 2)) * min(1, (1 - u) * 8) + .10 * h * (1 - u)
                R *= 1 + (.014 * math.sin(13 * a) + .010 * math.sin(23 * a + u * 4)) * u; V.append((u * R * math.cos(a), u * R * math.sin(a), max(.004, z)))
        o.data.vertices.foreach_set("co", np.array(V).reshape(-1)); o.data.update()
    st(1); return o, st


def dust(n, loc, sx, seed=2):
    """舞う粉。up(k): k コマたったときの位置"""
    rng = random.Random(seed); m = plain("fd", (.95, .93, .88), .9); D = []
    for _ in range(n): r = rng.uniform(.008, .030); a = rng.uniform(0, 6.283); D.append((ball((0, 0, -9), r, m, seg=6), a, rng.uniform(.03, .15) * sx, rng.uniform(.06, .30), rng.uniform(.55, 1)))
    def up(k):
        for o, a, v, w, c in D: q = (1 - math.exp(-max(0, k) / 9)) * 9; z = w * q - .0035 * max(0, k) ** 1.7; o.location = (loc[0] + v * math.cos(a) * q, loc[1] + v * math.sin(a) * q, loc[2] + z) if k > 0 and z > -.05 else (0, 0, -9)
    return up


def s_flour():
    S1.day(); R = Robot(); S1.cam(*S1.CM); J = bag((0, 0, 0), 1.25, True); hp, st = heap((0, 1.9, B), 1.25, 1.05); dst = dusting(1.7); rng = random.Random(3); m = M("fst", Base_Color=(.93, .89, .81), Roughness=.9, Emission_Color=(1, .95, .86), Emission_Strength=.28).m; D = [(ball((0, 0, -9), (r := rng.uniform(.018, .055), r, r * 2.6), m, seg=8), rng.random(), rng.gauss(0, .085), rng.gauss(0, .07)) for _ in range(240)]; pf = dust(130, (0, 1.9, B + .3), .9)
    def up(f):
        t = sm(lin(f, 12, 54)); st(max(.02, t)); q = sm(lin(f, 2, 12)) * (1 - sm(lin(f, 54, 62))); top = 3.45; J.location = (1.62, 2.5, 3.0 + .2 * q); J.rotation_euler = (0, -1.85 * q - .1, 0)
        for o, p, x, y in D: k = (f * .055 + p) % 1; z = top - 3.0 * k * k - .1; o.location = (.12 + x * (1 + k), 2.1 + y * (1 + k), z) if 10 < f < 58 and z > B + .75 * t else (0, 0, -9)
        pf(f - 16); R.pose(eyes="happy" if f > 40 else "open", mouth="smile", z=bob(f), nod=.08, look=(.03, -.04), roll=.08 * math.sin(f * .16), lid=.1 * abs(math.sin(f * .3)), R=((2.0, 3.15, 3.75), (-.35, -.9, 0)), L=((-1.7, 4.6, .9), (0, -.7, -.3)))
    return up


def s_milk():
    S1.day(); R = Robot(); S1.cam((.1, -5.0, 5.0), (0, 2.6, 1.45), 40, 4.0, (0, 1.6, .8)); hp, st = heap((0, 1.8, B), 1.45, .85); dst = dusting(2.2); st(1, .9); mk = M("mlk", Base_Color=(.94, .93, .89), Roughness=.08, Coat_Weight=.8, Subsurface_Weight=.2, Subsurface_Scale=.05).m; sm_ = stream(mk); lq = lathe([(.001, 0), (.52, 0)], mk, (0, 1.8, B + .1)); b = milk((0, 0, 0), 1.35); ys = plain("yeast", (.55, .38, .20), .8); rng = random.Random(5); Y = [(ball((0, 0, -9), (.030, .022, .022), ys, seg=6), rng.gauss(0, .22), rng.gauss(0, .16), rng.uniform(0, 14)) for _ in range(70)]
    def up(f):
        t = lin(f, 0, 28); lq.location.z = B + .16 + .30 * t; r = .5 + .55 * t; lq.scale = (r, r, 1); tip = (.10, 1.85, 3.0); b.location = (tip[0] + 2.1, tip[1] + .3, tip[2] + .95); b.rotation_euler = (0, math.radians(-114), .12); sm_(tip, lq.location.z, .085)
        for o, x, y, t0 in Y: k = f - t0; z = 3.4 - .03 * k - .014 * k * k; g = lq.location.z + .02; o.location = (-.30 + x, 1.75 + y, max(z, g) if k > 0 else -9)
        R.pose(eyes="open", nod=.2, z=bob(f), look=(0, -.05), R=((2.0, 2.75, 3.75), (-.3, -1, 0)), L=((-1.6, 2.9, B + .9), (.7, -.7, -.1)))
    return up


def lump(loc, s=1.0):
    """丸めた生地。物のスケールで形を変える"""
    m, bk = m_dough(); o = lathe([(.001, 0), (.7, 0), (.95, .10), (1.05, .36), (.98, .66), (.75, .90), (.40, 1.02), (.001, 1.05)], m, loc, wob=lambda a, r, z: (r * (1 + .025 * math.sin(3 * a + z * 2) + .012 * math.sin(7 * a)), z)); o.scale = (s,) * 3; q = o.modifiers.new("s", "SUBSURF"); q.levels = q.render_levels = 1; return o


def s_knead():
    S1.day(); R = Robot(); S1.cam(*S1.CM); D = lump((0, 1.9, B), 1.25); dst = dusting(); pf = dust(80, (0, 1.9, B + .3), 1.1, 6)
    def up(f):
        s = math.sin(f * .5); c = abs(s); D.scale = (1.25 * (1 + .22 * c), 1.25 * (1 + .10 * c), 1.25 * (1 - .34 * c)); D.rotation_euler.z = f * .06; D.location.x = .18 * s; hz = B + 1.55 - .45 * c; pf(f % 26 + 1); R.pose(eyes="happy", z=bob(f) - .12 * c, x=.18 * s, roll=.12 * s, nod=.16, lid=.14 * c, L=((-.72 + .3 * s, 2.75, hz), (.35, -.8, -.5)), R=((.72 + .3 * s, 2.75, hz), (-.35, -.8, -.5)))
    return up


def s_cheese():
    S1.day(); R = Robot(); S1.cam(*S1.CM); P = sulguni((0, 1.9, B), 1.35)
    def up(f): P.location.z = S1.fall(f, 8, B, 7, 8, .5); k = f - 8; j = math.exp(-max(0, k) / 7) * (k >= 0); P.rotation_euler = (.3 * max(0, -k) / 8, 0, 0); P.scale = (1.35 * (1 + .06 * j), 1.35 * (1 + .06 * j), 1.35 * (1 - .10 * j)); R.pose(eyes="wide" if f < 20 else "happy", mouth="o" if f < 20 else "smile", z=.24 * j * abs(math.sin(k * .5)) + bob(f), lid=1.0 * j * abs(math.sin(k * .35 + .3)), nod=.12, look=(0, -.06), L=((-1.9, 4.8, .8 + .9 * j), (0, -.7, -.3)), R=((1.9, 4.8, .8 + .9 * j), (0, -.7, -.3)))
    return up


def s_brine():  # 塩水につける
    kitchen(); R = Robot(); S1.cam((.2, -5.2, 5.2), (0, 2.5, 1.15), 41, 4.0, (0, 1.5, .9)); lathe([(.001, .0), (.9, .0), (1.0, .10), (1.55, .60), (1.82, 1.28), (1.86, 1.34), (1.80, 1.34), (1.48, .66), (.90, .16), (.001, .12)], plain("bbl", (.07, .22, .28), .15, Coat_Weight=.8), (0, 1.8, 0)); w = M("brine", Base_Color=(.86, .93, .95), Roughness=.02, Alpha=.30, Coat_Weight=1.0); w.bump(w.noise(3, 4), .3, .04); lq = lathe([(1.72, 1.10), (.001, 1.10)], w.m, (0, 1.8, 0)); C2 = [sulguni((0, 1.8, 3), .80), sulguni((0, 1.8, 3), .72)]; st = plain("salt", (.95, .95, .95), .3); rng = random.Random(3); D = [(box("s", (.05,) * 3, (0, 0, -9), st), rng.gauss(0, .35), rng.gauss(0, .30), rng.uniform(0, 40)) for _ in range(150)]; dr = M("drp", Base_Color=(.86, .93, .95), Roughness=.02, Transmission_Weight=.9, IOR=1.2).m; Z = [(ball((0, 0, -9), rng.uniform(.03, .07), dr, seg=10), rng.uniform(0, 6.28), rng.uniform(.03, .09), rng.uniform(.10, .20)) for _ in range(34)]
    def up(f):
        for i, (o, t0, x) in enumerate(zip(C2, (22, 40), (-.28, .30))): k = f - t0; u = lin(f, t0 - 12, t0); fl = .60 + .24 * i; z = 4.2 - (4.2 - 1.15) * u * u if k < 0 else fl + (1.15 - fl) * math.exp(-k / 7) - .22 * math.exp(-k / 9) * math.sin(k * .35); o.location = (x, 1.8, z if u > 0 else 9); o.rotation_euler = (.12 * math.sin(f * .08 + i), .16 * (1 if i else -1) + .06 * math.sin(f * .10), .4 * i)
        for o, x, y, t0 in D: k = f - t0 * .7; z = 4.4 - .05 * k - .012 * k * k; o.location = (x, 1.8 + y, z if 0 < k and z > 1.1 else -9)
        for i, (o, a, v, w_) in enumerate(Z): k = f - (22 if i % 2 else 40); z = 1.15 + w_ * k - .012 * k * k; o.location = (.6 * math.cos(a) + v * k * math.cos(a), 1.8 + .6 * math.sin(a) + v * k * math.sin(a), z) if k > 0 and z > 1.0 else (0, 0, -9)
        R.pose(eyes="happy" if f > 42 else "open", z=bob(f), nod=.14, look=(0, -.05), roll=.10 * math.sin(f * .09), lid=.08 * abs(math.sin(f * .2)), blink=blink(f, 32), R=((1.5, 3.9, 3.0 - .5 * sm(lin(f, 40, 52))), (-.5, -.7, -.5)), L=((-1.95, 3.2, 1.0), (.6, -.7, -.1)))
    return up


def s_proof():  # 生地がふくらむ。胸のタイマーがぐるぐる回る
    kitchen(); R = Robot(); S1.cam((0, -7.6, 4.3), (0, 4.6, 2.05), 42, 4.0, (0, 1.9, 1.0)); glassbowl((0, 1.8, 0), 1.75); D = lump((0, 1.8, .10), 1.0)
    def up(f):
        t = sm(lin(f, 14, 104)); s = 1.0 + .34 * t; D.scale = (s * 1.02, s * 1.02, s * (1.0 + .12 * t) + .015 * math.sin(f * .5)); a = sm(lin(f, 60, 74)); sl = f < 60 and f > 22
        R.pose(eyes="sleep" if sl else ("wide" if f >= 60 else "open"), mouth="off" if sl else ("o" if 60 <= f < 84 else "smile"), dial=130 - 20 * max(0, f - 14) if f < 104 else 130, nod=.24 if sl else .12, roll=(.14 + .03 * math.sin(f * .2)) if sl else 0, z=bob(f) + .2 * abs(math.sin(math.pi * lin(f, 60, 70))), lid=.12 * max(0, math.sin(f * .2)) if sl else .5 * math.exp(-max(0, f - 60) / 6) * (f >= 60), look=(0, -.05), L=((-1.95, 3.6, .9 + .9 * a), (.5, -.7, .1)), R=((1.95, 3.6, .9 + .9 * a), (-.5, -.7, .1)))
    return up


def s_pizza():  # ピザ？ いいえ。
    S1.day(); R = Robot(); S1.cam((0, -7.4, 4.4), (0, 6, 2.55), 41, 3.5, (0, 5, 3.2)); b = Boat((0, 1.9, B)); dst = dusting()
    def up(f): sh = .42 * math.sin((f - 33) * .62) * lin(f, 32, 35) * (1 - lin(f, 54, 58)); R.pose(eyes="wide" if f < 30 else ("open" if f < 58 else "sleep"), mouth="o" if f < 30 else "smile", roll=.24 * sm(lin(f, 2, 10)) * (1 - sm(lin(f, 26, 32))), yaw=sh, z=bob(f), look=(.05, .08) if f < 30 else (0, 0), nod=.16 * lin(f, 56, 62), R=((1.55, 4.7, 1.9 if f < 30 else 1.0), (-.5, -.4, .7)), L=((-1.75, 4.8, .85), (0, -.8, -.5)))
    return up


# ---------- 本気モード ----------
def warm(p=420): return area((-3, -.5, 6), (0, 1.8, .6), 1.6, p, (1, .88, .74))
H8 = lambda R, f, L, r, nod=.2, **k: R.pose(eyes="serious", mouth="flat", serious=True, steam=False, nod=nod, L=L, R=r, **k)


def k_toss():  # 回りながら落ちてきた生地が、粉をまき上げる
    S1.day(mood="serious"); R = Robot(); b = Boat((0, 1.9, B)); dst = dusting(); pf = dust(420, (0, 1.9, B + .15), 1.9, 8); C = Cam(38, 2.8); warm(); area((4, 6, 5), (0, 2, 1), 1.5, 380, (1, .55, .25)); sk = smoke((0, 2.0, B), 2.2, 1.6, seed=5, power=.55, col=(1, .95, .88), alpha=.34)
    def up(f):
        u = lin(f, 0, 15); k = f - 15; z = B + 4.6 * (1 - u ** 1.7) if k < 0 else B; b.e.location = (0, 1.9 + .8 * (1 - u), z); b.e.rotation_euler = (.35 * (1 - u) * math.sin(f), .25 * (1 - u), f * .42 if k < 0 else 6.3 + .15 * (1 - math.exp(-k / 5))); q = math.exp(-max(0, k) / 5) * (k >= 0); b.e.scale = (1 + .10 * q, 1 + .10 * q, 1 - .3 * q); pf(k); sk.scale = (.3 + .7 * lin(k, 0, 10), 1, .2 + .9 * lin(k, 0, 14)) if k > 0 else (.001,) * 3
        h = 3.6 * (1 - u) + .9; H8(R, f, ((-1.9, 3.6, B + h), (.4, -.8, .2)), ((1.9, 3.6, B + h), (-.4, -.8, .2)), nod=-.10 + .32 * u, z=-.12 * q); v = f / 45; d = hh(f, 1.1 + 2 * q, 2); C.set(Vector((-1.7 + .8 * v, -5.0, 2.2)) + d, Vector((0, 2.6, 1.8 - .5 * u)) + d * .5, Vector((0, 1.6, .8)), -.05)
    return up


def k_shape():  # 縁を立て、両はしをつまんで舟の形に
    S1.day(mood="serious"); R = Robot(); b = Boat((0, 1.9, B)); dst = dusting(); warm(); C = Cam(31, 3.2)
    def up(f):
        t = sm(lin(f, 14, 66)); b.set(t); tw = sm(lin(f, 60, 74)); s = math.sin(f * .55) * (1 - tw) * .10; x = 1.25 + .75 * t; pz = B + .75 + .35 * abs(math.sin(f * .3)) * (1 - tw); H8(R, f, ((-x - .28, 2.55, pz + s), (.45, -.75, -.5)), ((x + .28, 2.55, pz - s), (-.45, -.75, -.5)), nod=.26, z=.02 * math.sin(f * .5))
        v = f / 90; d = hh(f, .9, 4); C.set(Vector((1.7 - 2.2 * v, -4.3 + .3 * v, 4.2 - .6 * v)) + d, Vector((0, 2.05, .75)) + d * .5, Vector((0, 1.6, .7)), .05 - .08 * v)
    return up


def rain(n, seed=9):
    """降ってくる細切りチーズ"""
    rng = random.Random(seed); m = m_curd(); S = []
    for i in range(n): L = rng.uniform(.18, .42); o = tube([(-L, 0, 0), (0, rng.uniform(-.06, .06), rng.uniform(-.05, .05)), (L, 0, 0)], rng.uniform(.018, .032), m); S.append((o, rng.gauss(0, .55), rng.gauss(0, .26), rng.uniform(-22, 60), rng.uniform(0, 6)))
    def up(f, top=5.5, h=.8):
        for o, x, y, t0, r in S: k = f - t0; z = top - .05 * k - .006 * k * k; g = B + .3 + h; o.location = (x, 1.9 + y, z) if k > 0 and z > g else (0, 0, -9); o.rotation_euler = (r + k * .14, k * .10 + r, r * 2)
    return up


def k_fall():
    S1.day(mood="serious"); R = Robot(); b = Boat((0, 1.9, B)); b.set(1); p = b.pile(); rn = rain(150); warm(520); area((3, 5, 2.5), (0, 1.8, .8), 1.0, 200, (1, .55, .25)); C = Cam(52, 2.2)
    def up(f): t = .25 + .55 * f / 45; p.scale = (1.36 * (.7 + .3 * t), .70 * (.7 + .3 * t), t); rn(f, 5.5, .6 * t); H8(R, f, ((-1.0, 3.2, 3.6), (.5, -.7, -.5)), ((1.0, 3.2, 3.6), (-.5, -.7, -.5)), nod=.14); v = f / 45; d = hh(f, .9, 1); C.set(Vector((-2.0 + .9 * v, -4.0, 3.5)) + d, Vector((0, 2.2, 1.45)) + d * .5, Vector((0, 1.4, .9)), .05)
    return up


def k_pile():
    S1.day(mood="serious"); R = Robot(); b = Boat((0, 1.9, B)); b.set(1); p = b.pile(n=1300); rn = rain(110, 4); warm(560); C = Cam(48, 2.6)
    def up(f): t = .70 + .55 * f / 45; p.scale = (1.36, .70, t); rn(f + 10, 4.6, .6 * t); H8(R, f, ((-1.5, 3.1, 2.6), (.5, -.7, -.5)), ((1.5, 3.1, 2.6), (-.5, -.7, -.5)), nod=.24); v = f / 45; d = hh(f, .9, 6); C.set(Vector((1.6 - .8 * v, -2.9, 4.3 - .5 * v)) + d, Vector((0, 1.85, .7)) + d * .5, Vector((0, 1.6, .9)), -.07)
    return up


def m_brick(sc=1.0, d=1.0):
    k = M("brick", Roughness=.9); x = k.n("ShaderNodeTexBrick"); q = k.n("ShaderNodeSeparateXYZ"); k.put(q, 0, k.co); k.put(x, "Vector", vec3(k, k.math("MULTIPLY", k.math("ADD", q.outputs[0], q.outputs[1]), sc), k.math("MULTIPLY", q.outputs[2], sc), 0.0)); x.inputs["Color1"].default_value = (.42 * d, .16 * d, .075 * d, 1); x.inputs["Color2"].default_value = (.30 * d, .11 * d, .055 * d, 1); x.inputs["Mortar"].default_value = (.36 * d, .30 * d, .24 * d, 1); x.inputs["Scale"].default_value = 1.0; x.inputs["Mortar Size"].default_value = .025; x.inputs["Brick Width"].default_value = .9; x.inputs["Row Height"].default_value = .36; k.set("Base Color", k.mix(k.math("MULTIPLY", k.noise(3, 6), .5), x.outputs[0], (.10, .05, .03))); k.bump(k.noise(8, 6, .7), .5, .05); return k.m


def peel(e=None):
    """窯に入れる木のへら。先が (0,0,0)、柄は +Y へ"""
    e = empty("peel", e); box("pl", (4.3, 2.6, .10), (0, 0, -.05), m_oak(1.05), .05, e); tube([(0, 1.2, -.05), (0, 3.2, 0), (0, 6.5, .1)], .10, m_oak(.9), e); return e


def oven(loc):
    """庭の石窯"""
    e = empty("oven", None, loc); br = m_brick(); st = M("ost", Roughness=.9); st.set("Base Color", st.ramp(st.noise(2.5, 7, .65), [(.35, (.30, .25, .20)), (.7, (.52, .45, .37))])); st.bump(st.voro(3.2), .8, .10); box("ob", (4.8, 4.2, 2.6), (0, 0, 1.3), st.m, .10, e); box("ot", (5.2, 4.6, .24), (0, -.05, 2.70), plain("otp", (.46, .40, .34), .7), .06, e)
    cl = M("clay", Roughness=.9); cl.set("Base Color", cl.mix(cl.noise(1.6, 7, .65), (.50, .33, .21), (.68, .50, .35))); cl.bump(cl.noise(3, 7, .7), .6, .10); lathe([(2.25, 2.8), (2.30, 3.2), (2.15, 3.9), (1.7, 4.55), (1.0, 4.95), (.001, 5.08)], cl.m, parent=e); lathe([(.34, 4.7), (.34, 6.2), (.46, 6.25), (.46, 6.45), (.30, 6.45)], br, (0, .5, 0), e)
    for i in range(11): a = math.pi * i / 10; b = box("ab", (.36, .75, .34), (1.18 * math.cos(a), -2.12, 2.92 + 1.12 * math.sin(a)), br, .05, e); b.rotation_euler.y = -a + math.pi / 2
    n = 24; mesh("mouth", [(0, -1.98, 2.86)] + [(1.05 * math.cos(math.pi * i / n), -1.98, 2.86 + 1.0 * math.sin(math.pi * i / n)) for i in range(n + 1)], [(0, i + 1, i + 2) for i in range(n)], M("mo", Base_Color=(.05, .02, .01), Emission_Color=(1, .22, .03), Emission_Strength=1.6).m, parent=e); fr = fire((loc[0], loc[1] - 2.15, loc[2] + 2.86), .55, 1.15, 6, 5, 3.0); l = bpy.data.lights.new("ov", "POINT"); l.energy = 480; l.color = (1, .42, .12); l.shadow_soft_size = .5; q = link(bpy.data.objects.new("ov", l), e); q.location = (-.2, -3.4, 3.4); return e, l, fr


def k_garden():  # 夜の庭。石窯へ運ぶ
    G = LK.garden(True, True); G["parcel"].location.z = -9; G["ember"].data.energy = 0
    for o in list(bpy.data.objects):
        n = o.data.materials[0].name if o.name.startswith("ball") and o.data and o.data.materials else ""
        if n.startswith(("hot", "spark")) or o.name.startswith("bleaf"): o.hide_render = True
    pv = M("pave", Roughness=.8); pv.set("Base Color", pv.mix(pv.ramp(pv.voro(.9, out="Distance", feature="DISTANCE_TO_EDGE"), [(.02, 0.0), (.05, 1.0)]), (.07, .06, .05), (.34, .30, .26))); pv.bump(pv.noise(5, 6), .4, .05); box("pave", (10.5, 8.2, .5), (0, 2.6, .20), pv.m, .06)
    ov, l, fr = oven((2.05, 6.2, .4)); R = Robot((-1.75, 5.2, .95)); P = peel(); b = Boat(s=.86); b.set(1); q = b.pile(); q.scale = (1.36, .70, 1.0); C = Cam(31, 4.0); area((-5, -6, 8), (-1, 4, 2), 3, 560, (.55, .68, 1)); e0 = l.energy
    def up(f):
        u = sm(f / 60); l.energy = e0 * (1 + .2 * math.sin(f * .9) + .12 * math.sin(f * 2.3)); fr.scale = (1 + .06 * math.sin(f * 1.3), 1, 1 + .18 * math.sin(f * .9)); x = -1.9 + 1.3 * u; P.location = (x + .2, 2.3 + .5 * u, 2.35); P.rotation_euler = (0, 0, -.30 * u); b.e.location = P.location; b.e.rotation_euler.z = -.30 * u
        R.pose(eyes="serious", mouth="flat", serious=True, steam=False, x=.9 * u, nod=.05, yaw=.22 * u, L=((x - .15, 4.1, 2.45), (.2, -.9, -.2)), R=((x + .55, 4.9, 2.55), (-.2, -.9, -.2))); d = hh(f, .8, 6); C.set(Vector((-2.6 + 1.5 * u, -8.6 + 1.3 * u, 4.4 - .4 * u)) + d, Vector((.35, 5.0, 3.1)) + d * .4, Vector((-.4, 3.4, 3.0)), .03)
    return up


def inoven():
    """窯の中から外を見る舞台"""
    br = m_brick(1.0, .22); k = M("ofl", Roughness=.8); k.set("Base Color", k.mix(k.ramp(k.voro(1.0, out="Distance", feature="DISTANCE_TO_EDGE"), [(.01, 0.0), (.03, 1.0)]), (.015, .008, .005), (.13, .075, .045))); k.bump(k.noise(6, 6), .4, .04); box("of", (14, 14, .2), (0, 2, -.1), k.m); n = 40; A = [math.pi * i / n for i in range(n + 1)]
    mesh("wall", [(2.35 * math.cos(a), 4.6, 2.25 * math.sin(a)) for a in A] + [(9 * math.cos(a), 4.6, 8 * math.sin(a)) for a in A], [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], br); mesh("tun", [(2.35 * math.cos(a), y, 2.25 * math.sin(a)) for y in (4.6, 5.5) for a in A], [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], br, True); mesh("dome", [(5.2 * math.cos(a), y, 4.6 * math.sin(a)) for y in (-6, 4.6) for a in A], [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], br, True)
    mesh("nsky", [(-30, 24, -20), (30, 24, -20), (30, 24, 30), (-30, 24, 30)], [(0, 1, 2, 3)], M("nsky", Base_Color=(0, 0, 0), Emission_Color=(.022, .045, .13), Emission_Strength=1.0).m); world((.10, .16, .36), .10)
    F = [fire((s * 2.05, 3.9 - .3 * (s > 0), 0), .55, 2.3, 8, 3 + s, 3.6) for s in (-1, 1)]; L = [area((-2.6, -1.5, 3.2), (0, 1.8, .3), 1.4, 95, (1, .62, .34)), area((2.8, .5, 2.6), (0, 1.8, .4), 1.2, 75, (1, .52, .24)), area((0, 1.0, 4.0), (0, 7.5, 1.0), 1.5, 45, (1, .60, .36))]
    for l in L: l.visible_camera = l.visible_glossy = False
    E = [l.data.energy for l in L]
    def up(f):
        g = 1 + .14 * math.sin(f * .9) + .10 * math.sin(f * 2.3 + 1)
        for l, e in zip(L, E): l.data.energy = e * g
        for i, q in enumerate(F): q.scale = (1 + .06 * math.sin(f * 1.3 + i), 1, 1 + .16 * math.sin(f * .9 + 2 * i))
    return up


def k_in():  # へらで窯の中へ
    fl = inoven(); R = Robot((0, 8.2, -2.35)); P = peel(); b = Boat(s=1.0); b.set(1); q = b.pile(); C = Cam(33, 2.8)
    def up(f):
        fl(f); u = 1 - (1 - lin(f, 0, 26)) ** 2.4; bk = sm(lin(f, 30, 42)); y = 6.6 - 4.8 * u; P.location = (0, y + 4.5 * bk, .14); b.e.location = (0, y, .16 - .14 * bk); H8(R, f, ((-.35, 7.0, .25), (.1, -1, -.1)), ((.45, 6.6, .30), (-.1, -1, -.1)), nod=.02); v = f / 45; d = hh(f, .9, 3); C.set(Vector((-.9 + .5 * v, -4.6 + .3 * v, 1.55)) + d, Vector((0, 3.2, 1.0)) + d * .5, Vector((0, 6.5, .8)).lerp(Vector((0, 1.4, .5)), u), -.03)
    return up


def k_bake():  # 焼き色がついて、チーズがとける
    fl = inoven(); R = Robot((0, 8.2, -2.35)); b = Boat((0, 1.7, .02)); b.set(1); q = b.pile(); q.scale = (1.36, .70, 1); b.melt(.40, 0); C = Cam(46, 2.4); rng = random.Random(4); Z = [(ball((0, 0, 0), 1, b.cm, b.e, seg=16), .9 * rng.uniform(-1, 1), .42 * rng.uniform(-1, 1), rng.uniform(0, 30), rng.uniform(.05, .12)) for _ in range(16)]
    def up(f):
        fl(f); t = lin(f, 4, 66); b.bake.default_value = 1.05 * sm(t); m = sm(lin(f, 2, 34)); q.scale = (1.36, .70, max(.02, 1.0 * (1 - m))); q.location.z = .18 - .10 * m; b.ch.location.z = -.22 * (1 - m); b.cb.default_value = sm(lin(f, 26, 70)); s = 1 + .07 * sm(t); b.e.scale = (s, s, 1 + .16 * sm(t))
        for o, x, y, t0, r in Z: k = (f + t0) % 30 / 30; g = r * math.sin(math.pi * k) * (m > .8) + .001; o.location = (x, y, .45 + .01 * k); o.scale = (g, g, g * .28)
        R.pose(eyes="serious", mouth="flat", serious=True, steam=False, nod=.02, lid=.05 * abs(math.sin(f * .7))); v = f / 75; d = hh(f, .8, 5); C.set(Vector((1.5 - 1.5 * v, -3.0 + .5 * v, 2.35 - .25 * v)) + d, Vector((0, 2.2, .72)) + d * .5, Vector((0, 1.4, .5)), .04)
    return up


def shellhalf(top, k=None):
    """割れた殻の半分"""
    k = plain("shl", (.80, .56, .38), .45); A = np.linspace(0, math.pi * .5, 14); o = lathe([(max(.001, math.sin(a)) * .40, -math.cos(a) * .52 * (1 if not top else 1)) for a in A], k, wob=lambda a, r, z: (r, z + (.05 * math.sin(9 * a) + .03 * math.sin(17 * a) if z > -.02 else 0))); o.modifiers.new("s", "SOLIDIFY").thickness = .025; return o


def served(z=0.0, egg_=True, butter_=True, cut=False, rot=-.30, s=1.0):
    plate((0, 1.7, z), 1.06); b = Boat((0, 1.7, z + .12), rot, .90 * s, cut); b.set(1); b.bake.default_value = 1.0; b.melt(.42, 1.0)
    if egg_: b.egg(-.12, .02, .52)
    if butter_: b.butter(.42, -.16, .60)
    return b


def k_crack():  # 片手で割る。黄身がゆっくり落ちる
    kitchen(mood="serious"); b = served(0, False, False); S1.spot(); smoke((0, 1.8, .7), 1.0, 2.6, seed=6, power=.7, col=(1, .95, .88), alpha=.20); R = Robot((0, 6.3, .35)); h = [shellhalf(False), shellhalf(True)]; y = ball((0, 0, 0), .27, M("yk2", Base_Color=(.96, .34, .008), Roughness=.12, Coat_Weight=.6, Emission_Color=(1, .32, .01), Emission_Strength=.18).m); w = M("wh2", Base_Color=(.98, .96, .88), Roughness=.03, Alpha=.07).m; al = ball((0, 0, 0), (.3, .3, .3), w); tl = tube([(0, 0, 0), (0, 0, 1)], [.10, .03], w); C = Cam(52, 2.0); area((-3, .5, 5), (0, 1.6, 2), 1.0, 300, (1, .86, .7))
    def up(f):
        o = sm(lin(f, 10, 20)); c = (0, 1.6, 2.85 - .10 * math.sin(math.pi * lin(f, 4, 10)))
        for q, s in zip(h, (-1, 1)): q.location = (c[0] + s * (.02 + .42 * o), c[1], c[2] + .14 * o); q.rotation_euler = (0, s * -math.pi / 2 + s * .75 * o, 0)
        k = max(0, f - 14); z = c[2] - .012 * k ** 1.75; y.location = (0, 1.6, z); s = min(1, .75 + .02 * k); y.scale = (.27 * (1.06 - .10 * s), .27 * (1.06 - .10 * s), .27 * (.85 + .22 * s)); al.location = (.02, 1.6, z - .02); al.scale = (.33, .33, .36 + .006 * k); tl.location = (0, 1.6, z + .2); tl.scale = (1, 1, max(.01, c[2] - z)); y.hide_render = al.hide_render = tl.hide_render = f < 12
        H8(R, f, ((-.80 - .42 * o, 2.35, 3.15), (.7, -.7, -.3)), ((.80 + .42 * o, 2.35, 3.15), (-.7, -.7, -.3)), nod=.18); v = f / 45; d = hh(f, .7, 2); C.set(Vector((-1.5 + .5 * v, -4.2, 2.75)) + d, Vector((0, 1.9, 2.25 - .55 * v)) + d * .5, Vector((0, 1.45, 2.4)), .04)
    return up


def k_yolk():  # チーズのまん中へ
    kitchen(mood="serious"); b = served(0, True, False); S1.spot(); smoke((0, 1.9, .8), 1.1, 2.6, seed=6, power=.7, col=(1, .95, .88), alpha=.18); R = Robot((0, 6.3, .35)); C = Cam(60, 2.2); y0 = Vector(b.y.location); area((-2, 0, 5), (0, 1.7, .5), .8, 260, (1, .92, .8))
    def up(f):
        k = f - 9; z = S1.fall(f, 9, 0, 2.6, 9, .10); j = math.exp(-max(0, k) / 8) * math.sin(k * .75) * (k >= 0); b.y.location = y0 + Vector((0, 0, z)); b.y.scale = (.30 * (1 + .13 * j), .30 * (1 + .13 * j), .20 * (1 - .20 * j) + (.08 if k < 0 else 0)); g = 1 - (1 - lin(f, 7, 17)) ** 2; b.w.scale = (max(.02, g * (1 + .04 * j)),) * 2 + (1,); b.w.hide_render = f < 7
        H8(R, f, ((-1.3, 4.1, 1.7), (.4, -.8, -.3)), ((1.3, 4.1, 1.7), (-.4, -.8, -.3)), nod=.28); v = f / 45; d = hh(f, .7, 7); C.set(Vector((1.2 - .6 * v, -2.4 + .4 * v, 3.5 - .3 * v)) + d, Vector((-.05, 1.72, .62)) + d * .5, Vector((-.05, 1.55, .72)), -.05)
    return up


def k_butter():  # バターがとけて広がる
    kitchen(mood="serious"); b = served(0, True, True); S1.spot(); smoke((0, 1.9, .8), 1.1, 2.6, seed=6, power=.7, col=(1, .95, .88), alpha=.18); R = Robot((0, 6.3, .35)); C = Cam(64, 2.0); p0 = Vector(b.b.location); pud = lathe([(.001, .02), (.30, .018), (.46, .0)], M("mb", Base_Color=(.95, .66, .10), Roughness=.03, Coat_Weight=1.0, Alpha=.75).m, (p0.x, p0.y, .545), b.e, wob=lambda a, r, z: (r * (1 + .16 * math.sin(3 * a) + .10 * math.sin(5 * a + 1)), z))
    def up(f):
        z = S1.fall(f, 10, 0, 2.4, 9, .06); t = sm(lin(f, 22, 88)); b.b.location = p0 + Vector((.05 * t, -.03 * t, z - .05 * t)); b.b.scale = (1 + .10 * t, 1 + .10 * t, 1 - .55 * t); b.b.rotation_euler = (.12 + .5 * min(1, z), -.10, .5 + .3 * t); g = .15 + .75 * t; pud.scale = (g, g, 1); pud.hide_render = f < 16
        H8(R, f, ((-1.4, 4.1, 1.5), (.4, -.8, -.3)), ((1.4, 4.1, 1.5), (-.4, -.8, -.3)), nod=.26); v = f / 90; d = hh(f, .6, 3); C.set(Vector((-1.5 + 1.1 * v, -2.7 + .4 * v, 2.45 - .3 * v)) + d, Vector((.12, 1.68, .60)) + d * .5, Vector((.25, 1.42, .68)), .05)
    return up


def k_fin():
    kitchen(mood="serious"); b = served(0, True, True); b.b.scale = (1.1, 1.1, .5); S1.spot(); smoke((0, 1.9, .8), 1.0, 2.8, seed=6, power=.7, col=(1, .95, .88), alpha=.16); R = Robot((0, 7.0, -.35)); C = Cam(43, 2.6); warm(200)
    def up(f): R.pose(eyes="serious", mouth="flat", serious=True, steam=True, nod=.12, L=((-2.5, 5.0, .75), (.3, -.8, -.4)), R=((2.5, 5.0, .75), (-.3, -.8, -.4))); u = sm(f / 60); d = hh(f, .5, 11); C.set(Vector((2.0 - 1.2 * u, -4.5 + .7 * u, 2.3 - .1 * u)) + d, Vector((0, 2.2, 1.0)) + d * .5, Vector((0, 1.35, .7)), .05 - .05 * u)
    return up


# ---------- 答え ----------
def s_quizk():
    kitchen(); served(); R = Robot(); S1.cam(*S1.CM); smoke((0, 1.8, .7), .8, 2.2, seed=6, power=.7, col=(1, 1, 1), alpha=.12)
    def up(f): r = math.sin(f * 2 * math.pi / 84); r = math.copysign(abs(r) ** .5, r) * lin(f, 0, 8); R.pose(eyes="open", mouth="smile", roll=.2 * r, z=bob(f), blink=blink(f, 10, 62, 110, 150), look=(.05 * r, .03), nod=.06, lid=.1 * abs(math.sin(f * .3)), L=((-1.9, 4.5, .8 + .6 * max(0, -r)), (.5, -.7, .3)), R=((1.9, 4.5, .8 + .6 * max(0, r)), (-.5, -.7, .3)))
    return up


def swap(fn):
    """共通のカットの料理だけを、ハチャプリに替える"""
    def g():
        o = S1.dish; S1.dish = lambda *a, **k: served() and []
        try: return fn()
        finally: S1.dish = o
    return g


def s_dip():  # ちぎって、のびるチーズをつける
    kitchen(); b = served(cut=True, rot=0.0); R = Robot(); S1.cam((.1, -6.8, 3.7), (.1, 3.6, 1.95), 41, 3.6, (.2, 2.0, 1.4)); m, bk = m_dough(); bk.default_value = 1.0; pc = blob([(0, 0, 0, .36, .30, .26), (.28, 0, .04, .26, .20, .18)], .04, 4, m); sm2 = m_curd(); st = [(Pipe((.075, .035, .055, .024, .045)[i], sm2, None, 10), (-.07, -.03, .02, .07, .10)[i]) for i in range(5)]; gl = ball((0, 0, 0), (.26, .24, .15), b.cm)
    def up(f):
        t = sm(lin(f, 8, 30)) - .85 * sm(lin(f, 44, 58)) + .85 * sm(lin(f, 62, 84)); p = Vector((.55 + .55 * t, 1.65, .95 + 1.75 * t)); pc.location = p; pc.rotation_euler = (.2, -.5 + .3 * t, .1); gl.location = p + Vector((-.16, -.03, -.20))
        for i, (q, y) in enumerate(st): a = p + Vector((-.16 + y, -.02 + y * .6, -.26)); g = Vector((.34 + y * 2.2, 1.62 + y * 1.4, .58)); q.set(tuple(a), tuple((a + g) / 2 + Vector((-.10 + y * .5 - .10 * (i % 2), 0, -.22 - .16 * (i % 2)))), tuple(g))
        h = p + Vector((.42, .75, .42)); R.pose(eyes="wide" if f < 26 else "happy", mouth="o" if f < 26 else "smile", z=bob(f) + .10 * abs(math.sin(math.pi * lin(f, 84, 98))), nod=.12, look=(.04, .02), roll=.08 * math.sin(f * .12), lid=.5 * math.exp(-((f - 28) / 6) ** 2) + .4 * math.exp(-((f - 90) / 6) ** 2), R=(tuple(h), (-.4, -.8, -.4)), L=((-1.95, 3.9, .9), (.5, -.7, 0)))
    return up


N = [("hook2", 72, S2.s_hook2, 3), ("g_flour", 36, grab("flour"), 3), ("flour", 64, s_flour, 3), ("g_milk", 30, grab("milk"), 3), ("milk", 30, s_milk, 2), ("knead", 50, s_knead, 3), ("g_cheese", 36, grab("cheese"), 3), ("cheese", 27, s_cheese, 2), ("brine", 63, s_brine, 3), ("proof", 120, s_proof, 3), ("pizza", 64, s_pizza, 3),
     ("k_grab", 45, grab("egg", True), 2), ("k_toss", 45, k_toss, 2), ("k_shape", 90, k_shape, 2), ("k_fall", 45, k_fall, 2), ("k_pile", 45, k_pile, 2), ("k_garden", 60, k_garden, 2), ("k_in", 45, k_in, 2), ("k_bake", 75, k_bake, 2), ("k_crack", 45, k_crack, 2), ("k_yolk", 45, k_yolk, 2), ("k_butter", 90, k_butter, 2), ("k_fin", 60, k_fin, 2),
     ("quizk", 168, s_quizk, 3), ("tada", 48, swap(S1.s_tada), 2), ("dip", 110, s_dip, 3), ("bye", 105, swap(S1.s_bye), 3)]
S1.BORDER.clear(); S1.BORDER.update({n: (0, 1, .11, .82) for n in ("g_flour", "g_milk", "g_cheese")}); S1.BORDER.update(flour=(0, 1, .22, 1), knead=(0, 1, .22, 1), cheese=(0, 1, .22, 1), pizza=(0, 1, .14, .9), quizk=(0, 1, .18, .9), bye=(.05, 1, .2, .92))
if __name__ == "__main__": S1.run([(n, 0, d, fn, st) for n, d, fn, st in N])
