"""コチニータ・ピビルの回の3D。カメラはカットごとに固定し、2コマに1回だけ描く（コマ撮り風）。寄りや揺れは compose.py で付ける。
usage: scene.py <shot,..|all> [stills 0,.5,1] ; SC=解像度% SPP= OUT= PART=i/n"""
import json, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "cook"))
from robot import *; from props import *
import look as LK
T = {s["id"]: s for s in json.load(open(f"{HERE}/timing_v1.json"))["scenes"]}
A = lambda i, n=0: T[i]["f0"] + n
sm = lambda u: (lambda v: v * v * (3 - 2 * v))(min(1, max(0, u))); lin = lambda f, a, b: min(1, max(0, (f - a) / (b - a)))
mix = lambda a, b, t: tuple(x + (y - x) * t for x, y in zip(a, b))
B = .32  # まな板の上面


def cam(p, t, lens, fstop, focus=None):
    c = camera(lens, fstop); look(c, p, t); c.data.dof.focus_distance = (Vector(focus or t) - Vector(p)).length; return c


def fall(f, t0, z, h=5.0, dur=9, b=.35):
    """t0 コマ目に z へ落ちて、2回はねる"""
    k = f - t0
    if k < 0: u = -k / dur; return z + h * u * (.35 + .65 * u) if u < 1.6 else z + 40
    for hgt, d in ((b, 9), (b * .25, 5)):
        if k < d: return z + hgt * 4 * (k / d) * (1 - k / d)
        k -= d
    return z


def blink(f, *ts): return min([1] + [abs(f - t) / 3 for t in ts])
def bob(f, a=.05, w=.22): return a * math.sin(f * w)


def day(food=True, mood="day"): kitchen(mood=mood); board((0, 1.9, 0), (5.0, 3.0, .32), 0)
CM = ((0, -9.6, 5.2), (0, 5.2, 2.05), 39, 4.0, (0, 5.2, 3.2))   # ふつうの引き: ロボットとまな板
CF = ((.25, -4.9, 4.0), (0, 2.1, .85), 41, 4.5, (0, 1.6, .9))    # 手元の寄り


def s_fridge():  # 冷蔵庫の中から外を見る
    kitchen(.01); wall = box("fw", (60, .4, 40), (0, -16, 4), plain("fw", (.62, .50, .36), .9)); f0 = (-4.6, 13.0); area((-2, -6, 9), (-4.6, -16, 3), 5, 900, (1, .82, .6)).visible_camera = False; q = area((-4.6, 10.6, 5.2), (-4.6, 6, 2.6), 2.4, 300, (1, .97, .92)); q.visible_camera = q.visible_glossy = False
    q = area((-4.6, 15.2, 5.4), (-4.6, 12.4, 2.6), 1.8, 260, (1, .96, .90)); q.visible_camera = q.visible_glossy = False  # 庫内灯: 手前の食材をカメラ側から照らす
    R = Robot((-4.6, 7.0, .1)); h = bpy.data.objects["hinge"]; z = FLOOR + 11.36; box('tray', (5.4, 2.7, .10), (f0[0], f0[1] - .95, z + .05), m_oak(), .04); z += .10
    onion_red((f0[0] - .82, f0[1] - .9, z), .34); citrus(.33, False, (f0[0] + 1.02, f0[1] - .9, z + .32)); citrus(.33, False, (f0[0] + 1.5, f0[1] - 1.7, z + .32)); garlic((f0[0] - .30, f0[1] - .55, z), .19); pork((f0[0] + .26, f0[1] - 1.0, z + .19), .46, .2)
    for dx, c in ((-2.3, (.62, .05, .02)), (2.6, (.85, .82, .72))): b = bottle(plain("bt", c, .15, Coat_Weight=.6)); b.location = (f0[0] + dx, f0[1] + .7, z); b.scale = (.95,) * 3
    cam((-4.6, 15.3, 3.75), (-4.6, 7.0, 3.55), 27, 5.6, (-4.6, 8.0, 3))
    def up(f):
        o = 1 - (1 - lin(f, 4, 22)) ** 2.4; h.rotation_euler.z = -math.radians(112 * o + 4 * math.sin(f * .5) * math.exp(-max(0, f - 22) / 8) * (f > 22)); t = sm(lin(f, 34, 44)) - 2 * sm(lin(f, 50, 60))
        p = sm(lin(f, 12, 26)); R.pose(eyes="wide" if f > 20 else "open", mouth="o" if 20 < f < 34 else "smile", x=0, z=bob(f), nod=.10, roll=.10 * t, yaw=math.pi + .22 * t, look=(-.10 * t, 0), blink=blink(f, 33, 48), lid=.35 * math.exp(-((f - 26) / 5) ** 2), L=((-4.6 + 2.6, 8.6, 1.0 + .5 * p), (0, 1, .3)), R=((-4.6 - 2.6, 8.4, 1.2), (0, 1, .3)))
        # 体も冷蔵庫のほうを向く
        R.e.rotation_euler.z = math.pi; R.hd.rotation_euler.z = .22 * t
        for n, s in (("L", -1), ("R", 1)):
            G = R.arm[n]; hh = Vector((s * 2.1, -1.5, .9 + .35 * p)); a = G.a; b = Vector((s * 2.7, -.5, -.1)); G.p.set(a, b, hh); G.b.location = a * .25 + b * .5 + hh * .25; G.h.location = hh; G.h.rotation_quaternion = Vector((0, -1, .3)).to_track_quat("-Y", "Z")
    return up


def s_hello():
    kitchen(); board((0, 1.9, 0), (5.0, 3.0, .32), 0); R = Robot(); cam(*CM); sp = spatula(None, (0, 0, 0), (0, 0, 0))
    def up(f):
        j = max(0, math.sin(math.pi * lin(f, 0, 14))); w = .22 * math.sin(f * .42) * lin(f, 14, 20); h = (2.15, 5.0, 2.0 + .15 * math.sin(f * .42)); R.pose(eyes="happy" if f < 26 else "open", z=.55 * j, sq=.05 * math.sin(math.pi * lin(f, 14, 20)), roll=.16 * sm(lin(f, 30, 40)), lid=.5 * j + .06 * math.sin(f), blink=blink(f, 50), R=(h, (0, -.5, .8)), L=((-1.7, 4.9, .75), (0, -.8, -.5)))
        sp.location = (h[0], h[1] - .55, h[2] + .55); sp.rotation_euler = (.1, .22 + w, 0)
    return up


def s_pork():
    day(); R = Robot(); cam(*CM); P, cv, wet = pork((0, 1.9, B + .5), 1.25)
    def up(f):
        P.location.z = fall(f, 12, B + .50, 7, 9, .5); k = f - 12; jolt = math.exp(-max(0, k) / 7) * (k >= 0); P.scale = (1.25 * (1 + .10 * jolt * math.cos(k * .8)),) * 2 + (1.25 * (1 - .16 * jolt * math.cos(k * .8)),)
        R.pose(eyes="wide" if f < 34 else "happy", mouth="o" if f < 34 else "smile", z=.28 * jolt * abs(math.sin(k * .5)) + bob(f), lid=1.1 * jolt * abs(math.sin(k * .35 + .3)), lidr=.12 * jolt, nod=.12, look=(0, -.06), roll=.08 * math.sin(f * .25) * (f > 34), L=((-1.9, 4.8, .8 + .9 * jolt), (0, -.7, -.3)), R=((1.9, 4.8, .8 + .9 * jolt), (0, -.7, -.3)))
    return up


def s_mortar():
    day(); R = Robot(); cam(*CF); mo, pe = mortar((0, 1.7, B), 1.15); mp = m_paste(); sd = M("seed", Base_Color=(.52, .035, .012), Roughness=.6); sd.bump(sd.noise(16, 3), .4, .02); rng = random.Random(3); S = []
    for i in range(150): a = rng.uniform(0, 6.28); q = .82 * rng.random() ** .5; o = ball((q * math.cos(a), 1.7 + q * math.sin(a), 0), (.085, .068, .068), sd.m, rot=(rng.random() * 3, rng.random() * 3, 0), seg=10); o["z"] = B + .62 + .10 * rng.random() + .12 * q; o["q"] = rng.random(); S.append(o)
    pst = grid(lambda u, v: (.98 * u * math.cos(6.2832 * v), .98 * u * math.sin(6.2832 * v), .16 * u * u + .05 * math.sin(9 * u + 12.566 * v) + .02 * math.sin(37.7 * v) * u), 24, 60, mp, "pst"); pst.location = (0, 1.7, B + .5)
    def up(f):
        a = f * .42; r = .42; x, y = r * math.cos(a), r * math.sin(a); t = lin(f, 6, 52); pe.location = (x, y, .55); pe.rotation_euler = (-y * .65, x * .65 + .28, 0); hd = (x * 1.9 + .75, 1.7 + y * 1.9 + .35, B + 2.25)
        for o in S: v = max(0, min(1, (t * 1.35 - o["q"]) / .25)); s = 1 - v; o.scale = (.085 * s + .001, .068 * s + .001, .068 * s + .001); o.location.z = o["z"] - .1 * v + .03 * math.sin(f + o["q"] * 20)
        pst.location.z = B + .42 + .17 * t; pst.rotation_euler.z = a * .5; R.pose(eyes="open", nod=.2, z=bob(f), roll=.06 * math.sin(a), R=(hd, (-.25, -.2, -1)), L=((-1.45, 2.9, B + .9), (.7, -.7, -.1)))
    return up


def s_paint():
    day(); R = Robot(); cam(*CF); P, cv, wet = pork((-.1, 1.8, B + .5), 1.25); mp = m_paste(); br = empty("br"); tube([(0, 0, .55), (0, 0, 2.0)], .09, m_oak(), br); lathe([(.001, -.02), (.10, 0), (.17, .3), (.15, .55), (.001, .58)], mp, parent=br)
    def up(f):
        t = lin(f, 0, 78); cv.default_value = .05 + 1.0 * t; wet.default_value = .3 + .3 * t; s = math.sin(f * .55); x, y = -.1 + .95 * s, 1.55 + .45 * math.sin(f * .16); br.location = (x, y, B + 1.02 - .22 * abs(s)); br.rotation_euler = (-.25, .45 * math.cos(f * .55), 0); h = (x + .35 * math.cos(f * .55), y + .55, B + 2.35)
        R.pose(eyes="happy", z=bob(f), roll=.07 * s, nod=.15, R=(h, (-.1, -.5, -.8)), L=((-1.75, 2.6, B + .7), (.8, -.6, -.2)))
    return up


def s_orange():
    day(); R = Robot(); cam((0, -8.6, 4.6), (0, 5.0, 2.2), 42, 4.0, (0, 4.2, 2.2)); P, cv, wet = pork((0, 1.9, B + .5), 1.2); cv.default_value = 1.05; O = citrus(.62, True); jm = M("juice", Base_Color=(1, .52, .05), Roughness=.03, Transmission_Weight=.75, IOR=1.33, Emission_Color=(1, .4, .03), Emission_Strength=.15).m; rng = random.Random(4); D = []
    citrus(.55, False, (-1.9, 1.2, B + .53)); o2 = citrus(.55, True, (1.75, 1.0, B + .50))
    for i in range(60): o = ball((0, 0, -9), 1, jm, seg=12); o["t"] = rng.uniform(8, 62); o["a"] = rng.uniform(0, 6.28); o["v"] = rng.uniform(.0, .035); o["r"] = rng.uniform(.03, .065); D.append(o)
    sq = [ball((0, 0, -9), .05, jm, seg=12) for _ in range(16)]
    def up(f):
        p = .5 + .5 * math.sin(f * .45 - 1.6); hit = f >= 46; O.location = (.15, 3.0, 2.35); O.rotation_euler = (math.radians(152), .12, 0); O.scale = (1 - .16 * p, 1 + .06 * p, 1 + .05 * p)
        for o in D:
            k = f - o["t"]; g = .016; z = 2.2 - .02 * k - g * k * k; y = 2.9 - .03 * k; gone = k < 0 or z < B + .85; o.location = (.15 + o["v"] * math.cos(o["a"]) * k, y - .2, -9 if gone else z); o.scale = (o["r"], o["r"], o["r"] * 1.7)
        for i, o in enumerate(sq): u = (f - 40 - i * .35) / 7; o.location = mix((.35, 2.7, 2.7), (.62 + .08 * math.sin(i), 4.75, 3.45 + .06 * math.cos(i * 2)), u) if 0 < u < 1 else (0, 0, -9); r = .055 - .001 * i; o.scale = (r, r, r)
        sh = .22 * math.sin(f * 1.5) * math.exp(-(f - 46) / 14) if hit else 0; R.pose(eyes="squint" if hit else "open", mouth="o" if hit else "smile", nod=.10 - (.22 * math.exp(-(f - 46) / 16) if hit else 0), yaw=sh, z=bob(f), look=(0, -.05), lid=.7 * math.exp(-((f - 50) / 5) ** 2), R=((1.05, 3.45, 2.75), (-.85, -.35, -.35)), L=((-.75, 3.5, 2.75), (.85, -.35, -.35)))
    return up


def s_rub():
    day(); R = Robot(); cam(*CM); P, cv, wet = pork((0, 1.9, B + .5), 1.25); cv.default_value = 1.05; wet.default_value = .7; rng = random.Random(6); G = []; clove = M("clv"); clove.set("Base Color", clove.mix(clove.noise(4, 4), (.80, .70, .55), (.92, .88, .78))); clove.set("Roughness", .35); clove.set("Subsurface Weight", .3); clove.set("Subsurface Scale", .06); herb = m_leaf((.16, .26, .07)); salt = plain("salt", (.92, .92, .92), .3)
    def add(o, t, sz): o["t"] = t; o["x"], o["y"] = rng.uniform(-1.0, 1.0), rng.uniform(1.15, 2.5); o["w"] = rng.uniform(-.3, .3); d = math.hypot(o["x"] / 1.45, (o["y"] - 1.9) / .95); o["z"] = B + 1.14 - .42 * d * d if d < 1 else B + .05; o["h"] = sz; G.append(o)
    for i in range(16): add(ball((0, 0, 0), (.15, .10, .085), clove.m, rot=(0, 0, rng.uniform(0, 6)), seg=20), 6 + i * .9, .06)
    for i in range(120): o = grid(lambda u, v: ((u - .5) * .20, (v - .5) * .11 * math.sin(math.pi * (u * .9 + .05)), .02 * math.sin(3 * u)), 4, 2, herb, "h"); add(o, 24 + i * .15, .02)
    for i in range(200): add(box("s", (.035,) * 3, (0, 0, 0), salt), 42 + i * .09, .01)
    def up(f):
        for o in G: k = f - o["t"]; z = o["z"] + o["h"] + max(0, -k) * .42; o.location = (o["x"], o["y"], z if k > -13 else -9); o.rotation_euler = (o["w"] + min(0, k) * .3, o["w"] * 2 + min(0, k) * .23, o["w"] * 9)
        kn = lin(f, 68, 74); s = math.sin((f - 68) * .5); P.scale = (1.25 * (1 + .09 * s * kn), 1.25 * (1 + .05 * kn), 1.25 * (1 - .08 * abs(s) * kn)); up_ = (1 - kn); hz = B + 1.25 + .22 * s * kn
        for o in G: o.location.z -= (.10 * kn if o.location.z > B + .5 else 0)
        L = mix((-1.9, 4.6, 2.0 + .3 * math.sin(f * .5)), (-1.15 + .3 * s, 2.75, hz), kn); r = mix((1.9, 4.6, 2.0 - .3 * math.sin(f * .5)), (1.15 + .3 * s, 2.75, hz + -.2 * s), kn)
        R.pose(eyes="happy" if f > 66 else "open", z=bob(f) - .1 * kn, x=.18 * s * kn, roll=.12 * s * kn, nod=.15, look=(0, -.05), lid=.12 * abs(s) * kn, blink=blink(f, 30), L=(L, mix((0, -.6, .6), (.35, -.8, -.5), kn)), R=(r, mix((0, -.6, .6), (-.35, -.8, -.5), kn)))
    return up


def s_wonder():  # チャーシュー？ いいえ。
    day(); R = Robot(); cam((0, -7.4, 4.4), (0, 6, 2.55), 41, 3.5, (0, 5, 3.2)); P, cv, wet = pork((0, 1.9, B + .5), 1.2); cv.default_value = 1.05; wet.default_value = .7
    def up(f):
        sh = .42 * math.sin((f - 33) * .62) * lin(f, 32, 35) * (1 - lin(f, 54, 58)); R.pose(eyes="wide" if f < 30 else ("open" if f < 58 else "sleep"), mouth="o" if f < 30 else "smile", roll=.24 * sm(lin(f, 2, 10)) * (1 - sm(lin(f, 26, 32))), yaw=sh, z=bob(f), look=(.05, .08) if f < 30 else (0, 0), nod=.16 * lin(f, 56, 62), R=((1.55, 4.7, 1.9 if f < 30 else 1.0), (-.5, -.4, .7)), L=((-1.75, 4.8, .85), (0, -.8, -.5)))
    return up


def s_awake():  # 本気モードに入る
    day(mood="serious"); R = Robot(); cam((0, -6.6, 3.1), (0, 6, 3.05), 35, 3.2, (0, 5, 3.3)); L = [o for o in bpy.data.objects if o.type == "LIGHT"]; E = [o.data.energy for o in L]; bl = bpy.data.lights.new("eye", "POINT"); bl.color = (1, .35, .08); bl.shadow_soft_size = .5; q = link(bpy.data.objects.new("eye", bl)); q.location = (0, 3.4, 3.3); q.visible_glossy = False
    def up(f):
        on = f >= 26; k = f - 26; arm = lin(f, 38, 52); arm = 1 - (1 - arm) ** 3 * math.cos(arm * 7); lg = .10 + .90 * sm(lin(f, 0, 6)) * (.45 if not on else 1)
        for o, e in zip(L, E): o.data.energy = e * lg
        bl.energy = (90 + 900 * math.exp(-k / 5)) if on else 0; hz = lambda s: (s * (1.6 + 1.35 * arm), 5.6 - .6 * arm, 1.2 + 2.6 * arm)
        R.pose(eyes="serious" if on else "off", mouth="flat" if on else "off", serious=True, steam=f >= 42, nod=.34 * (1 - sm(lin(f, 22, 30))), z=-.12 * (1 - sm(lin(f, 22, 30))) + (.05 * math.sin(f * 1.9) if 40 < f < 60 else 0), blink=min(1, .2 + k / 4) if on else 1, dial=130 - 158 * sm(lin(f, 24, 40)), lid=.22 * abs(math.sin(f * 1.1)) * (f > 42), L=((-1.75, 4.7, .8), (.1, -.8, -.4)), R=((1.75, 4.7, .8), (-.1, -.8, -.4)), **(dict(UL=(hz(-1), (0, -.5, .9)), UR=(hz(1), (0, -.5, .9))) if f >= 38 else {}))
    return up


def s_chop():  # 包丁の寄り
    day(mood="serious"); cam((-1.9, -3.3, 2.1), (0, 1.9, .85), 37, 2.8, (.1, 1.5, .6)); R = Robot(); m = m_redonion(); rng = random.Random(8); S = []; K = knife((0, 0, 0), (0, 0, 0)); K.scale = (.95, .95, .95); area((-3, 0, 4), (0, 1.8, .4), 1.2, 260, (1, .86, .7))
    on = onion_red((0, 0, 0), .62); on.rotation_euler = (0, math.radians(90), 0)
    for i in range(34): o = sliver(m, rng.uniform(.28, .55), rng.uniform(2.6, 3.6)); o["t"] = 2 + i * 1.4; o["a"] = rng.uniform(-.5, .5); o["v"] = rng.uniform(.04, .10); o["r"] = rng.uniform(0, 6); o["y"] = 1.75 + rng.uniform(-.35, .35); o["e"] = -.5 - rng.random() * 1.5; S.append(o)
    def up(f):
        c = abs(math.sin(f * math.pi / 5)); on.location = (.95 - .006 * f, 1.8, B + .55); x = .28; K.location = (x, 2.9, B + .06 + .85 * c); K.rotation_euler = (0, .16 * c, -math.pi / 2)
        for o in S:
            k = f - o["t"]
            if k < 0: o.location = (0, 0, -9); continue
            z0 = B + .45; v = o["v"]; z = z0 + v * k * 1.35 - .0085 * k * k; e = o["e"]; u = min(1, k / 16); g = B + .06 + .05 * (o["r"] % 1.2); o.location = (.2 + (e - .2) * u, o["y"], max(g, z)); fl = z > g; o.rotation_euler = (1.5 + k * .3 * fl, o["r"] + k * .2, 0) if fl else (.15 * math.sin(o["r"]), .15 * math.cos(o["r"]), o["r"])
        R.pose(eyes="serious", mouth="flat", serious=True, steam=False, z=.03 * math.sin(f * 1.2), nod=.2, R=((x + .05, 4.1, B + .75 + .85 * c), (0, -1, -.1)), L=((1.6, 2.75, B + .95), (-.6, -.7, -.3)), UL=((-2.6, 5.0, 3.4), (0, -.5, .9)), UR=((2.7, 5.0, 3.5), (0, -.5, .9)))
    return up


def s_pickle():  # 酢漬け: 上から玉ねぎが舞い、上の腕が酢を注ぐ
    day(mood="serious"); cam((-.2, -7.6, 2.1), (0, 5.2, 2.75), 38, 2.8, (0, 3.4, 2.2)); R = Robot(); m = m_redonion(); rng = random.Random(9); S = []; glassbowl((0, 1.8, B), 1.45); vm = M("vin", Base_Color=(1, .80, .86), Roughness=.02, Transmission_Weight=.9, IOR=1.33).m; st = stream(vm); lq = lathe([(.001, 0), (1.28, 0)], M("vin2", Base_Color=(.95, .45, .62), Roughness=.05, Transmission_Weight=.6, IOR=1.33).m, (0, 1.8, B + .1)); bt = bottle(plain("vb", (.75, .80, .62), .08, Coat_Weight=1.0)); area((-3, .5, 6), (0, 1.8, .6), 1.4, 330, (1, .86, .7))
    for i in range(52): o = sliver(m, rng.uniform(.28, .55), rng.uniform(2.6, 3.6)); o["t"] = i * 1.0 - 16; o["x"] = rng.gauss(0, .42); o["y"] = 1.8 + max(-.55, min(.55, rng.gauss(0, .30))); o["r"] = rng.uniform(0, 6); o["g"] = B + .25 + .55 * i / 52; S.append(o)
    def up(f):
        for o in S: k = f - o["t"]; z = 6.6 - .035 * k - .0052 * k * k; g = o["g"]; w = z > g; o.location = (max(-.8, min(.8, o["x"] * (1.9 if w else .7))) * (1 if not w else min(1, .55 + .45 * (z / 6))), o["y"], max(z, g)); o.rotation_euler = (o["r"] + k * .16, k * .11 + o["r"], 0) if w else (.35 * math.sin(o["r"] * 3), .35 * math.cos(o["r"] * 2), o["r"])
        p = lin(f, 6, 12); t = lin(f, 10, 50); lq.location.z = B + .12 + .52 * t; r = .35 + .65 * min(1, .25 + t); lq.scale = (r, r, 1); tip = (.55, 2.1, 3.35); bt.location = (tip[0] + 1.75, tip[1] + .55, tip[2] + .85); bt.rotation_euler = (0, math.radians(-112), .28); st((tip[0] - .12, tip[1] - .02, tip[2] + .02), lq.location.z, .055 * p); st_ = 0
        R.pose(eyes="serious", mouth="flat", serious=True, z=.03 * math.sin(f * .8), nod=.05, roll=.04 * math.sin(f * .2), UR=((2.35, 3.55, 3.9), (-.2, -1, 0)), UL=((-2.6, 5.0, 3.6 + .2 * math.sin(f * .3)), (0, -.4, .9)), L=((-1.75, 3.0, B + .95), (.6, -.7, -.2)), R=((1.75, 3.0, B + .95), (-.6, -.7, -.2)))
    return up


def s_wrap():  # バナナの葉で包む
    day(mood="serious"); cam((.35, -4.4, 5.0), (0, 1.95, .75), 40, 4.0, (0, 1.6, 1.0)); R = Robot(); P, cv, wet = pork((0, 1.9, B + .52), 1.12); cv.default_value = 1.05; wet.default_value = .7; W = LeafWrap((0, 1.9, B)); area((-3, -.5, 6), (0, 1.8, .6), 1.6, 420, (1, .88, .74))
    def up(f):
        t = sm(lin(f, 12, 58)); W.set(t); a = lambda s, u: (s * (1.06 + 2.0 * math.cos(min(1, u) * math.pi / 2) * .9 + .15), 2.55, B + .55 + 1.35 * math.sin(min(1, u) * math.pi / 2)); uL, uR = min(1, t * 1.25), max(0, t * 1.25 - .25); L, r = a(-1, uL), a(1, uR); L = (L[0] + .75 * uL, *L[1:]); r = (r[0] - .75 * uR, *r[1:])
        R.pose(eyes="serious", mouth="flat", serious=True, steam=False, nod=.2, L=(L, (.35, -.8, -.45)), R=(r, (-.35, -.8, -.45)))
    return up


def s_tie():
    day(mood="serious"); cam((-.9, -6.4, 2.5), (0, 4.6, 2.2), 40, 2.6, (0, 1.4, 1.1)); R = Robot(); b, st = parcel((0, 1.85, B + .5)); area((-3, -.5, 6), (0, 1.8, .6), 1.6, 380, (1, .88, .74)); tw = plain("tw2", (.64, .49, .29), .9); P = [Pipe(.045, tw, None) for _ in range(2)]
    def up(f):
        n = [lin(f, 4, 16), lin(f, 14, 26), lin(f, 24, 36)]
        for o, t in zip(st, n): o.hide_render = t <= 0; o.scale = (1 + .5 * (1 - t) ** 2, 1 + .25 * (1 - t) ** 2, 1 + .35 * (1 - t) ** 2)
        pl = lin(f, 40, 47); pl = 1 - (1 - pl) ** 3; sq = math.exp(-max(0, f - 47) / 6) * (f >= 44); b.scale = (1 - .07 * sq, 1, 1 - .06 * sq); hx = 1.35 + 1.05 * pl; hz = B + 1.75 + .45 * pl; on = f >= 30
        for s, q in zip((-1, 1), P): q.o.hide_render = not on or f > 66; q.set((s * .05, 1.8, B + 1.05), (s * hx * .5, 2.0, B + 1.2 + .1 * pl), (s * hx, 2.75, hz))
        R.pose(eyes="serious", mouth="flat", serious=True, steam=f >= 44, z=.10 * pl * math.exp(-max(0, f - 47) / 9), lid=.25 * sq, L=((-hx - .1, 3.0, hz), (.5, -.8, -.2)), R=((hx + .1, 3.0, hz), (-.5, -.8, -.2)))
    return up


def s_lower():  # 夜の庭。穴に包みを下ろす
    G = LK.garden(True, True); (hx, hy) = G["hole"]; b = G["parcel"]; R = Robot((hx, 4.7, .75)); smoke((hx, hy + .6, -.5), 1.6, 5.0, seed=5, power=.4, col=(1, .5, .25), alpha=.10); cam((hx + .1, -8.4, 4.8), (hx, 4.0, 2.15), 37, 3.5, (hx, 2.4, 1.6)); sp = [o for o in bpy.data.objects if o.name.startswith("ball") and o.data.materials and o.data.materials[0].name.startswith("spark")]; Z = [(o, *o.location) for o in sp]; e0 = G["ember"].data.energy
    def up(f):
        t = sm(lin(f, 26, 84)); z = 1.45 - 1.85 * t; b.location = (hx, hy + .35 * (1 - t) + .1, z); b.rotation_euler = (.05, 0, 0); G["ember"].data.energy = e0 * (1 + .18 * math.sin(f * .9) + .12 * math.sin(f * 2.3))
        for i, (o, x, y, zz) in enumerate(Z): q = (zz + .3 + f * (.045 + .02 * (i % 5))) % 7.2 - .3; o.location = (x + .25 * math.sin(f * .07 + i), y, q)
        R.pose(eyes="serious", mouth="flat", serious=True, steam=False, nod=.18 + .16 * t, z=-.25 * t, L=((hx - 1.42, hy + .75 + .3 * (1 - t), z + .25), (.75, -.6, -.2)), R=((hx + 1.42, hy + .75 + .3 * (1 - t), z + .25), (-.75, -.6, -.2)))
    return up


def s_bury():  # 土をかける
    G = LK.garden(True, True); (hx, hy) = G["hole"]; b = G["parcel"]; b.location = (hx, hy, -.42); b.rotation_euler = (.05, 0, .06); R = Robot((hx, 5.0, .75)); cam((hx - 1.3, -5.6, 3.1), (hx + .1, 3.2, 1.0), 34, 3.2, (hx, .8, .2)); e = G["ember"].data; e0 = e.energy; rng = random.Random(5); D = []; soil = G["soil"]; area((-5, -5, 8), (0, 3, 1), 3, 520, (.45, .60, 1)); sp = [o for o in bpy.data.objects if o.name.startswith("ball") and o.data.materials and o.data.materials[0].name.startswith("spark")]
    F0 = lambda u, v: (4.4 * (u - .5), 3.0 * (v - .5)); mound = grid(lambda u, v: (*F0(u, v), 0), 60, 44, soil, "mound"); nz = [.10 * math.sin(p.co.x * 7 + 2 * math.sin(p.co.y * 5)) * math.sin(p.co.y * 8) + .05 * math.sin(p.co.x * 19 + p.co.y * 13) for p in mound.data.vertices]; mound.location = (hx, hy, 0); XY = [(p.co.x, p.co.y) for p in mound.data.vertices]
    for i in range(230): r = rng.uniform(.05, .17); o = ball((0, 0, -9), (r, r * rng.uniform(.7, 1), r * .8), soil, seg=8); o["t"] = rng.uniform(2, 64); o["x"] = rng.gauss(0, .85); o["y"] = rng.gauss(0, .55); o["r"] = rng.uniform(0, 6); D.append(o)
    lvl = lambda t, x, y: -1.15 + 1.75 * t * math.exp(-((x / 2.1) ** 2 + (y / 1.5) ** 2) * .55) - .0
    sh = empty("shovel"); q = empty("sq", sh); st = m_steel(); tube([(0, 0, 0), (0, 0, 4.2)], .11, m_oak(1.05), q); grid(lambda v, u: ((u * 2 - 1) * .62 * (1 if v < .55 else math.cos((v - .55) / .45 * 1.45) ** .6), -.14 * (1 - (u * 2 - 1) ** 2) + .02, -v * 1.5 + .1), 15, 10, st, "bl", q, .05); hp = blob([(0, -.05, -.7, .5, .28, .5), (.1, -.1, -.45, .3, .25, .3)], .06, 2, soil, q)
    def up(f):
        t = sm(lin(f, 8, 68)); V = np.array([(x, y, lvl(t, x, y) + n * (.4 + .8 * t)) for (x, y), n in zip(XY, nz)]); mound.data.vertices.foreach_set("co", V.reshape(-1)); mound.data.update(); e.energy = e0 * max(.02, (1 - t) ** 1.6); [setattr(o, "hide_render", i / len(sp) < t * 1.3) for i, o in enumerate(sp)]
        for o in D: k = f - o["t"]; z = 3.0 - .02 * k - .018 * k * k; g = lvl(t, o["x"], o["y"]) + .03; o.location = (hx + o["x"] * (.5 + .5 * lin(k, 0, 12)), hy + o["y"] + .5 * (1 - lin(k, 0, 12)), -9 if k < 0 else max(g, z)); o.rotation_euler = (o["r"] + k * .2 * (z > g), o["r"], 0)
        c = math.sin(f * 2 * math.pi / 25); sh.location = (hx + .15, 2.75, 2.35 + .25 * c); sh.rotation_euler = (math.radians(-62) + .32 * c, 0, 0); hp.hide_render = c < -.2
        R.pose(eyes="serious", mouth="flat", serious=True, steam=False, nod=.22, z=.06 * c, roll=.05 * c, L=((hx - .32, 3.75, 2.55 + .3 * c), (.4, -.9, 0)), R=((hx + .55, 4.05, 3.35 + .2 * c), (-.4, -.9, 0)))
    return up


def s_night():  # 居眠り
    G = LK.garden(True, True); (hx, hy) = G["hole"]; G["parcel"].location.z = -9; e = G["ember"].data; e.energy = 30; G["ember"].location.z = 1.4; soil = G["soil"]
    for o in list(bpy.data.objects):
        if o.name.startswith("ball") and o.data.materials and o.data.materials[0].name.startswith(("spark", "hot")): o.hide_render = True
    grid(lambda u, v: (5.0 * (u - .5) + hx, 3.6 * (v - .5) + hy, -1.15 + 1.95 * math.exp(-(((u - .5) * 5 / 2.1) ** 2 + ((v - .5) * 3.6 / 1.5) ** 2) * .5) + .06 * math.sin(u * 40) * math.sin(v * 31) + .03 * math.sin(u * 95 + v * 70)), 90, 70, soil, "mound"); smoke((hx + .1, hy, .55), 1.1, 2.6, seed=4, power=.35, col=(.8, .85, 1), alpha=.16)
    R = Robot((hx + .1, 4.5, 1.6)); area((-6, -5, 9), (0, 4, 2), 4, 420, (.45, .60, 1)); area((3.5, 0, 5), (0, 4.5, 3.4), 1.5, 90, (1, .72, .42)); cam((hx, -9.4, 5.6), (hx, 4.4, 2.5), 36, 5.6, (hx, 4, 3)); ln = empty("ln", None, (2.35, 2.2, 0)); lathe([(.001, 0), (.42, 0), (.42, .1), (.36, .14)], plain("lm", (.12, .10, .08), .4, .8), parent=ln); lathe([(.30, .14), (.36, .4), (.30, .78)], M("lg", Base_Color=(1, .8, .5), Emission_Color=(1, .55, .18), Emission_Strength=5.0).m, parent=ln); lathe([(.38, .78), (.2, .98), (.001, 1.0)], plain("lm2", (.12, .10, .08), .4, .8), parent=ln); l = bpy.data.lights.new("ln", "POINT"); l.energy = 260; l.color = (1, .55, .2); q = link(bpy.data.objects.new("ln", l), ln); q.location = (0, -.6, 1.0)
    def up(f): w = 2 * math.pi / 30; s = math.sin(f * w); R.pose(eyes="sleep", mouth="off", serious=False, steam=False, nod=.26 + .05 * s, roll=.16 + .03 * s, sq=.012 * s, lid=.14 * max(0, s), lidr=.05 * max(0, s), L=((hx - 1.35, 2.75, 1.35), (.7, -.6, -.2)), R=((hx + 1.45, 2.75, 1.35), (-.7, -.6, -.2)))
    return up


def dish(z=0.0, onions=14):
    plate((0, 1.7, z)); shreds((0, 1.7, z + .10)); m = m_redonion(); rng = random.Random(12); S = []
    for i in range(onions): r = rng.uniform(.18, .34); o = sliver(m, r, rng.uniform(2.8, 4.2), .05, .035); a = rng.uniform(0, 6.28); q = .34 * rng.random() ** .5; o.location = (q * math.cos(a), 1.7 + q * math.sin(a), z + .74 - .30 * q + .035 * (i % 5)); o.rotation_euler = (rng.gauss(0, .45), rng.gauss(0, .45), a); o["p"] = tuple(o.location); S.append(o)
    lf = m_leaf((.14, .32, .06))
    for i in range(3): a = i * 2.1 + .4; o = grid(lambda u, v: ((v - .5) * .34 * math.sin(math.pi * (u * .94 + .03)) ** .7 * (1 + .25 * abs(math.sin(u * 9))), u * .38, .05 * math.sin(u * 3)), 12, 6, lf, "cil"); o.location = (.16 * math.cos(a), 1.7 + .16 * math.sin(a), z + .80); o.rotation_euler = (.45, 0, a); S.append(o); o["p"] = tuple(o.location)
    return S


def spot(): area((-1.8, 2.6, 6.5), (0, 1.7, .3), .9, 330, (1, .90, .76)); area((3.5, 4.5, 3), (0, 1.7, .4), 1.2, 110, (1, .62, .32))


def s_place():  # 盛り付け
    kitchen(mood="serious"); S = dish(); spot(); R = Robot((0, 6.3, .35)); cam((-.5, -6.0, 2.75), (0, 3.6, 1.75), 41, 2.4, (0, 1.6, .6)); smoke((0, 1.8, .7), .7, 2.4, seed=6, power=.6, col=(1, .93, .85), alpha=.16); st = plain("twz", (.75, .75, .73), .2, 1.0); tz = empty("tz")
    for s in (-1, 1): tube([(s * .03, 0, 0), (s * .16, .55, .95), (0, 1.15, 2.0)], [.022, .045, .05], st, tz)
    last = S[8]; p0 = Vector(last["p"])
    def up(f):
        for i, o in enumerate(S): o.hide_render = i > 8 and i < 14 or i >= 14
        t = sm(lin(f, 4, 52)); rel = f >= 58; dz = 1.5 * (1 - t); last.location = p0 + Vector((0, 0, dz)); up_ = 1.2 * sm(lin(f, 60, 74)); tp = p0 + Vector((.05, .05, .02 + dz + up_)); tz.location = tp; tz.scale = (1 + (.5 if rel else 0), 1, 1); tz.rotation_euler = (0, .80, 0); h = tp + Vector((1.42, 1.35, 1.42)); R.pose(eyes="serious", mouth="flat", serious=True, steam=False, nod=.24, z=.015 * math.sin(f * .2), R=(tuple(h), (-.6, -.6, -.55)), L=((-1.9, 4.0, .75), (.3, -.8, -.4)))
    return up


def s_finish():  # 仕上げの寄り
    kitchen(mood="serious"); S = dish(); spot(); cam((1.5, -2.7, 1.75), (0, 1.75, .55), 47, 2.8, (0, 1.35, .6)); smoke((0, 1.9, .7), .8, 2.6, seed=6, power=.6, col=(1, .93, .85), alpha=.12); R = Robot((-.75, 7.4, -1.25)); rng = random.Random(3); wt = plain("salt", (.95, .95, .95), .3); D = [box("s", (.022,) * 3, (rng.gauss(0, .4), 1.7 + rng.gauss(0, .35), 0), wt) for _ in range(90)]; Z = [rng.uniform(0, 1) for _ in D]
    def up(f):
        for i, o in enumerate(S): k = f - (i - 9) * 4 - 6; o.location = Vector(o["p"]) + Vector((0, 0, max(0, -k) * .16 if i > 8 else 0)); o.hide_render = i > 8 and k < -14
        for o, z in zip(D, Z): k = f - 34 - z * 30; r = math.hypot(o.location.x, o.location.y - 1.7); g = .72 - .55 * r * r; o.location.z = -9 if k < -12 else g + max(0, -k) * .2
        R.pose(eyes="serious", mouth="flat", serious=True, steam=False, nod=.10, L=((-2.4, 5.2, .75), (.3, -.8, -.4)), R=((1.0, 5.2, .75), (-.3, -.8, -.4)))
    return up


def s_quiz():
    kitchen(); S = dish(); R = Robot(); cam(*CM); smoke((0, 1.8, .7), .7, 2.2, seed=6, power=.7, col=(1, 1, 1), alpha=.12)
    def up(f): r = sm(lin(f, 12, 24)) - 2 * sm(lin(f, 40, 52)); R.pose(eyes="open", mouth="smile", roll=.2 * r, z=bob(f), blink=blink(f, 10, 34, 60), look=(.05 * r, .03), nod=.06, lid=.1 * abs(math.sin(f * .3)), L=((-1.7, 4.3, .8 + .6 * max(0, -r)), (.5, -.7, .3)), R=((1.7, 4.3, .8 + .6 * max(0, r)), (-.5, -.7, .3)))
    return up


def s_tada():
    kitchen(); S = dish(); R = Robot(); cam(*CM); rng = random.Random(7); C_ = [plain("cf", c, .5) for c in ((.80, .08, .05), (.95, .62, .08), (.12, .45, .40), (.92, .88, .80))]; D = []
    for i in range(110): o = box("cf", (.16, .10, .01), (0, 0, 0), C_[i % 4]); o["x"], o["y"], o["v"], o["a"], o["b"] = rng.uniform(-3.6, 3.6), rng.uniform(2.6, 7.5), rng.uniform(.10, .30), rng.uniform(0, 6), rng.uniform(-.08, .08); D.append(o)
    def up(f):
        for o in D: k = max(0, f - 3); o.location = (o["x"] * (.35 + .65 * lin(k, 0, 12)) + .2 * math.sin(k * .2 + o["a"]), o["y"], 2.0 + o["v"] * 34 * (1 - math.exp(-k / 7)) - .045 * k - .0006 * k * k if f >= 3 else -9); o.rotation_euler = (o["a"] + k * .3, k * o["b"] * 4, o["a"])
        j = abs(math.sin(math.pi * lin(f, 0, 16))) + .5 * abs(math.sin(math.pi * lin(f, 18, 30))); a = lin(f, 0, 8); R.pose(eyes="happy", z=.7 * j, lid=1.0 * j + .1, lidr=.15 * math.sin(f * .4), L=((-1.8 - .8 * a, 5.2, 1.0 + 2.6 * a + .7 * j), (0, -.4, .9)), R=((1.8 + .8 * a, 5.2, 1.0 + 2.6 * a + .7 * j), (0, -.4, .9)))
    return up


def s_bye():
    kitchen(); S = dish(); R = Robot(); cam(*CM)
    def up(f): w = math.sin(f * .45); R.pose(eyes="happy" if f % 60 > 34 else "open", roll=.10 * math.sin(f * .225), z=bob(f, .07, .45), lid=.10 * abs(w), blink=blink(f, 20), R=((2.55 + .35 * w, 5.0, 3.2), (.35 * w, -.4, .9)), L=((-1.6, 3.9, .75), (.6, -.7, -.2)))
    return up


# (名前, 始まり, 終わり, 作る関数, 何コマに1回描くか)
SHOTS = [("fridge", 0, 72, s_fridge, 2), ("hello", 72, A("pork"), s_hello, 2), ("pork", A("pork"), A("paste"), s_pork, 2), ("mortar", A("paste"), A("paste", 60), s_mortar, 2), ("paint", A("paste", 60), A("orange"), s_paint, 2), ("orange", A("orange"), A("rub"), s_orange, 2), ("rub", A("rub"), A("switch"), s_rub, 2),
         ("wonder", A("switch"), A("switch", 64), s_wonder, 2), ("awake", A("switch", 70), A("onion"), s_awake, 2), ("chop", A("onion"), A("onion", 44), s_chop, 2), ("pickle", A("onion", 44), A("leaf"), s_pickle, 2), ("wrap", A("leaf"), A("leaf", 70), s_wrap, 2), ("tie", A("leaf", 70), A("pit"), s_tie, 2),
         ("lower", A("pit"), A("pit", 92), s_lower, 2), ("bury", A("pit", 92), A("night"), s_bury, 2), ("night", A("night"), A("night", 30), s_night, 3), ("place", A("plate"), A("plate", 80), s_place, 2), ("finish", A("plate", 80), A("quiz"), s_finish, 2), ("quiz", A("quiz"), A("ans"), s_quiz, 3), ("tada", A("ans"), A("ans", 48), s_tada, 2), ("bye", A("end"), A("end") + 105, s_bye, 3)]


BORDER = dict(hello=(0, 1, .30, .95), pork=(0, 1, .22, 1), mortar=(0, 1, .22, 1), paint=(0, 1, .14, 1), orange=(.1, .95, .18, .92), rub=(0, 1, .20, 1), wonder=(0, 1, .14, .9), pickle=(0, 1, .20, 1), tie=(0, 1, .2, .95), quiz=(0, 1, .18, .9), bye=(.05, 1, .2, .92), wrap=(0, 1, .26, 1), place=(0, 1, .16, .95), finish=(0, 1, .25, 1))  # 左, 右, 下, 上


def setup(sc):
    r = sc.render; r.engine = "CYCLES"; r.resolution_x, r.resolution_y = 1080, 1920; r.resolution_percentage = int(os.environ.get("SC", 60)); c = sc.cycles; c.samples = int(os.environ.get("SPP", 10)); c.use_adaptive_sampling = True; c.adaptive_threshold = .05; c.seed = 1
    c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.denoising_prefilter = "FAST"; c.denoising_quality = "BALANCED"; c.max_bounces = 6; c.diffuse_bounces = 1; c.glossy_bounces = 2; c.transmission_bounces = 6; c.transparent_max_bounces = 24; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 3; c.sample_clamp_direct = 10
    r.use_persistent_data = True; sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; sc.view_settings.exposure = .25; r.image_settings.file_format = "JPEG"; r.image_settings.quality = 95
    if os.environ.get("THREADS"): r.threads_mode = "FIXED"; r.threads = int(os.environ["THREADS"])


def merge(base, p, bx):
    from PIL import Image, ImageDraw, ImageFilter
    a, b = Image.open(base), Image.open(p); w, h = a.size; g = 10; m = Image.new("L", a.size, 0); x0, x1, y0, y1 = bx
    ImageDraw.Draw(m).rectangle((x0 * w + (g if x0 > 0 else -99), (1 - y1) * h + (g if y1 < 1 else -99), x1 * w - (g if x1 < 1 else -99), (1 - y0) * h - (g if y0 > 0 else -99)), fill=255); a.paste(b, (0, 0), m.filter(ImageFilter.GaussianBlur(3))); a.save(p, quality=95)


def run(SHOTS):
    want = sys.argv[1].split(","); out = os.environ.get("OUT", f"{HERE}/out/frames"); os.makedirs(out, exist_ok=True); lim = float(os.environ.get("LIMIT", 1e9)); t00 = time.time()
    for name, f0, f1, fn, step in SHOTS:
        if want != ["all"] and name not in want: continue
        fr = list(range(0, f1 - f0, step * int(os.environ.get("SKIP", 1))))
        if len(sys.argv) > 3: fr = [int((f1 - f0 - 1) * float(u)) // step * step for u in sys.argv[3].split(",")]
        pi, pn = map(int, os.environ.get("PART", "0/1").split("/")); fr = [f for f in fr[pi::pn] if not os.path.exists(f"{out}/{name}_{f:03d}.jpg")]  # 先に分けてから、あるコマを抜く（動かし始める時刻がずれても抜けが出ない）
        if not fr or time.time() - t00 > lim: continue
        t = time.time(); sc = reset(); up = fn(); setup(sc); tb = time.time() - t; n = 0
        bx = BORDER.get(name); base = f"{out}/{name}_000.jpg"
        for f in fr:
            if time.time() - t00 > lim: break
            use = bool(bx) and f > 0 and os.path.exists(base) and len(sys.argv) < 4; r = sc.render; r.use_border = use; r.use_crop_to_border = False
            if use: r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = bx
            up(f); sc.render.filepath = f"{out}/{name}_{f:03d}.tmp.jpg"; bpy.ops.render.render(write_still=True); merge(base, sc.render.filepath, bx) if use else None; os.replace(sc.render.filepath, f"{out}/{name}_{f:03d}.jpg"); n += 1
        print(f"SHOT {name} build {tb:.1f}s {(time.time() - t - tb) / max(1, n):.1f}s/frame x{n}", flush=True)


if __name__ == "__main__": run(SHOTS)
