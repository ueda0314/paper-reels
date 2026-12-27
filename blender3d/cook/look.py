"""見た目決めの静止画。usage: python look.py <tanuki|pot|mitt|food|fridge> ; SC=% SPP= OUT="""
from chars import *


def table():
    board((-1.1, 1.75, 0), rot=.06); stove(3.35, 3.0); pan((3.35, 3.0, .32), 1.5, -.85)
    B = .32; tomato((-2.75, 1.2, B), .46, seed=1); tomato((-3.75, 2.9, 0), .50, (0, 0, .7), seed=2); tomato((-4.0, 1.7, 0), .44, (.25, .2, 0), seed=3)
    for i in range(4): tomato_slice((-1.5 + i * .30, .95 + .02 * i, B + .02 + .02 * i), .43, .085, (.0, -.30 if i else 0, i * .8))
    onion((-2.35, 2.75, B), .5, (.1, .15, 0)); onion_half((-.2, 2.35, B - .0), .5, (-.18, .1, .3)); garlic((.75, 2.6, B), .30, (.1, 0, 0)); eggplant((-.9, .05 - .55, .36), (0, math.radians(90), .12), 2.0)
    knife((.45, 1.35, B + .03), (math.radians(90), 0, 2.2))


def garden(night=False, bare=False):
    """家の庭。土に穴を掘って蒸し焼きにする回などで使う。地面が z=0"""
    HX, HY = -.2, 1.0; hole = lambda x, y: math.hypot((x - HX) / 2.2, (y - HY) / 1.5); rng = np.random.default_rng(3); G = 150; V = []
    def gz(x, y):
        d = hole(x, y); n = .06 * math.sin(x * 9 + math.sin(y * 7)) * math.sin(y * 8 + 1) + .05 * math.sin(x * 21 + y * 13); return -1.25 * (1 - min(1, max(0, (d - .45) / .55)) ** 1.5) + (.30 * math.exp(-((d - 1.22) / .20) ** 2)) + n * (1 if d < 1.6 else 0)
    for i in range(G + 1):
        for j in range(G + 1): x = HX - 4.5 + 9 * j / G; y = HY - 3.6 + 7.2 * i / G; V.append((x, y, gz(x, y) - (.06 if hole(x, y) > 1.55 else 0)))
    k = M("soil", Roughness=.95); a = k.noise(3.5, 8, .7); k.set("Base Color", k.ramp(a, [(.3, (.060, .032, .016)), (.55, (.135, .075, .038)), (.75, (.22, .135, .075))])); k.bump(k.math("ADD", k.noise(7, 8, .75), k.math("MULTIPLY", k.voro(9), .5)), 1.0, .14); mesh("soil", V, [(i * (G + 1) + j, i * (G + 1) + j + 1, (i + 1) * (G + 1) + j + 1, (i + 1) * (G + 1) + j) for i in range(G) for j in range(G)], k.m, True)
    q = random.Random(4)
    for _ in range(110): t = q.uniform(0, 6.28); d = q.uniform(1.02, 1.5); x, y = HX + 2.2 * d * math.cos(t), HY + 1.5 * d * math.sin(t); r = q.uniform(.03, .13); ball((x, y, gz(x, y) + r * .4), (r, r * q.uniform(.7, 1), r * .75), k.m, rot=(0, 0, t), seg=10)
    mg = plain("lw", (.10, .19, .035), .95); S = 60; lw = mesh("lawn", [(-14 + 28 * j / S, -6 + 24 * i / S, 0) for i in range(S + 1) for j in range(S + 1)], [(i * (S + 1) + j, i * (S + 1) + j + 1, (i + 1) * (S + 1) + j + 1, (i + 1) * (S + 1) + j) for i in range(S) for j in range(S) if hole(-14 + 28 * (j + .5) / S, -6 + 24 * (i + .5) / S) > 1.62], mg)
    fur(lw, 260000, .38, lambda P, N: np.array([.17, .34, .05]) * (1 + .35 * np.sin(P[:, :1] * 1.3) * np.sin(P[:, 1:2] * 1.7)) + rng.uniform(0, .07, (len(P), 1)) * np.array([1, .8, .1]), comb=(.1, 0, .2), rad=.016, seed=9, skip=lambda P: np.hypot((P[:, 0] - HX) / 2.2, (P[:, 1] - HY) / 1.5) < 1.56)
    # バナナの葉の包み
    lf = M("bl"); sx = lf.n("ShaderNodeSeparateXYZ"); lf.put(sx, 0, lf.co); vn = lf.math("ABSOLUTE", lf.math("SINE", lf.math("ADD", lf.math("MULTIPLY", sx.outputs[0], 26.0), lf.math("MULTIPLY", sx.outputs[1], 8.0)))); lf.set("Base Color", lf.mix(vn, (.09, .22, .035), (.20, .38, .07))); lf.set("Roughness", .32); lf.set("Coat Weight", .3); lf.bump(vn, .5, .03)
    b = box("parcel", (1.9, 1.25, .62), (HX, HY - .05, -.62), lf.m, .2, seg=6); b.rotation_euler = (.10, 0, .12); b.location.z += .95 if night else 0; tw = plain("tw", (.62, .47, .27), .9)
    for x in (-.5, .5): box("tw", (.09, 1.33, .70), (x, 0, 0), tw, .04, b)
    box("tw", (1.98, .09, .70), (0, 0, 0), tw, .04, b)
    for i, (x, y, r) in enumerate(((-1.35, .1, .6), (1.3, .5, -.5), (.2, -1.0, .1))):
        o = mesh("bleaf", [(u * 1.5, w * .42 * math.sin(math.pi * min(1, max(0, (u + 1) / 2 * .96 + .02))) ** .5, .10 * math.sin(u * 3) - .10 * abs(w)) for u in np.linspace(-1, 1, 20) for w in np.linspace(-1, 1, 7)], [(a * 7 + c, a * 7 + c + 1, (a + 1) * 7 + c + 1, (a + 1) * 7 + c) for a in range(19) for c in range(6)], lf.m, True); o.location = (HX + x, HY + y, -.42 + (.12 if i == 2 else 0)); o.rotation_euler = (.2, .1, r)
    # 家（キッチンと同じ色）と庭木
    wl = plain("hw", (.86, .76, .60), .85); gd = plain("gd", (.30, .50, .43), .3, Coat_Weight=.4); tr = plain("tr", (.90, .87, .80), .5); wd = m_oak(.8); box("house", (15, 6, 13), (-7.5, 17, 6.3), wl); rf = plain("rf", (.55, .16, .07), .7)
    for i in range(12): box("roof", (17, 1.0, .35), (-7.5, 12.6 + i * .8, 12.6 + i * .5), rf, .1).rotation_euler.x = .55
    box("dr", (3.3, .3, 7.4), (-3.4, 13.95, 3.7), tr, .06); box("dr2", (2.8, .3, 6.9), (-3.4, 13.8, 3.55), gd, .08); box("dg", (1.9, .2, 2.4), (-3.4, 13.68, 5.2), M("lit", Base_Color=(.1, .08, .05), Emission_Color=(1, .70, .36), Emission_Strength=1.3).m, .04); ball((-2.4, 13.5, 3.3), .15, plain("bn", (.78, .52, .2), .25, 1.0)); box("step", (4.2, 1.8, .5), (-3.4, 13.2, .2), plain("stp", (.55, .52, .47), .8), .08)
    box("win", (4.2, .3, 3.4), (-9.6, 13.95, 5.4), tr, .06); box("wing", (3.7, .2, 2.9), (-9.6, 13.78, 5.4), bpy.data.materials["lit"], .03)
    for i in range(7): foliage((2.6 + i * 3.4, 17 + .4 * (i % 2), 1.4), (2.4, 1.6, 2.4), 3000, i + 1, (.08, .20, .035), .42)
    foliage((5.6, 14, 9.6), (4.2, 3.4, 3.4), 9000, 11, (.13, .31, .05), .48); tube([(5.6, 14, -.2), (5.4, 14, 3.5), (5.6, 14, 8.5)], [.55, .38, .28], plain("trunk", (.17, .10, .055), .9))
    for i, (x, y) in enumerate(((3.4, 10.5), (4.6, 10.2), (5.8, 10.6))): lathe([(.001, 0), (.45, 0), (.6, .95), (.66, .95), (.66, 1.12), (.55, 1.12), (.5, .9), (.001, .9)], plain("tc", (.62, .25, .12), .8), (x, y, 0)); foliage((x, y, 1.6), (.7, .6, .7), 500, 20 + i, ((.12, .30, .05), (.20, .34, .08), (.09, .24, .07))[i], .22)
    if night:  # 夜の庭: 穴の中の焼けた石が下から照らす
        q = random.Random(8); hot = M("hot", Roughness=.9); cr = hot.math("ADD", hot.noise(2.6, 6, .7), 0.0); hot.set("Base Color", (.03, .025, .022)); hot.set("Emission Color", hot.ramp(cr, [(.45, (.9, .05, .003)), (.7, (1, .36, .05))])); hot.set("Emission Strength", hot.ramp(cr, [(.44, 0.0), (.62, 1.0)])); ms = hot.math("MULTIPLY", hot.b.inputs["Emission Strength"].links[0].from_socket, 3.2); hot.set("Emission Strength", ms)
        for i in range(46): t = q.uniform(0, 6.28); d = q.uniform(0, .72); r = q.uniform(.17, .33); ball((HX + 2.2 * d * math.cos(t), HY + 1.5 * d * math.sin(t), -1.12 + .18 * d + r * .4), (r, r * q.uniform(.7, 1), r * .72), hot.m, rot=(q.uniform(-.3, .3), q.uniform(-.3, .3), t), seg=18)
        l = bpy.data.lights.new("ember", "POINT"); l.energy = 1500; l.color = (1, .36, .08); l.shadow_soft_size = .9; o = link(bpy.data.objects.new("ember", l)); o.location = (HX, HY - .9, .1)
        sp = M("spark", Base_Color=(0, 0, 0), Emission_Color=(1, .42, .08), Emission_Strength=14.0).m
        for i in range(70): r = q.uniform(.010, .026); ball((HX + q.gauss(0, 1.5), HY + q.uniform(-1, 2), q.uniform(-.3, 7)), (r, r, r * 2), sp, seg=8)
        mesh("nsky", [(-90, 75, -20), (90, 75, -20), (90, 75, 90), (-90, 75, 90)], [(0, 1, 2, 3)], M("nsky", Base_Color=(0, 0, 0), Emission_Color=(.022, .045, .13), Emission_Strength=1.0).m)
        area((-8, 12, 13), (0, 4, 2), 3, 900, (.40, .56, 1)); world((.10, .16, .36), .16)
        if bare: return dict(parcel=b, ember=o, hot=hot, soil=k.m, hole=(HX, HY), gz=gz)
        A = [(-1, 0, (-1.25, -3.55, .15), (.75, -.5, -.3)), (1, 0, (1.25, -3.55, .15), (-.75, -.5, -.3)), (-1, 1, (-2.7, -1.3, 2.9), (0, -.4, .9)), (1, 1, (2.7, -1.3, 2.9), (0, -.4, .9))]
        pot((-.15, 4.75, .55), 0, True, A[:2]); smoke((HX, HY + .4, -.5), 1.6, 5.0, seed=5, power=.4, col=(1, .5, .25), alpha=.10); c = camera(36, 3.5); look(c, (.1, -8.2, 5.0), (0, 4.0, 2.1)); c.data.dof.focus_distance = 11.6; return
    sky(75, 0, 1.35); sun((math.radians(48), 0, math.radians(-38)), 4.6, (1, .90, .74), .02); area((-7, -8, 9), (0, 3, 1), 7, 420, (1, .95, .88)); world((.55, .72, 1), .55)
    e = tanuki((.1, 4.6, 1.95), 0, .85, hands=((-1.0, -2.3, .55), (1.05, -2.2, 1.35)), tool=None)
    for s in (-1, 1): ft = blob([(s * .95, -1.35, -1.75, .52, .75, .38)], .05, 2, plain("ft", (.04, .025, .018), .9), e); fur(ft, 9000, .16, lambda P, N: np.tile([.055, .032, .02], (len(P), 1)), comb=(0, -.3, -.2), seed=8)
    q = link(bpy.data.objects.new("shovel", None), e); st = m_steel(); tube([(0, 0, 0), (0, 0, 4.6)], .11, m_oak(1.05), q); tube([(-.4, 0, 4.75), (0, 0, 4.6), (.4, 0, 4.75)], .1, m_oak(1.05), q); bl = mesh("bl", [(u * .55 * (1 if v < .55 else math.cos((v - .55) / .45 * 1.45) ** .6), -.12 * (1 - u * u) + .02, -v * 1.35 + .1) for v in np.linspace(0, 1, 16) for u in np.linspace(-1, 1, 11)], [(a * 11 + c, a * 11 + c + 1, (a + 1) * 11 + c + 1, (a + 1) * 11 + c) for a in range(15) for c in range(10)], st, True, q); bl.modifiers.new("s", "SOLIDIFY").thickness = .05
    q.location = (-1.95, -2.55, -1.15); q.rotation_euler = (0, .80, 0)
    c = camera(38, 4.5); p, t = (.1, -8.6, 6.6), (0, 4.0, 2.0); look(c, p, t); c.data.dof.focus_distance = 12.0


def serious():
    """本気モード: 暗い部屋、下からの炎、低いカメラ、宙を舞う食材"""
    kitchen(mood="serious"); stove(2.2, 3.2); px = pan((2.15, 3.1, .85), 1.5, math.radians(163), False); px.rotation_euler.x = .10
    fire((2.4, 3.3, 1.05), 1.0, 4.3, 9, 3, 6.5); tanuki((-.75, 7.0, .55), .10, 1.0, serious=True, hands=((-1.5, -2.6, .5), (.10, -3.35, 1.0)), tool=None)
    for i, (x, y, z, r) in enumerate(((1.25, 2.2, 3.5, .40), (2.9, 2.3, 4.6, .40), (2.0, 2.0, 5.6, .38), (1.1, 2.4, 6.2, .34))): tomato_slice((x, y, z), r, .09, (1.1 + i, .5 * i, i))
    board((-3.0, 1.7, 0), (3.4, 2.8, .32), .1); tomato((-2.6, 1.5, .32), .46, seed=1); tomato((-3.4, 2.2, .32), .46, seed=2)
    c = camera(37, 2.8); p, t = (-.6, -8.6, 2.1), (.35, 6.0, 2.75); look(c, p, t, -.05); c.data.dof.focus_distance = 13.4


def plating():
    """本気モード: 盛り付けの寄り。皿だけに光を当て、奥でキャラクターが見つめる"""
    kitchen(mood="serious"); w = plain("china", (.86, .86, .84), .10, Coat_Weight=.8); lathe([(.001, 0), (1.2, 0), (1.35, .05), (1.9, .30), (2.25, .36), (2.27, .40), (1.9, .37), (1.3, .13), (1.2, .10), (.001, .10)], w, (0, 1.6, 0))
    sc = M("sauce", Base_Color=(.55, .035, .008), Roughness=.08, Coat_Weight=1.0, Subsurface_Weight=.2, Subsurface_Scale=.05); sc.bump(sc.noise(7, 4), .15, .02); N = 40; V = []
    for i in range(N + 1):
        v = i / N; a = 2.6 + v * 3.3; wd = .26 * (1 - v) ** .6 + .015
        for j in range(9): u = j / 4 - 1; r = 1.0 + u * wd; V.append((r * math.cos(a), 1.6 + r * math.sin(a), .105 + .05 * (1 - u * u) * (1 - .6 * v)))
    mesh("sauce", V, [(i * 9 + j, i * 9 + j + 1, (i + 1) * 9 + j + 1, (i + 1) * 9 + j) for i in range(N) for j in range(8)], sc.m, True)
    for i in range(6): d = 5.95 + i * .11; ball((1.0 * math.cos(d) + .02 * i, 1.6 + 1.0 * math.sin(d), .11), (.065 - .008 * i,) * 2 + (.04,), sc.m, seg=20)
    for i in range(4): tomato_slice((.02 * math.sin(i * 2), 1.72 + .03 * math.cos(i * 3), .11 + i * .115), .50 - .03 * i, .10, (.05 * math.sin(i), .06 * math.cos(i * 2), i * .9))
    lf = m_leaf((.12, .32, .05))
    for i, (x, y, r, tl) in enumerate(((0, 1.70, .3, .5), (.10, 1.80, 2.2, .6), (-.12, 1.76, 4.1, .55))):
        o = mesh("basil", [(u * .16 * math.sin(math.pi * (v * .97 + .015)) ** .7, v * .46, .07 * math.sin(v * 3) - .05 * u * u) for v in np.linspace(0, 1, 14) for u in np.linspace(-1, 1, 7)], [(a * 7 + c, a * 7 + c + 1, (a + 1) * 7 + c + 1, (a + 1) * 7 + c) for a in range(13) for c in range(6)], lf, True); o.location = (x, y, .57); o.rotation_euler = (tl, 0, r)
    st = plain("twz", (.75, .75, .73), .2, 1.0)  # 盛り付け用のピンセット
    for s in (-1, 1): tube([(.10 + s * .03, 1.72, .90), (.75 + s * .13, 2.5, 1.55), (1.35, 3.2, 2.15)], [.022, .045, .05], st)
    tanuki((-.15, 5.7, .35), 0, 1.0, serious=True, hands=((-1.75, -2.3, .30), (1.5, -2.4, 1.85)), tool=None); area((-1.6, 2.6, 6.5), (0, 1.6, 0), .9, 260, (1, .88, .72)); area((3.5, 4.5, 3), (0, 1.6, .2), 1.2, 90, (1, .62, .32))
    c = camera(42, 2.4); p, t = (-.5, -5.6, 2.55), (.0, 3.4, 1.75); look(c, p, t); c.data.dof.focus_distance = 7.2


def hold(kind, loc, rot):
    """手に持つ道具"""
    if kind == "knife": o = knife(loc, rot); o.scale = (1.0,) * 3; return o
    e = link(bpy.data.objects.new(kind, None)); st = plain("tst", (.75, .75, .73), .2, 1.0)
    if kind == "ladle": tube([(0, 0, -.6), (0, 0, 2.2)], .06, st, e); lathe([(.001, -.30), (.22, -.24), (.36, -.06), (.40, .08), (.37, .08), (.33, -.05), (.2, -.2), (.001, -.26)], st, (0, -.38, 2.3), e)
    if kind == "whisk":
        tube([(0, 0, -.7), (0, 0, .7)], .11, m_oak(1.05), e)
        for i in range(6): a = i * math.pi / 6; c, q = math.cos(a), math.sin(a); tube([(0, 0, .7), (c * .34, q * .34, 1.7), (0, 0, 2.3), (-c * .34, -q * .34, 1.7), (0, 0, .7)], .018, st, e)
    e.location = loc; e.rotation_euler = rot; return e


def pot_kitchen():
    """ふだん: 首にバンダナ。食材を前に"""
    kitchen(); table(); pot((.1, 7.0, .35)); spatula(None, (1.85, 4.28, 1.45), (.15, .22, 0)); c = camera(40, 3.5); look(c, (-.2, -10.6, 5.4), (-.30, 6.0, 1.35)); c.data.dof.focus_distance = 15.4


def pot_serious():
    """本気モード: 腕が4本になり、目が光り、取っ手から湯気"""
    kitchen(mood="serious"); board((-1.6, 1.8, 0), (4.4, 2.8, .32), .05); stove(2.8, 3.2); pan((2.85, 3.1, .5), 1.4, math.radians(170), False); fire((2.95, 3.3, .7), .95, 3.9, 9, 3, 6.0)
    P = (-.45, 6.9, .45); A = [(-1, 0, (-2.05, -3.2, .95), (.2, -.8, -.5)), (1, 0, (1.75, -3.0, .85), (.6, -.8, -.1)), (-1, 1, (-2.75, -1.6, 2.6), (0, -.5, .9)), (1, 1, (2.65, -1.4, 3.0), (0, -.5, .9))]; pot(P, .04, True, A, .12)
    hold("knife", (-2.05, 3.0, .75), (.0, .30, -.50)); hold("whisk", (-3.2, 4.95, 3.75), (.25, -.30, 0)); hold("ladle", (2.2, 5.1, 4.0), (.2, .30, 0))
    k = M("redon", Roughness=.2, Coat_Weight=.4, Subsurface_Weight=.2, Subsurface_Scale=.05); rr = k.n("ShaderNodeSeparateXYZ"); k.put(rr, 0, k.co); k.set("Base Color", k.mix(k.ramp(k.math("ADD", rr.outputs[2], .5), [(.44, 0.0), (.56, 1.0)]), (.80, .62, .74), (.40, .035, .17)))
    q = random.Random(5)
    for i in range(26):  # 紫玉ねぎの薄切りが舞う
        r = q.uniform(.2, .42); a0 = q.uniform(0, 6); n = 22; pts = [(r * math.cos(a0 + 3.6 * j / n), r * math.sin(a0 + 3.6 * j / n), 0) for j in range(n + 1)]; V = []
        for x, y, z in pts: f = 1 + .07 / r; V += [(x, y, -.05), (x * f, y * f, -.05), (x * f, y * f, .05), (x, y, .05)]
        o = mesh("ro", V, [(4 * j + c, 4 * j + (c + 1) % 4, 4 * j + 4 + (c + 1) % 4, 4 * j + 4 + c) for j in range(n) for c in range(4)], k.m, True); fly = i > 12
        o.location = (-1.1 + q.gauss(0, .9), 2.2 + q.gauss(0, .4), q.uniform(.75, 1.75)) if fly else (-1.0 + q.gauss(0, .45), 1.7 + q.gauss(0, .35), .40 + .05 * (i % 4)); o.rotation_euler = (q.uniform(0, 3), q.uniform(0, 3), 0) if fly else (q.uniform(-.25, .25), q.uniform(-.25, .25), 0)
    c = camera(35, 2.8); look(c, (-.5, -8.8, 2.3), (-.05, 6.0, 3.0), -.03); c.data.dof.focus_distance = 13.3


def pot_pit(): garden(True)


def shot(kind):
    if kind in ("pot_kitchen", "pot_serious", "pot_pit", "garden", "serious", "plating"): return globals()[kind]()
    if kind == "fridge":
        kitchen(105); z = FLOOR; f = (-4.6, 13.0)
        R = lambda lv: z + lv + .05
        for i, (dx, r) in enumerate(((-2.1, .52), (-1.0, .55), (-1.55, .5))): tomato((f[0] + dx, f[1] - 1.5 + (i == 2) * 1.0, R(11.3)), r, seed=i)
        eggplant((f[0] + .4, f[1] - 1.7, R(11.3) + .36), (0, math.radians(90), .25), 2.0); eggplant((f[0] + .3, f[1] - .8, R(11.3) + .36), (0, math.radians(90), .1), 2.0)
        for i, dx in enumerate((-2.0, -.9, .2)): onion((f[0] + dx, f[1] - 1.4 + .2 * (i % 2), R(8.0)), .53, (.1, .1 * i, i))
        for i, dx in enumerate((1.4, 2.1)): garlic((f[0] + dx, f[1] - 1.5, R(8.0)), .33, (.1, 0, i))
        gm = M("milk", Base_Color=(.90, .89, .84), Roughness=.15, Coat_Weight=.6).m
        for dx, c in ((-2.0, gm), (-.9, plain("sc", (.60, .04, .02), .2, Coat_Weight=.5)), (.4, plain("pk", (.10, .20, .06), .25, Coat_Weight=.5))): lathe([(.001, 0), (.46, 0), (.48, .08), (.48, 1.2), (.4, 1.45), (.28, 1.6), (.28, 1.85), (.001, 1.85)], c, (f[0] + dx, f[1] - 1.2, R(14.4) - .0)).scale = (1, 1, .8); lathe([(.31, 1.45), (.31, 1.66), (.001, 1.66)], plain("lid", (.75, .55, .2), .25, 1.0), (f[0] + dx, f[1] - 1.2, R(14.4)))
        tanuki((-.6, 8.4, .0), -.35, .8); c = camera(33, 4); p, t = (-1.0, -6.0, 5.2), (-3.0, 11.2, 1.9); look(c, p, t); c.data.dof.focus_distance = 14.5; return
    kitchen(); table()
    if kind == "food": c = camera(50, 6.5); p, t = (-1.05, -5.2, 5.6), (-1.35, .75, .1); look(c, p, t); c.data.dof.focus_distance = (Vector(t) - Vector(p)).length; return
    {"tanuki": tanuki, "pot": pot, "mitt": mitt}[kind]((.1, 7.0, .35)); c = camera(40, 3.5); p, t = (-.2, -10.6, 5.4), (-.30, 6.0, 1.35); look(c, p, t); c.data.dof.focus_distance = 15.4


def setup(sc):
    r = sc.render; r.engine = "CYCLES"; r.resolution_x, r.resolution_y = 1080, 1920; r.resolution_percentage = int(os.environ.get("SC", 100)); c = sc.cycles; c.samples = int(os.environ.get("SPP", 48)); c.use_adaptive_sampling = True; c.adaptive_threshold = .03
    c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.max_bounces = 7; c.diffuse_bounces = 2; c.glossy_bounces = 3; c.transmission_bounces = 6; c.transparent_max_bounces = 40; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4; c.sample_clamp_direct = 12
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; sc.view_settings.exposure = float(os.environ.get("EXP", .2)); r.image_settings.file_format = "JPEG"; r.image_settings.quality = 94


if __name__ == "__main__":
    import time
    out = os.environ.get("OUT", "/tmp/look"); os.makedirs(out, exist_ok=True)
    for kind in sys.argv[1].split(","):
        t = time.time(); sc = reset(); shot(kind); setup(sc); sc.render.filepath = f"{out}/{kind}.jpg"; tb = time.time() - t; bpy.ops.render.render(write_still=True); print(f"SHOT {kind} build {tb:.0f}s total {time.time() - t:.0f}s", flush=True)
