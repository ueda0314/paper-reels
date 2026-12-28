"""2版の追加カット。冷蔵庫から毎回取り出す場面と、本気モードの寄りのカット。使い方は scene.py と同じ（同じ out/frames に書く）。
本気モードはカメラも動かす（手持ち風）。1拍=15コマに合わせてカットの長さを決めている。"""
from scene import *
import scene as S1
from lib import *

ORDER = ["pork", "seed", "orange", "garlic", "onion", "leaf"]  # 冷蔵庫から出す順番。出したものは次から棚にない
FX, FY = -4.6, 13.0
OFF = dict(pork=.42, seed=.40, orange=.36, garlic=.36, onion=.62)  # つかむ手の高さ
SIDE = "leaf"  # 暗い冷蔵庫で、反対の手でいっしょに取り出すもの


def hh(f, a=1.0, s=0):
    """手持ちカメラのゆれ"""
    return Vector((math.sin(f * .13 + s) + .5 * math.sin(f * .31 + 2 * s), .4 * math.sin(f * .11 + s), .8 * math.sin(f * .17 + 1 + s) + .4 * math.sin(f * .37 + s))) * .035 * a


class Cam:
    def __init__(self, lens, fstop): self.c = camera(lens, fstop)
    def set(self, p, t, focus, roll=0.0): look(self.c, p, t, roll); self.c.data.dof.focus_distance = max(.1, (Vector(focus) - Vector(p)).length)


def seedbowl(loc, s=1.0):
    e = empty("seedbowl", None, loc); lathe([(.001, 0), (.20, 0), (.24, .04), (.40, .26), (.42, .30), (.39, .29), (.22, .08), (.001, .07)], plain("bw", (.86, .86, .82), .12, Coat_Weight=.8), parent=e); sd = M("seed", Base_Color=(.50, .030, .010), Roughness=.6); sd.bump(sd.noise(16, 3), .4, .02); rng = random.Random(4)
    for i in range(190): a = rng.uniform(0, 6.28); q = .34 * rng.random() ** .5; ball((q * math.cos(a), q * math.sin(a), .25 + .13 * (1 - (q / .36) ** 2) * rng.uniform(.5, 1)), (.048, .036, .036), sd.m, e, rot=(rng.random() * 3, rng.random() * 3, 0), seg=8)
    e.scale = (s,) * 3; return e


def leafroll(loc):
    e = empty("leafroll", None, loc); b = lathe([(.001, -1.35), (.17, -1.35), (.20, -1.2), (.21, 0), (.20, 1.2), (.17, 1.35), (.001, 1.35)], m_banana(), parent=e, wob=lambda a, r, z: (r * (1 + .06 * math.sin(3 * a + z)), z)); b.rotation_euler = (0, math.pi / 2, 0); tw = plain("twl", (.64, .49, .29), .9)
    for x in (-.5, .5): lathe([(.225, -.03), (.235, 0), (.225, .03)], tw, parent=e).matrix_local = Matrix.Translation((x, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, "Y")
    return e


def inside(dark=False):
    """冷蔵庫の中。食材を並べて返す"""
    kitchen(.01, mood="serious" if dark else "day"); box("fw", (60, .4, 40), (0, -16, 4), plain("fw", (.62, .50, .36) if not dark else (.03, .028, .026), .9))
    if dark:
        for o in bpy.data.objects:
            if o.type == "LIGHT": o.data.energy *= .35
        for x, z, c in ((-9.5, 5.5, (1, .5, .16)), (-1.0, 6.8, (1, .55, .2)), (1.4, 4.6, (1, .42, .12)), (-7.6, 7.6, (1, .6, .25))): ball((x, -14, z), .22, M("bk", Base_Color=(0, 0, 0), Emission_Color=c, Emission_Strength=14.0).m, seg=12)
        area((-1, 1, 8), (FX, 7, 3), 2, 380, (1, .55, .25)).visible_camera = False
    else: area((-2, -6, 9), (FX, -16, 3), 5, 900, (1, .82, .6)).visible_camera = False
    q1 = area((FX, 10.6, 5.2), (FX, 6, 2.6), 2.4, 300 if not dark else 230, (1, .97, .92) if not dark else (.86, .94, 1)); q2 = area((FX, 15.2, 5.4), (FX, 12.4, 2.6), 1.8, 260 if not dark else 210, (1, .96, .90))
    for q in (q1, q2): q.visible_camera = q.visible_glossy = False
    z = FLOOR + 11.36; box("tray", (5.4, 2.7, .10), (FX, FY - .95, z + .05), m_oak(), .04); z += .10
    I = dict(pork=[pork((FX + .26, FY - 1.0, z + .19), .46, .2)[0]], orange=[citrus(.33, False, (FX + 1.5, FY - 1.7, z + .32)), citrus(.33, False, (FX + 1.02, FY - .9, z + .32))], garlic=[garlic((FX - .30, FY - .55, z), .19)], onion=[onion_red((FX - .82, FY - .9, z), .34)], seed=[seedbowl((FX + .52, FY - .20, z), .62)], leaf=[leafroll((FX - .35, FY - 1.95, z + .21))])
    for dx, c in ((-2.3, (.62, .05, .02)), (2.6, (.85, .82, .72))): b = bottle(plain("bt", c, .15, Coat_Weight=.6)); b.location = (FX + dx, FY + .7, z); b.scale = (.95,) * 3
    return I


def hide(I, names):
    for n in names:
        for o in I[n]:
            for c in [o] + list(o.children_recursive): c.hide_render = True


def arm_to(R, n, p, d, bend=.9):
    """冷蔵庫のほうを向いた（180度回った）体の腕を、世界座標の p へ伸ばす"""
    G = R.arm[n]; q = Vector(p) - R.e.location; h = Vector((-q.x, -q.y, q.z)); a = G.a; m = (a + h) / 2; b = Vector((m.x + G.s * bend, m.y, m.z - .35)); G.p.set(a, b, h); G.b.location = a * .25 + b * .5 + h * .25; G.h.location = h; G.h.rotation_mode = "QUATERNION"; G.h.rotation_quaternion = Vector((-d[0], -d[1], d[2])).to_track_quat("-Y", "Z")


def s_hook2():
    I = inside(); R = Robot((FX, 7.0, .85)); h = bpy.data.objects["hinge"]; cam((FX, 15.3, 3.75), (FX, 7.0, 3.55), 27, 5.6, (FX, 8.0, 3))
    def up(f):
        o = 1 - (1 - lin(f, 0, 18)) ** 2.4; h.rotation_euler.z = -math.radians(14 + 98 * o + 4 * math.sin(f * .5) * math.exp(-max(0, f - 18) / 8) * (f > 18)); t = sm(lin(f, 34, 44)) - 2 * sm(lin(f, 50, 60)); p = sm(lin(f, 12, 26))
        R.pose(eyes="wide" if f > 20 else "open", mouth="o" if 20 < f < 34 else "smile", z=bob(f), nod=.10, roll=.10 * t, look=(-.10 * t, 0), blink=blink(f, 33, 48), lid=.35 * math.exp(-((f - 26) / 5) ** 2)); R.e.rotation_euler.z = math.pi; R.hd.rotation_euler.z = .22 * t
        for n, s in (("L", 1), ("R", -1)): arm_to(R, n, (FX + s * 2.1, 8.5, 1.0 + .35 * p), (0, 1, .3))
    return up


def grab(item, dark=False):
    """扉がひらき、手がのびて、食材をつかんで引き寄せる"""
    def fn():
        I = inside(dark); hide(I, ORDER[:ORDER.index(item)]); R = Robot((FX, 7.7, .95)); h = bpy.data.objects["hinge"]; C = Cam(27, 5.6 if not dark else 2.8); T_ = I[item] + (I[SIDE] if dark else []); P0 = [Vector(o.location) for o in T_]; tgt = P0[-1] if item == "orange" else P0[0]
        if item == "orange": T_ = [I[item][1]]; P0 = [P0[1]]
        side = "R" if tgt.x < FX + .1 else "L"; off = OFF[item]
        def up(f):
            f = f * (1.0 if not dark else .95); o = 1 - (1 - lin(f, 0, 9)) ** 2; h.rotation_euler.z = -math.radians(24 + 88 * o); r = sm(lin(f, 5, 14)); g = sm(lin(f, 17, 31)); g = g * g; rest = Vector((FX + (-2.1 if side == "R" else 2.1), 9.0, 1.2)); up_ = Vector((0, 0, off)); away = Vector(((FX - tgt.x) * .7, -3.1, .55))
            hp = rest.lerp(tgt + up_ + Vector((0, -.42, 0)), r) + away * g + Vector((0, 0, .5 * math.sin(math.pi * r) * (1 - g)))
            for ob, p in zip(T_, P0): ob.location = p + away * g + Vector((0, 0, .25 * math.sin(math.pi * g))) if ob is not I[SIDE][0] or not dark else p
            if dark: gl = sm(lin(f, 22, 34)); I[SIDE][0].location = P0[1] + Vector((.4, -3.0, .5)) * gl
            R.pose(eyes="serious" if dark else ("wide" if f < 15 else "happy"), mouth="flat" if dark else ("o" if f < 15 else "smile"), serious=dark, steam=False, nod=.16 + .08 * r, z=bob(f), roll=.07 * (1 if side == "R" else -1) * r, lid=0 if dark else .3 * math.exp(-((f - 18) / 4) ** 2)); R.e.rotation_euler.z = math.pi; R.hd.rotation_euler.z = (.14 if side == "R" else -.14) * r
            ot = "L" if side == "R" else "R"; arm_to(R, side, hp, (0, .75, -.65))
            if dark: arm_to(R, ot, Vector((FX + 2.0, 9.2, 1.4)).lerp(P0[1] + Vector((.4, -.35, .42)), sm(lin(f, 10, 20))) + Vector((.4, -3.0, .5)) * gl, (0, .75, -.65))
            else: arm_to(R, ot, (FX + (2.2 if side == "R" else -2.2), 8.9, 1.1), (0, 1, .3))
            u = f / 45; d = hh(f, 1.2) if dark else Vector((0, 0, 0)); C.set(Vector((FX + (.5 - .7 * u if dark else 0), 15.3 - (.5 * u if dark else 0), 3.75 if not dark else 3.35)) + d, Vector((FX, 7.0, 3.35)) + d * .5, (FX, 9.3, 3) if not dark else Vector((FX, 12.0, 2)).lerp(Vector((FX, 9.6, 3)), sm(lin(f, 20, 34))))
        return up
    return fn


# ---------- 本気モード ----------
def sday(): S1.day(mood="serious")
def key(loc=(-3, 0, 4), to=(0, 1.8, .4), size=1.2, p=260, col=(1, .86, .7)): return area(loc, to, size, p, col)


def m_eyes():  # 暗闇 → 目が灯る
    sday(); R = Robot(); C = Cam(54, 1.8); L = [o for o in bpy.data.objects if o.type == "LIGHT"]; E = [o.data.energy for o in L]; bl = bpy.data.lights.new("eye", "POINT"); bl.color = (1, .35, .08); bl.shadow_soft_size = .4; q = link(bpy.data.objects.new("eye", bl)); q.location = (0, 3.6, 3.2); q.visible_glossy = False
    def up(f):
        on = f >= 8; k = f - 8
        for o, e in zip(L, E): o.data.energy = e * (.16 if not on else .55)
        bl.energy = 60 + 700 * math.exp(-k / 4) if on else 0; R.pose(eyes="serious" if on else "off", mouth="flat" if on else "off", serious=True, steam=k > 4, nod=.24 * (1 - sm(lin(f, 4, 14))), blink=min(1, .15 + k / 4) if on else 1, lid=.10 * abs(math.sin(f * 1.1)) * (k > 6)); u = sm(f / 30); d = hh(f, .8); C.set(Vector((1.1 - .8 * u, -1.6 + .9 * u, 2.9)) + d, Vector((.32, 5, 3.4)) + d * .4, (.2, 4.9, 3.35), .05 - .05 * u)
    return up


def m_chop():  # 刃先の寄り
    base = s_chop(); C = Cam(62, 1.8)
    def up(f): base(f); u = f / 45; d = hh(f, .9); C.set(Vector((-2.1 + .5 * u, -2.0, 1.55 + .2 * u)) + d, Vector((.25, 1.8, .82)) + d * .5, Vector((.25, 1.55, .8)), -.06)
    return up


def m_face():  # 斜め横から。手元を見つめる
    sday(); R = Robot(); C = Cam(62, 1.7); key((-5, 1, 5), (0, 5, 3), 1.2, 420, (1, .80, .6)); area((4, 9, 6), (0, 6.5, 3.5), 1.5, 380, (1, .45, .16))
    def up(f): c = abs(math.sin(f * math.pi / 7.5)); R.pose(eyes="serious", mouth="flat", serious=True, steam=False, nod=.20 + .02 * c, z=-.05 * c, yaw=-.10, look=(.04, -.05), lid=.05 * c, R=((.3, 4.0, 1.2 + .5 * c), (0, -1, -.1)), L=((1.2, 3.4, 1.2), (-.6, -.7, -.3))); u = f / 30; d = hh(f, 1.4, 2); C.set(Vector((-5.0 + .7 * u, -.6 - .3 * u, 2.7)) + d, Vector((.1, 5.0, 3.05)) + d * .5, Vector((-.9, 5.0, 3.3)), .03)
    return up


def m_pickle():  # ガラスの器に、玉ねぎと酢
    base = s_pickle(); C = Cam(58, 2.0); area((3, 5, 2.5), (0, 1.8, .8), 1.0, 160, (1, .55, .25))
    def up(f): base(f + 8); u = f / 45; d = hh(f, 1.0, 1); C.set(Vector((-1.5 + .9 * u, -3.9, 1.75)) + d, Vector((.05, 1.8, 1.25)) + d * .5, Vector((0, 1.2, 1.0)), .04)
    return up


def m_sear():  # 葉を火であぶる
    kitchen(mood="serious"); stove(0, 2.2); fire((0, 2.2, .25), 1.2, 2.3, 7, 3, 2.6); R = Robot(); C = Cam(48, 2.2); l = bpy.data.lights.new("fl", "POINT"); l.color = (1, .42, .10); l.shadow_soft_size = .5; q = link(bpy.data.objects.new("fl", l)); q.location = (0, 1.6, 1.0); lf = m_banana(); N = 30; o = grid(lambda u, v: (0, 0, 0), N, 12, lf, "sear", thick=.02); rng = random.Random(6); sp = M("spark", Base_Color=(0, 0, 0), Emission_Color=(1, .42, .08), Emission_Strength=14.0).m; Z = [(ball((0, 0, 0), (r := rng.uniform(.010, .022), r, r * 2), sp, seg=6), rng.gauss(0, .9), 2.2 + rng.gauss(0, .5), rng.uniform(0, 4)) for _ in range(40)]
    def up(f):
        l.energy = 520 * (1 + .2 * math.sin(f * .9) + .15 * math.sin(f * 2.3)); x = 1.1 * math.cos(f * .11 + .6); bpy.data.objects["fire"].scale = (1 + .06 * math.sin(f * 1.3), 1, 1 + .16 * math.sin(f * .9)); z = 2.05 + .08 * math.sin(f * .3); V = []
        for i in range(N + 1):
            for j in range(13): u = -1 + 2 * i / N; v = -1 + j / 6; V.append((x + 1.9 * u, 2.1 + .72 * v * (1 - .12 * u * u), z - .30 * (1 - u * u) + .06 * math.sin(u * 7 + f * .25) + .50 * v))
        o.data.vertices.foreach_set("co", np.array(V).reshape(-1)); o.data.update()
        for b, a, y, s in Z: b.location = (a + .2 * math.sin(f * .2 + s * 5), y, .4 + (s + f * .09) % 4.2)
        R.pose(eyes="serious", mouth="flat", serious=True, steam=False, nod=.12, L=((x - 2.0, 2.75, z + .1), (.5, -.8, -.1)), R=((x + 2.0, 2.75, z + .1), (-.5, -.8, -.1))); u = f / 45; d = hh(f, 1.3, 3); C.set(Vector((1.3 - .7 * u, -4.0, 3.3)) + d, Vector((.05, 2.6, 1.95)) + d * .5, Vector((0, 1.6, 1.8)), -.04)
    return up


def m_wrap():  # 葉が左右から閉じるところまで見せる
    base = s_wrap(); C = Cam(44, 2.8)
    def up(f): base(10 + f * .72); u = f / 75; d = hh(f, .9, 4); C.set(Vector((1.5 - 1.1 * u, -4.2, 3.9 - .3 * u)) + d, Vector((0, 2.0, 1.05)) + d * .5, Vector((0, 1.4, 1.0)), .05)
    return up


def m_tie():
    base = s_tie(); C = Cam(66, 1.9)
    def up(f): base(32 + f); u = f / 30; d = hh(f, .8, 5); C.set(Vector((-1.9 + .3 * u, -2.7, 2.1)) + d, Vector((0, 1.85, 1.35)) + d * .5, Vector((0, 1.3, 1.35)), -.05)
    return up


def sparks(): return [(o, *o.location) for o in bpy.data.objects if o.name.startswith("ball") and o.data.materials and o.data.materials[0].name.startswith("spark")]


def m_ember():  # 焼けた石
    G = LK.garden(True, True); (hx, hy) = G["hole"]; G["parcel"].location.z = -9; Z = sparks(); C = Cam(50, 1.8); e0 = G["ember"].data.energy * .30; em = [n for n in G["hot"].b.inputs["Emission Strength"].links[0].from_node.inputs if not n.is_linked]; em[0].default_value = 1.3
    def up(f):
        G["ember"].data.energy = e0 * (1.1 + .3 * math.sin(f * .9) + .15 * math.sin(f * 2.3))
        for i, (o, x, y, z) in enumerate(Z): o.location = (x + .25 * math.sin(f * .1 + i), y, (z + .3 + f * (.07 + .03 * (i % 5))) % 5 - .6)
        bpy.context.scene.view_settings.exposure = -.95
        u = f / 30; d = hh(f, 1.0, 6); C.set(Vector((hx - 1.9 + .8 * u, hy - 3.2, 2.5)) + d, Vector((hx + .1, hy + .1, -.8)) + d * .5, Vector((hx, hy - .2, -.8)), .06)
    return up


def m_lower():  # 低い位置から見上げる
    base = s_lower(); (hx, hy) = (-.2, 1.0); C = Cam(44, 2.0)
    def up(f): base(26 + f * 1.3); u = f / 45; d = hh(f, 1.2, 7); C.set(Vector((hx - 2.3 + .6 * u, hy - 4.4, 1.15)) + d, Vector((hx + .2, 3.4, 1.75 - .5 * u)) + d * .5, Vector((hx, hy, .8)).lerp(Vector((hx, 3.2, 2.8)), sm(lin(f, 22, 34))), .05)
    return up


def m_bury():  # 土がカメラのほうへ飛ぶ
    base = s_bury(); C = Cam(42, 2.2); hx = -.2
    def up(f): base(8 + f * 1.2); u = f / 45; d = hh(f, 2.0, 8); C.set(Vector((hx + 1.7 - .4 * u, -3.4, 1.7)) + d, Vector((hx, 2.2, .75)) + d * .5, Vector((hx, .9, .3)), -.07)
    return up


def m_shred():  # 両手でほぐす
    kitchen(mood="serious"); lf = m_banana(); grid(lambda u, v: (4.4 * (u - .5), 1.7 + 2.9 * (v - .5) * (1 - .25 * (2 * u - 1) ** 2), .03 + .10 * abs(2 * v - 1) ** 2 + .03 * math.sin(u * 9)), 40, 16, lf, "leafbase", thick=.02); shreds((0, 1.7, .10), 1.25, .85, 1300, 5); S1.spot(); H = [shreds((0, 0, 0), .42, .42, 170, 7 + i) for i in (0, 1)]; ST = mesh_strands(); R = Robot((0, 6.3, .35)); C = Cam(50, 2.0); smoke((0, 1.9, .7), 1.2, 3.0, seed=6, power=.7, col=(1, .93, .85), alpha=.26)
    def up(f):
        t = 1 - (1 - lin(f, 2, 30)) ** 2; w = .07 * math.sin(f * .7)
        for s, o in zip((-1, 1), H): p = Vector((s * (.28 + .52 * t), 1.65, .75 + .62 * t + w * .5)); o.location = p - Vector((0, 0, .12)); o.rotation_euler = (0, s * (.4 + .5 * t), 0)
        ST(t, w); h = lambda s: (s * (.60 + .60 * t), 2.35, 1.25 + .60 * t + w * .5); R.pose(eyes="serious", mouth="flat", serious=True, steam=False, nod=.25, z=.05 * t, L=(h(-1), (.45, -.75, -.5)), R=(h(1), (-.45, -.75, -.5))); u = f / 45; d = hh(f, .9, 9); C.set(Vector((-1.2 + .7 * u, -3.0, 2.05)) + d, Vector((0, 1.7, 1.0)) + d * .5, Vector((0, 1.25, .95)), .04)
    return up


def mesh_strands(n=70):
    """左右の手の間でのびる肉のすじ"""
    rng = random.Random(3); m = bpy.data.materials["shred"]; P = [(Pipe(rng.uniform(.012, .034), m, None, 8), rng.gauss(0, .22), rng.gauss(0, .16), rng.uniform(.5, 1.6), rng.uniform(-.2, .2)) for _ in range(n)]
    def st(t, w):
        for p, y, z, br, sl in P: hw = .22 + .48 * t; zz = .72 + .60 * t + z; p.o.hide_render = t > br; p.set((-hw, 1.62 + y, zz + sl), (0, 1.62 + y * .7, zz - .55 * (1 - .5 * t) + w), (hw, 1.62 + y, zz - sl))
    return st


def m_place():
    base = s_place(); C = Cam(74, 1.8)
    def up(f): base(24 + f * 1.25); u = f / 30; d = hh(f, .5, 10); C.set(Vector((-1.6 + .5 * u, -3.2, 1.75)) + d, Vector((.05, 1.7, 1.0)) + d * .5, Vector((0, 1.45, .95)), -.04)
    return up


def m_finish():
    base = s_finish(); C = Cam(50, 2.2)
    def up(f): base(min(69, 12 + f)); u = sm(f / 60); d = hh(f, .5, 11); C.set(Vector((1.9 - 1.0 * u, -3.3 + .7 * u, 1.45 + .35 * u)) + d, Vector((0, 1.75, .72)) + d * .5, Vector((0, 1.3, .7)), .05 - .05 * u)
    return up


# ---------- 4版: 初見でわからなかった所を補うカット ----------
def m_hole():  # 庭と穴の引き。ここが庭で、地面に穴があることを見せる
    base = s_lower(); G = (-.2, 1.0); C = Cam(30, 5.6); em = [n for n in bpy.data.materials["hot"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].links[0].from_node.inputs if not n.is_linked]; em[0].default_value = .9; area((5, -7, 10), (0, 4, 1), 5, 900, (.50, .64, 1))
    def up(f): base(f * .35); bpy.data.objects['ember'].data.energy *= .55; u = sm(f / 60); d = hh(f, .8, 6); C.set(Vector((G[0] + 2.6 - 1.4 * u, -8.6 + 1.2 * u, 7.6 - .5 * u)) + d, Vector((G[0], 3.0, 1.0)) + d * .4, Vector((G[0], 2.4, .8)), .03)
    return up


def m_dig():  # 朝。土の中から包みを持ち上げる
    G = LK.garden(True, True); (hx, hy) = G["hole"]; b = G["parcel"]; soil = G["soil"]
    for o in list(bpy.data.objects):
        if o.type == "LIGHT": o.data.energy = 0
        if o.name.startswith("nsky") or o.name.startswith("ball") and o.data.materials and o.data.materials[0].name.startswith(("spark", "hot")): o.hide_render = True
    LK.sky(75, 0, 1.35); LK.sun((math.radians(56), 0, math.radians(-38)), 4.2, (1, .86, .66), .02); area((-6, -8, 8), (0, 3, 1), 6, 420, (1, .93, .84)); LK.world((.55, .72, 1), .5)
    grid(lambda u, v: (4.2 * (u - .5) + hx, 2.9 * (v - .5) + hy, -.62 + .10 * math.sin(u * 23) * math.sin(v * 19) + .05 * math.sin(u * 61 + v * 47)), 60, 44, soil, "fill"); rng = random.Random(9); D = []; top = []
    for i in range(110): r = rng.uniform(.04, .13); o = ball((0, 0, -9), (r, r * rng.uniform(.7, 1), r * .8), soil, seg=8); o["x"], o["y"], o["t"], o["r"] = rng.uniform(-1.1, 1.1), rng.uniform(-.75, .75), rng.uniform(0, 22), rng.uniform(0, 6); D.append(o)
    for i in range(46): r = rng.uniform(.03, .08); ball((rng.uniform(-.85, .85), rng.uniform(-.55, .55), .32), (r, r, r * .6), soil, b, seg=8)
    R = Robot((hx, 4.7, .75)); smoke((hx, hy, .3), 1.1, 2.6, seed=5, power=.5, col=(1, 1, 1), alpha=.08); C = Cam(38, 4.0)
    def up(f):
        t = 1 - (1 - lin(f, 0, 24)) ** 2; z = -.55 + 2.0 * t; b.location = (hx, hy + .1 + .3 * t, z); b.rotation_euler = (.05, .05 * math.sin(f * .6) * (1 - t), 0)
        for o in D: k = max(0, f - o["t"]); z0 = -.55 + 2.0 * (1 - (1 - lin(o["t"], 0, 24)) ** 2); g = max(-.5, z0 - .02 * k * k); o.location = (hx + o["x"] * (1 + .02 * k), hy + o["y"], g if f >= o["t"] else z + .28); o.rotation_euler = (o["r"] + k * .2, o["r"], 0)
        R.pose(eyes="serious", mouth="flat", serious=True, steam=False, nod=.30 - .12 * t, z=-.25 + .25 * t, L=((hx - 1.42, hy + .8 + .3 * t, z + .25), (.75, -.6, -.2)), R=((hx + 1.42, hy + .8 + .3 * t, z + .25), (-.75, -.6, -.2))); u = f / 30; d = hh(f, 1.2, 7); C.set(Vector((hx - 1.9 + .5 * u, -6.0, 4.0)) + d, Vector((hx, 2.9, 1.45 + .3 * u)) + d * .5, Vector((hx, hy, 1.0)), .04)
    return up


def m_open():  # 包みがひらいて、蒸し上がった肉が出てくる
    kitchen(mood="serious"); board((0, 1.9, 0), (5.0, 3.0, .32), 0); R = Robot(); P, cv, wet = pork((0, 1.9, B + .52), 1.12); cv.default_value = 1.05; wet.default_value = .9; W = LeafWrap((0, 1.9, B)); area((-3, -.5, 6), (0, 1.8, .6), 1.6, 460, (1, .88, .74)); S1.spot(); smoke((0, 1.9, .9), 1.3, 3.4, seed=6, power=.9, col=(1, .95, .88), alpha=.34); C = Cam(44, 2.8)
    def up(f):
        t = 1 - sm(lin(f, 8, 40)); W.set(t); uL, uR = min(1, t * 1.25), max(0, t * 1.25 - .25); a = lambda s, q: (s * (1.21 + 1.8 * math.cos(q * math.pi / 2) - .75 * q), 2.55, B + .55 + 1.35 * math.sin(q * math.pi / 2)); R.pose(eyes="serious", mouth="flat", serious=True, steam=False, nod=.22, L=(a(-1, uL), (.35, -.8, -.45)), R=(a(1, uR), (-.35, -.8, -.45)))
        u = f / 60; d = hh(f, .8, 9); C.set(Vector((-1.3 + .9 * u, -4.2 + .7 * u, 3.7 - .3 * u)) + d, Vector((0, 2.0, 1.05)) + d * .5, Vector((0, 1.4, 1.0)), -.04)
    return up


def s_quiz2():  # 考える時間のぶん、首を左右にかしげつづける
    kitchen(); dish(); R = Robot(); cam(*CM); smoke((0, 1.8, .7), .7, 2.2, seed=6, power=.7, col=(1, 1, 1), alpha=.12)
    def up(f): r = math.sin(f * 2 * math.pi / 84); r = math.copysign(abs(r) ** .5, r) * lin(f, 0, 8); R.pose(eyes="open", mouth="smile", roll=.2 * r, z=bob(f), blink=blink(f, 10, 62, 110, 150), look=(.05 * r, .03), nod=.06, lid=.1 * abs(math.sin(f * .3)), L=((-1.7, 4.3, .8 + .6 * max(0, -r)), (.5, -.7, .3)), R=((1.7, 4.3, .8 + .6 * max(0, r)), (-.5, -.7, .3)))
    return up


N2 = [("hook2", 72, s_hook2), ("g_pork", 36, grab("pork")), ("g_seed", 36, grab("seed")), ("g_orange", 34, grab("orange")), ("g_garlic", 32, grab("garlic")),
      ("m_eyes", 30, m_eyes), ("m_grab", 45, grab("onion", True)), ("m_chop", 45, m_chop), ("m_pickle", 45, m_pickle), ("m_sear", 45, m_sear), ("m_wrap", 75, m_wrap), ("m_tie", 30, m_tie),
      ("m_hole", 60, m_hole), ("m_lower", 60, m_lower), ("m_bury", 45, m_bury), ("m_dig", 30, m_dig), ("m_open", 60, m_open), ("m_shred", 45, m_shred), ("m_place", 30, m_place), ("m_finish", 60, m_finish), ("quiz2", 168, s_quiz2)]  # quiz2 だけ3コマに1回描く
S1.BORDER["quiz2"] = S1.BORDER["quiz"]; S1.BORDER.update({n: (0, 1, 0 if n == "g_seed" else .11, .82) for n in ("g_pork", "g_seed", "g_orange", "g_garlic")})  # 冷蔵庫の上と手前は動かないので、2枚目から描かない
if __name__ == "__main__": S1.run([(n, 0, d, fn, 3 if n == "quiz2" else 2) for n, d, fn in N2])
