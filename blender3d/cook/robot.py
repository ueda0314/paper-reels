"""動かせるお鍋のロボット。1回だけ組み立て、pose() で毎コマの姿勢を決める（キーフレームは使わない）"""
from chars import *
from mathutils import Matrix


class Group:
    """with Group() as g: の中で作った物をまとめて出し消しする"""
    def __enter__(self): self.b = set(bpy.data.objects); return self
    def __exit__(self, *a): self.o = [o for o in bpy.data.objects if o not in self.b]
    def show(self, on):
        for o in self.o: o.hide_render = not on


def empty(name, parent=None, loc=(0, 0, 0)):
    o = link(bpy.data.objects.new(name, None), parent); o.location = loc; return o


class Pipe:
    """点を動かせる管"""
    def __init__(self, r, mat, parent, n=14):
        c = bpy.data.curves.new("pipe", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 6; c.use_fill_caps = True
        self.s = c.splines.new("POLY"); self.s.points.add(n - 1); self.n = n; c.materials.append(mat); self.o = link(bpy.data.objects.new("pipe", c), parent)
        self.s.use_smooth = True

    def set(self, a, b, c):
        for i, p in enumerate(self.s.points): t = i / (self.n - 1); p.co = (*[(1 - t) ** 2 * x + 2 * t * (1 - t) * y + t * t * z for x, y, z in zip(a, b, c)], 1)
        self.o.data.update_tag()


class Robot:
    H = 3.0
    def __init__(self, loc=(0, 7.0, .35)):
        self.loc = Vector(loc); e = self.e = empty("robot"); H = self.H; hd = self.hd = empty("head", e, (0, 0, 1.3)); hp = empty("hp", hd, (0, 0, -1.3))
        k = M("enamel", Base_Color=(.80, .17, .055), Roughness=.16, Coat_Weight=.9, Coat_Roughness=.03); k.bump(k.noise(1.2, 2), .05, .05); en = k.m
        cr = plain("cream", (.86, .78, .63), .2, Coat_Weight=.7); st = plain("st", (.72, .72, .70), .22, 1.0); wd = m_oak(); dk = plain("rub", (.05, .045, .045), .55)
        lathe([(.001, -3), (1.3, -3), (1.6, -2.6), (1.62, -.2), (1.45, .55), (1.0, .85), (.6, .9)], cr, parent=e); lathe([(1.635, -1.2), (1.66, -1.2), (1.66, -.95), (1.635, -.95)], en, parent=e); lathe([(.5, .75), (.5, 1.5)], st, parent=e)
        q = lathe([(.001, 0), (.44, 0), (.44, .08), (.38, .12), (.38, .07), (.001, .07)], st, parent=e); q.matrix_local = Matrix.Translation((0, -1.56, -.05)) @ Matrix.Rotation(math.pi / 2, 4, "X"); lathe([(.001, .075), (.37, .075)], plain("dial", (.93, .90, .82), .3), parent=q)
        for i in range(7): a = math.radians(210 - 40 * i); box("tk", (.09, .025, .01), (.29 * math.cos(a), .29 * math.sin(a), .08), plain("tk", (.75, .06, .02) if i > 4 else (.08, .07, .06), .5), parent=q).rotation_euler.z = a
        self.nd = empty("nd", q, (0, 0, .10)); box("nd", (.27, .035, .02), (.11, 0, 0), plain("nd", (.75, .05, .02), .4), parent=self.nd)
        P = [(.001, H - 1.55), (1.2, H - 1.55), (1.65, H - 1.35), (1.95, H - .8), (2.02, H), (2.0, H + .85), (1.98, H + .95)]; u = np.linspace(0, 6, 60); q = np.c_[np.interp(u, range(7), [p[0] for p in P]), np.interp(u, range(7), [p[1] for p in P])]; q = np.array([q[max(0, i - 4):i + 5].mean(0) if 4 < i < 55 else q[i] for i in range(60)]); lathe([tuple(p) for p in q], en, parent=hp)
        lathe([(1.98, H + .92), (2.08, H + .92), (2.1, H + 1.0), (2.04, H + 1.07), (1.9, H + 1.07)], st, parent=hp); lathe([(.001, H + .6), (1.95, H + .6)], plain("in", (.10, .03, .02), .6), parent=hp)
        L = self.lid = empty("lid", hp, (0, 0, 0)); lathe([(2.0, H + 1.05), (1.92, H + 1.22), (1.55, H + 1.52), (.9, H + 1.76), (.3, H + 1.84), (.001, H + 1.85)], en, parent=L); lathe([(.001, H + 1.8), (.16, H + 1.8), (.14, H + 2.0), (.34, H + 2.1), (.40, H + 2.24), (.3, H + 2.38), (.001, H + 2.42)], wd, parent=L)
        blob([(0, -1.55, H - .12, 1.38, .62, .80)], .04, 2, plain("fc", (.018, .02, .026), .06, Coat_Weight=1.0), hp)
        gl = lambda n, c, p: M(n, Base_Color=(0, 0, 0), Emission_Color=c, Emission_Strength=p).m; g, gs = gl("glow", (1, .78, .42), 3.2), gl("glowS", (1, .30, .035), 7.0)
        for s in (-1, 1):
            lathe([(.001, 0), (.42, 0), (.42, .22), (.3, .3), (.001, .3)], st, parent=hp).matrix_local = Matrix.Translation((s * 1.93, 0, H + .3)) @ Matrix.Rotation(s * math.pi / 2, 4, "Y"); tube([(s * 2.1, 0, H + .55), (s * 2.55, 0, H + .5), (s * 2.55, 0, H + .1), (s * 2.1, 0, H + .05)], .13, wd, hp)
        self.face = {}; self.eye = empty("eye", hp, (0, 0, H - .02))
        def F(name, fn):
            with Group() as G: fn()
            self.face[name] = G
        F("open", lambda: [ball((s * .56, -2.10, 0), (.20, .07, .27), g, self.eye, rot=(0, 0, s * .22)) for s in (-1, 1)])
        F("wide", lambda: [ball((s * .58, -2.09, .02), (.27, .07, .35), g, self.eye, rot=(0, 0, s * .22)) for s in (-1, 1)])
        F("serious", lambda: [ball((s * .58, -2.09, .02), (.36, .07, .085), gs, self.eye, rot=(0, -s * .36, s * .22)) for s in (-1, 1)])
        F("happy", lambda: [tube([(s * .56 - .24, -2.10 + (.05 if s < 0 else -.03), -.06), (s * .56, -2.13, .16), (s * .56 + .24, -2.10 + (.05 if s > 0 else -.03), -.06)], .055, g, self.eye) for s in (-1, 1)])
        F("sleep", lambda: [tube([(s * .56 - .24, -2.10 + (.05 if s < 0 else -.03), .04), (s * .56, -2.13, -.10), (s * .56 + .24, -2.10 + (.05 if s > 0 else -.03), .04)], .045, g, self.eye) for s in (-1, 1)])
        def sq():
            for s in (-1, 1):
                for z in (-1, 1): tube([(s * .80, -2.02, z * .20), (s * .36, -2.15, 0)], .05, g, self.eye)
        F("squint", sq); F("off", lambda: None)
        self.mouth = {}
        for n, p, r, m in (("smile", [(-.22, -2.17, H - .40), (0, -2.19, H - .50), (.22, -2.17, H - .40)], .035, g), ("flat", [(-.20, -2.17, H - .47), (0, -2.19, H - .47), (.24, -2.17, H - .42)], .035, gs), ("off", None, 0, g)):
            with Group() as G: (tube(p, r, m, hp) if p else None)
            self.mouth[n] = G
        with Group() as G: ball((0, -2.13, H - .46), (.15, .06, .13), g, hp)
        self.mouth["o"] = G
        with Group() as self.scarf: scarf(e, 1.12, .95, .95, cloth=m_onion_cloth("onion_s"))
        with Group() as self.band: hb = empty("hb", hp); hb.scale = (1.20, 1.36, 1); headband(hb, H + .70)
        with Group() as self.steam:
            for s in (-1, 1): smoke((s * 2.45, -.1, H + .45), .62, 2.6, (0, s * .85, 0), 3 + s, hp, .6, (1, .84, .70), .38)
        self.arm = {}
        for n, s, up in (("L", -1, 0), ("R", 1, 0), ("UL", -1, 1), ("UR", 1, 1)):
            with Group() as G:
                a = Vector((s * 1.45, -.1, .1) if not up else (s * 1.15, .25, .72)); ball(tuple(a), .42 if not up else .34, en, e); p = Pipe(.16, st, e); b = ball((0, 0, 0), .24, cr, e); h = empty("hand", e); grip(h, (0, 0, 0), (0, -1, 0), dk, cr)
            G.s, G.up, G.a, G.p, G.b, G.h = s, up, a, p, b, h; self.arm[n] = G

    def world(self, p): return Vector(p) - self.e.location

    def pose(self, eyes="open", mouth="smile", z=0.0, x=0.0, sq=0.0, roll=0.0, nod=0.0, yaw=0.0, lid=0.0, lidr=0.0, look=(0, 0), blink=1.0, serious=False, steam=None, dial=None, **arms):
        """roll: 首をかしげる / nod: うなずく（＋で下） / yaw: 横を向く / 腕: L=(手首の位置, 指の向き) を世界座標で。UL, UR は省くと隠れる"""
        self.e.location = self.loc + Vector((x, 0, z)); self.e.scale = (1 + sq * .5, 1 + sq * .5, 1 - sq); self.hd.rotation_euler = (nod, roll, yaw); self.lid.location = (0, 0, lid); self.lid.rotation_euler = (0, lidr, 0)
        for n, G in self.face.items(): G.show(n == eyes)
        for n, G in self.mouth.items(): G.show(n == mouth)
        self.eye.location = (look[0], 0, self.H - .02 + look[1]); self.eye.scale = (1, 1, max(.06, blink)); self.scarf.show(not serious); self.band.show(serious); self.steam.show(serious if steam is None else steam)
        self.nd.rotation_euler.z = math.radians((-28 if serious else 130) if dial is None else dial)
        for n, G in self.arm.items():
            v = arms.get(n)
            if v is None and not G.up: v = ((G.s * 1.75 + x, self.loc.y - 2.1, self.loc.z + .05 + z), (0, -.8, -.6))
            G.show(v is not None)
            if v is None: continue
            h = self.world(v[0]); a = G.a; m = (a + h) / 2; far = (h - a).length; b = Vector((m.x + G.s * max(.15, 1.5 - far * .30), m.y + .15, m.z - .5 + .9 * G.up)); G.p.set(a, b, h); G.b.location = a * .25 + b * .5 + h * .25
            G.h.location = h; G.h.rotation_mode = "QUATERNION"; G.h.rotation_quaternion = Vector(v[1]).to_track_quat("-Y", "Z")
