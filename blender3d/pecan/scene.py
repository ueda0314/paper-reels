"""『ペカンの森』の各カットを描く。usage: scene.py <カット名,..|all|night|day> [stills 0.5,..]
描いたコマは out/exr/<カット>/<コマ>.exr。すでにあるコマは飛ばすので、途中から再開できる"""
import math, os, random, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.dirname(HERE)]; sys.dont_write_bytecode = True
import bpy, numpy as np
from mathutils import Matrix, Vector
from lib import *
import people as P, city as W
from people import Person, run, stand, mix
from shots import CUTS, FPS, SHOTS
OUT = f"{HERE}/out"; CYC, V = 15.5, .19  # 走りの1周期（2歩）のコマ数、1コマに進む距離
NIGHT = [c[0] for c in CUTS[:12]]
PH = lambda f, o=0.0: 2 * math.pi * f / CYC + o
lerp = lambda a, b, u: a + (b - a) * u
ez = lambda u: (lambda v: v * v * (3 - 2 * v))(min(1, max(0, u)))


def shake(f, a=.02, s=0):
    n = lambda k: math.sin(f * .9 + k * 2.1 + s) * .5 + math.sin(f * 1.7 + k * 4.4 + s) * .3 + math.sin(f * .37 + k + s) * .6
    return tuple(a * n(k) for k in range(3))


def cam_fn(c, n, fn):
    """fn(f) -> (位置, 注視点, ピント, ロール)"""
    last = None
    for f in range(-1, n + 2):
        p, t, d, ro = fn(f); look(c, p, t, ro)
        if last is not None and last.dot(c.rotation_quaternion) < 0: c.rotation_quaternion.negate()
        last = c.rotation_quaternion.copy(); c.data.dof.focus_distance = d or (Vector(t) - Vector(p)).length
        c.keyframe_insert("location", frame=f); c.keyframe_insert("rotation_quaternion", frame=f); c.data.dof.keyframe_insert("focus_distance", frame=f)


def view(p, yaw, pitch):
    """向き（左 +・上 +、度）から注視点"""
    y, q = math.radians(yaw), math.radians(pitch); return tuple(Vector(p) + Vector((-math.sin(y) * math.cos(q), math.cos(y) * math.cos(q), math.sin(q))))


def rim(loc, tgt, p, col, size=1.5, par=None):
    o = area(loc, tgt, size, p, col); o.visible_camera = o.visible_glossy = False
    if par: o.parent = par
    return o


def follow(n, fn):
    """fn(f) -> 位置。光や追っ手を主人公と一緒に動かすための親"""
    e = link(bpy.data.objects.new("rig", None))
    for f in range(-1, n + 2): e.location = fn(f); e.keyframe_insert("location", frame=f)
    return e


def keyed(o, n, fn):
    for f in range(-1, n + 2):
        l, r = fn(f); o.location = l; o.rotation_euler = r; o.keyframe_insert("location", frame=f); o.keyframe_insert("rotation_euler", frame=f)


def runner(n, y0, v=V, o=.6, x=.1, lean=14, kind="hero", arms_=False):
    h = Person(kind, "hero"); h.eyes = []
    for f in range(-1, n + 2):
        q = run(PH(f, o), 1.0, lean); h.set(arms(q, PH(f, o)) if arms_ else q, (x, y0 + v * f, 0), 0, f, ground=0); h.eyes.append(h.eye.copy())
    return h


def arms(q, ph, up=46):
    """腕の振りを、視界に入る高さまで上げる"""
    for S, o in (("R", 0), ("L", math.pi)): sw = -math.sin(ph + o); q["ua" + S] = (up + 27 * sw, (-4 if S == "R" else 4), 0); q["fa" + S] = (62 + 12 * sw, 0, (16 if S == "R" else -16))
    q["chest"] = (0, 0, -9 * math.sin(ph)); return q


def pov(n, h, dirs, lens=18, fst=6.0, fill=14):
    """一人称: 頭の位置にカメラ。dirs(f) -> (左右の向き 度, 上下 度, 傾き 度)"""
    m = h.ob.modifiers.new("m", "MASK"); m.vertex_group = "head"; m.invert_vertex_group = True; c = camera(lens, fst); eyes = h.eyes
    cam_fn(c, n, lambda f: (tuple(eyes[f + 1]), view(eyes[f + 1], *dirs(f)[:2]), 5.0, math.radians(dirs(f)[2])))
    if fill:
        for col, o, p in (((1, .86, .7), (-.7, -.1, .35), fill), ((1, .45, .55), (.8, .1, .25), fill)):
            l = rim((0, 0, 0), (0, 1, -.35), p, col, .5)
            for f in range(-1, n + 2): l.location = eyes[f + 1] + Vector(o); l.keyframe_insert("location", frame=f)
    return c


# ---------- 追ってくるもの ----------
def tumble(n, me, s, x, y0, v, seed, bounce=.6, period=22, roll=1.0, parent=None):
    """はねながら転がる"""
    r = random.Random(seed); o = W.inst(me, "tb", parent); o.scale = (s,) * 3; a, b, yw, w = r.uniform(0, 6), r.uniform(0, 1), r.uniform(-.6, .6), r.uniform(-.05, .05); per = period * r.uniform(.8, 1.25)
    def fn(f): u = (f / per + b) % 1; return (x + .25 * math.sin(f * .05 + a), y0 + v * f, s * .98 + bounce * s * 4 * u * (1 - u)), (-(v + .04) * f / s * roll + a, .25 * math.sin(f * .11 + a), yw + w * f)
    keyed(o, n, fn); return o


def flutter(n, meshes, m, seed, box_, v, fall=0.03, spin=.16, s=1.0):
    """ひらひら舞う紙。box_: ((x0,x1),(y0,y1),(z0,z1))"""
    r = random.Random(seed)
    for i in range(m):
        o = W.inst(meshes[i % len(meshes)], "pp"); k = s * r.uniform(.75, 1.2); o.scale = (k,) * 3; x, y, z = (r.uniform(*b) for b in box_); a = [r.uniform(0, 6.28) for _ in range(5)]; w = [r.uniform(-spin, spin) for _ in range(3)]; vv = v * r.uniform(.88, 1.12)
        keyed(o, n, lambda f: ((x + .4 * math.sin(f * .09 + a[0]), y + vv * f, max(.05, z - fall * f + .2 * math.sin(f * .13 + a[1]))), (a[2] + w[0] * f, a[3] + w[1] * f, a[4] + w[2] * f)))


def chasing_clock(n, r, fn, spin=.55):
    e, m, h = W.clock(r)
    for f in range(-1, n + 2):
        l, ro = fn(f); e.location = l; e.rotation_euler = ro; e.keyframe_insert("location", frame=f); e.keyframe_insert("rotation_euler", frame=f)
        m.rotation_euler = (0, 0, -spin * f); h.rotation_euler = (0, 0, -spin * f / 7 - 1); m.keyframe_insert("rotation_euler", frame=f); h.keyframe_insert("rotation_euler", frame=f)
    return e


def horde(n, y0, v=V, near=-3.0, dens=1.0, seed=1, big=True):
    """うしろから押し寄せる全部のせ。y0 は主人公の出発点"""
    r = random.Random(seed)
    for i in range(int(26 * dens)): tumble(n, W.coin_mesh(), r.uniform(.35, .95), r.uniform(-4.2, 4.2), y0 + near - r.uniform(.3, 9), v * 1.01, seed * 50 + i)
    for i in range(int(6 * dens)): tumble(n, W.cap_mesh(), r.uniform(.5, .8), r.uniform(-4, 4), y0 + near - r.uniform(1, 9), v * 1.01, seed * 70 + i, 1.4, roll=.35)
    for i in range(int(5 * dens)): tumble(n, W.trophy_mesh(), r.uniform(.6, 1.0), r.uniform(-4, 4), y0 + near - r.uniform(1, 9), v * 1.01, seed * 90 + i, 1.0, roll=.3)
    flutter(n, [W.bill_mesh(), W.sheet_mesh(0), W.bill_mesh(), W.sheet_mesh(1)], int(46 * dens), seed, ((-4.5, 4.5), (y0 + near - 8, y0 + near + 2.5), (.6, 6)), v, 0.0)
    if big:
        for i, (x, y, z, s) in enumerate(((-1.9, -5.5, 2.6, 2.2), (2.6, -8.0, 3.6, 2.6))): chasing_clock(n, s, lambda f, x=x, y=y, z=z, i=i: ((x, y0 + near + y + v * f, z + .3 * math.sin(f * .2 + i)), (.12 * math.sin(f * .17 + i), .12 * math.sin(f * .13 + i), .1)))


# ---------- 前半のカット ----------
def glow_rig(n, y0, v=V, p=1.0):
    e = follow(n, lambda f: (0, y0 + v * f, 0)); rim((-3, -2.5, 4.0), (0, 0, 1.0), 380 * p, (1, .62, .20), 1.4, e); rim((3.2, -2, 3.4), (0, 0, 1.0), 380 * p, (1, .20, .45), 1.4, e); return e


def s_prun(n):
    W.street(-70, 40, (-14,), seed=41, wet=.58); Y0 = -34; h = runner(n, Y0, lean=10, arms_=True); horde(n, Y0, near=-2.0, seed=2)
    w = lambda f: 166 * (ez((f - 34) / 7) - ez((f - 60) / 7)); st = lambda f: math.sin(2 * PH(f, .6)); s = lambda f: math.sin(PH(f, .6))
    pov(n, h, lambda f: (w(f) + 2.5 * s(f), -9 + 10 * (w(f) / 166) + 2.0 * st(f), 2.6 * s(f) - 7 * math.sin(math.pi * w(f) / 166)))
    e = glow_rig(n, Y0, p=.8); rim((0, 0, 5.5), (0, -5, 1), 420, (1, .8, .5), 2.0, e); rim((0, 9, 5), (0, 7, 0), 260, (1, .75, .4), 1.5, e)


def s_face(n):
    W.street(-60, 30, (), seed=52, wet=.6); Y0 = -20; h = runner(n, Y0, lean=12); horde(n, Y0, near=-2.2, seed=3); e = glow_rig(n, Y0, p=1.2); rim((-.9, 2.4, 1.9), (0, 0, 1.55), 26, (1, .80, .66), .7, e); rim((0, 1.0, 5.0), (0, -5, 1), 420, (1, .8, .5), 2.0, e)
    c = camera(40, 2.4)
    def fn(f): y = Y0 + V * f; s = shake(f, .016); d = lerp(2.5, 1.75, ez(f / n)); return (.42 + s[0], y + d + .35, 1.34 + s[2]), (.10, y + .30, 1.50 + s[1]), d, .05 * math.sin(f * .12)
    cam_fn(c, n, fn)


def s_coin(n):
    W.street(-60, 30, (-8,), seed=61, wet=.55); Y0 = -18; h = runner(n, Y0); r = random.Random(4); v = V
    for i in range(34): tumble(n, W.coin_mesh(), r.choice([.32, .4, .5, .75, 1.05]), r.uniform(-3.8, 3.8), Y0 - 2.0 - i * .30, v * 1.06, 300 + i)
    tumble(n, W.coin_mesh(), 1.55, -1.9, Y0 - 4.2, v * 1.13, 7, .25); tumble(n, W.coin_mesh(), 1.35, 2.2, Y0 - 3.6, v * 1.10, 8, .3); flutter(n, [W.bill_mesh()], 46, 5, ((-3.8, 3.8), (Y0 - 7.5, Y0 - .9), (.3, 4.0)), v, .0)
    e = glow_rig(n, Y0, p=1.6); rim((0, -4, 9), (0, -3, 0), 1500, (1, .75, .38), 3, e)
    c = camera(26, 4); cam_fn(c, n, lambda f: ((.4, Y0 + V * f - 2.6 + 1.0 * f / n, 9.2 - 1.2 * f / n), (0, Y0 + V * f - .7, 0), 8.0, .18 - .16 * f / n))


def s_pclock(n):
    W.street(-80, 30, (-20,), seed=71, wet=.58); Y0 = -26; h = runner(n, Y0, lean=10, arms_=True); s = lambda f: math.sin(PH(f, .6))
    chasing_clock(n, 2.7, lambda f: ((-.2 + .5 * math.sin(f * .10), Y0 - 6.6 + V * f + 2.5 * ez(f / n), 2.9 + .25 * abs(math.sin(f * .2))), (.10 + .08 * math.sin(f * .2), .16 * math.sin(f * .1), .0)), .75)
    for i, (x, y, r) in enumerate(((-3.0, -7.5, 1.3), (3.1, -8.0, 1.5), (-2.4, -11, 1.8), (2.6, -12.5, 2.0), (1.9, -4.9, .55), (-2.3, -4.6, .5))): chasing_clock(n, r, lambda f, x=x, y=y, r=r, i=i: ((x, Y0 + y + V * 1.03 * f, r * 1.05 + .3 * abs(math.sin(f * .19 + i))), (.1 * math.sin(f * .2 + i), .35 * math.sin(f * .12 + i), -.06 * x)), .4 + .1 * i)
    pov(n, h, lambda f: (172 + 4 * s(f), 7 + 5 * f / n + 1.6 * math.sin(2 * PH(f, .6)), 3 * s(f) + 4), 19, fill=0); e = glow_rig(n, Y0, p=.7); rim((0, .6, 4.2), (0, -5, 2.6), 260, (1, .86, .62), 1.6, e)


def s_cap(n):
    W.street(-60, 30, (-16,), seed=81, wet=.55); Y0 = -22; h = runner(n, Y0, x=0); r = random.Random(9)
    for i in range(15):  # 空から降って、道にたまる
        me = W.cap_mesh(); s = r.uniform(.55, 1.05); x = r.choice([-1, 1]) * r.uniform(1.2, 3.8); y = Y0 + r.uniform(-4, 14); t = r.uniform(-30, 52); a = [r.uniform(-1, 1) for _ in range(3)]; o = W.inst(me, "cap"); o.scale = (s,) * 3
        def fn(f): d = max(0, t - f); z = .02 + .30 * d; return (x, y, z), (a[0] * .22 * min(d, 12) * .3, a[1] * .22 * min(d, 12) * .3, a[2] * 2 + .02 * d)
        keyed(o, n, fn)
    tumble(n, W.cap_mesh(), 1.35, .2, Y0 - 3.4, V * 1.10, 3, .9, roll=.3); tumble(n, W.cap_mesh(), 1.0, -2.2, Y0 - 4.2, V * 1.05, 4, .9, roll=.3); tumble(n, W.cap_mesh(), 1.0, 2.4, Y0 - 4.6, V * 1.05, 5, .9, roll=.3)
    flutter(n, [W.sheet_mesh(i) for i in range(5)], 80, 6, ((-4, 4), (Y0 - 6, Y0 + 7), (.3, 7)), V * .92, .02, .10, 1.05)
    e = glow_rig(n, Y0, p=1.5); rim((0, -1, 10), (0, 0, 0), 900, (1, .80, .55), 3, e)
    c = camera(27, 4); cam_fn(c, n, lambda f: ((-3.0 + 1.0 * f / n, Y0 + V * f - 4.4, 7.6), (0, Y0 + V * f + .7, .4), 8.6, -.10))


def s_mirror(n):
    W.street(-60, 30, (), seed=91, wet=.6); Y0 = -20; h = runner(n, Y0, x=-.3); y = -34
    while y < 8: W.mirror((-2.35, y, 0), .16 if int(y) % 2 else -.10, 2.9); W.mirror((3.6, y + .8, 0), math.pi - .06, 2.9); y += 1.66
    e = glow_rig(n, Y0, p=.7); rim((1.6, .8, 2.6), (-.3, 0, 1.2), 95, (1, .72, .66), 1.0, e); rim((1.4, -1.6, .8), (-.3, 0, 1.2), 90, (1, .35, .6), .8, e)
    c = camera(29, 3.2)
    def fn(f): s = shake(f, .012, 3); yy = Y0 + V * f; return (2.45 + s[0], yy + lerp(2.1, 1.3, f / n), 1.42 + s[2]), (-.75, yy + .05, 1.10 + s[1]), 2.8, .04
    cam_fn(c, n, fn)


def s_ptrophy(n):
    W.street(-60, 40, (-10,), seed=101, wet=.58); Y0 = -26; h = runner(n, Y0, lean=10, arms_=True); s = lambda f: math.sin(PH(f, .6)); tb = W.trophy_mesh(); r = random.Random(3)
    for i in range(12):  # 両がわから、のしかかるように倒れてくる
        sd = -1 if i % 2 else 1; y = Y0 + 6.0 + i * 1.8; k = r.uniform(1.5, 2.2); o = W.inst(tb, "tr"); o.scale = (k,) * 3; t0 = (y - Y0 - 7) / V
        keyed(o, n, lambda f: ((sd * (3.5 + .25 * k), y, 0), (0, -sd * (.06 + .36 * ez((f - t0 + 8) / 26)), sd * .12)))
    k = 7.5; o = W.inst(tb, "boss"); o.scale = (k,) * 3; keyed(o, n, lambda f: ((0, Y0 + 27 + V * .35 * f, 0), (.0 + .10 * ez(f / n), 0, .03 * math.sin(f * .1))))
    pov(n, h, lambda f: (3 * s(f), 9 + 7 * ez((f - 4) / 26) + 1.8 * math.sin(2 * PH(f, .6)), 3 * s(f)), 18); e = glow_rig(n, Y0, p=.8); rim((0, 0, 5.5), (0, 8, 3), 1500, (1, .78, .42), 2.0, e); rim((0, 10, 9), (0, 20, 4), 3500, (1, .7, .35), 3, e)


def s_swarm(n):
    W.street(-70, 46, (-16, 12), seed=111, wet=.5); Y0 = -20; h = runner(n, Y0, x=0); horde(n, Y0, near=-2.2, dens=1.7, seed=5); r = random.Random(8)
    for i in range(60):  # 前と横からも
        a = r.uniform(-.5, 1) * math.pi * .5; d = r.uniform(7, 13); x = r.choice([-1, 1]) * (4.1 - .5 * r.random()); y = Y0 + r.uniform(-1, 17); me, s = r.choice([(W.coin_mesh(), .8), (W.coin_mesh(), .5), (W.cap_mesh(), .75), (W.trophy_mesh(), .85)]); o = W.inst(me, "sd"); o.scale = (s,) * 3; q = [r.uniform(0, 6) for _ in range(3)]
        keyed(o, n, lambda f: ((x * (1 - .52 * ez((f - 8) / 60)), y + V * .45 * f, s + .3 * abs(math.sin(f * .2 + q[0]))), (q[1] + f * .06, q[2] * .1, q[0])))
    e = glow_rig(n, Y0, p=2.0); rim((0, -2, 15), (0, -1, 0), 3800, (1, .74, .40), 5, e)
    c = camera(30, 8); cam_fn(c, n, lambda f: ((.8, Y0 + V * f - 3.2, lerp(8.5, 19, ez(f / (n - 6)))), (0, Y0 + V * f + .3, 0), lerp(8.5, 19, ez(f / (n - 6))), lerp(-.15, .12, f / n)))


def s_pant(n):
    W.street(-40, 24, (), seed=121, wet=.6); h = Person("hero", "hero"); warm = 40
    for f in range(-1, n + 2):  # 走り → 立ち止まって、ひざに手をつく → 光に気づいて顔を上げる
        a = ez(f / 13); up = ez((f - 48) / 18); br = math.sin(f * .55); q = dict(P.PANT); q["chest"] = (-20 - 3.5 * br, 0, 0); q["head"] = (16 + 26 * up + 2 * br, 0, 4 * math.sin(f * .1)); q["root"] = (-34 + 8 * up, 0, 0)
        d = V * 13 * (1 - math.exp(-max(f, 0) / 6)) if f > 0 else V * f; h.set(mix(run(PH(min(f, 10), .6), 1, 12), q, a), (0, -2.4 + d, 0), 0, f, ground=0)
    r = random.Random(4)
    for i in range(16): keyed(W.inst(W.coin_mesh(), "c"), n, lambda f, x=r.uniform(-4, 4), y=-7 - r.uniform(0, 8), a=r.uniform(0, 6), b=r.uniform(.1, 1.4): ((x, y + .015 * f, 1.0), (a, b, a)))
    b_ = rim((-3, -4, 4), (0, 0, 1), 420, (1, .5, .2), 1.4); c_ = rim((3, -3, 3.4), (0, 0, 1), 380, (1, .15, .4), 1.4); f_ = rim((-1.0, 2.2, 1.6), (0, .2, 1.2), 26, (.75, .8, 1), .7); g_ = rim((.4, 6, 2.6), (0, .2, 1.2), 0, (1, .62, .32), 1.2)
    for l, a, b in ((b_, 420, 90), (c_, 380, 60), (f_, 30, 10), (g_, 0, 420)):
        for f in range(-1, n + 2): l.data.energy = lerp(a, b, ez((f - warm) / 30)); l.data.keyframe_insert("energy", frame=f)
    c = camera(38, 2.4)
    cam_fn(c, n, lambda f: ((1.35 - .35 * f / n, 2.05 - .15 * ez((f - 45) / 30), lerp(.72, .95, ez((f - 46) / 24))), (0, .30, lerp(1.02, 1.18, ez((f - 46) / 24))), lerp(2.6, 2.15, ez(f / 14)), .02))


def frog_hops(n, start, step, t0, per=11, s=.30, hops=9, height=.32, turn=0.0, look_back=True):
    """t0 コマ目から跳ねはじめる。はじめはこちらを見ている"""
    o = W.frog(s=s); x, y = start
    def fn(f):
        k = (f - t0) / per; i = max(0, min(hops, math.floor(k))); u = min(1, max(0, (k - i) / .72)) if 0 <= k < hops else 0; q = (i + u) * step if k >= 0 else 0; z = height * 4 * u * (1 - u); yw = math.pi * (1 - ez((f - t0 + 9) / 7)) + turn if look_back else turn
        return (x + .06 * math.sin(i * 2.3), y + q, z), (.45 * (.5 - u) * (1 if 0 < u < 1 else 0), 0, yw)
    keyed(o, n, fn)
    for f in range(-1, n + 2):
        k = (f - t0) / per; u = (k % 1) if 0 <= k < hops else .9; b = 1 + .02 * math.sin(f * .4) - (.14 * math.exp(-((u - .80) / .06) ** 2) if k > 0 else 0); o.scale = (s * (2 - b) ** .5, s * (2 - b) ** .5, s * b); o.keyframe_insert("scale", frame=f)
    return o


def s_plight(n):
    W.street(-30, 22, (), seed=131, wet=.62); W.light_gate(22, 1.5, power=15); W.light_strip(-2, 22, 3.4, 1.4, .45); h = Person("hero", "hero"); h.eyes = []
    for f in range(-1, n + 2):  # 顔を上げ、歩き出す
        u = ez((f - 34) / 20); q = mix(P.PANT, run(PH(f - 34, .2), .6, 6), ez((f - 6) / 26)); q["root"] = (lerp(-30, -5, ez(f / 24)), 0, 0); d = .09 * max(0, f - 36) * u; h.set(q, (0, d, 0), 0, f, ground=0); h.eyes.append(Vector((0, lerp(.80, .15, ez((f - 2) / 24)) + d, lerp(1.12, 1.52, ez((f - 2) / 24)) + .008 * math.sin(f * .5))))
    frog_hops(n, (.48, 3.1), .75, 34, s=.40); pov(n, h, lambda f: (1.5 * math.sin(f * .08), lerp(-40, 0, ez((f - 2) / 24)) - 5 * ez((f - 26) / 20), 1.5 * math.sin(f * .11)), 21, 3.5, fill=0)
    rim((-.6, .6, 2.4), (.45, 3.3, .2), 110, (1, .85, .6), .8); world((.03, .025, .06), .30)


def s_beam(n):
    W.street(-40, 30, (-6,), seed=141, wet=.55); W.light_gate(30, 1.7, power=14); W.light_strip(-26, 30, 3.0, 1.6, .85); Y0 = -14; h = runner(n, Y0, V * 1.05, x=0); frog_hops(n, (.1, Y0 + 2.6), 2.35, 0, 12, .42, 20, .7, look_back=False); r = random.Random(5)
    for i in range(30):  # 追っ手は光に入れず、遠ざかる
        me, s = r.choice([(W.coin_mesh(), .8), (W.coin_mesh(), .5), (W.cap_mesh(), .8), (W.trophy_mesh(), .9)]); tumble(n, me, s, r.choice([-1, 1]) * r.uniform(1.6, 4.2), Y0 - r.uniform(1.6, 9), V * .62, 600 + i, .4)
    e = follow(n, lambda f: (0, Y0 + V * 1.05 * f, 0)); rim((0, 6, 3.2), (0, 0, .8), 900, (1, .76, .42), 1.2, e); rim((-3, -7, 6), (0, -5, 0), 420, (1, .4, .3), 2, e)
    c = camera(27, 6); cam_fn(c, n, lambda f: ((-1.6 + .9 * f / n, Y0 + V * 1.05 * f - 4.8, 9.6 - 1.5 * f / n), (0, Y0 + V * 1.05 * f + 2.6, 0), 9.6, .08 - .08 * f / n)); world((.03, .025, .06), .30)


def s_preach(n):
    W.street(-30, 18, (), seed=151, wet=.62); W.light_gate(18, 1.9, power=17); W.light_strip(-10, 18, 3.6, 1.8, .7); v = .205; Y0 = 1.0; h = Person("hero", "hero"); h.eyes = []
    for f in range(-1, n + 2):
        q = arms(run(PH(f, .6), 1, 10), PH(f, .6)); u = ez((f - 34) / 16)
        q["uaR"] = tuple(lerp(a, b, u) for a, b in zip(q["uaR"], (92 + 2 * math.sin(f * .4), 5, 0))); q["faR"] = tuple(lerp(a, b, u) for a, b in zip(q["faR"], (14, 0, 0))); q["haR"] = (lerp(8, -12, u), 0, 0); h.set(q, (0, Y0 + v * f, 0), 0, f, ground=0); h.eyes.append(h.eye.copy())
    s = lambda f: math.sin(PH(f, .6)); frog_hops(n, (-.6, Y0 + 2.8), 2.6, 0, 12, .32, 5, .5, look_back=False); pov(n, h, lambda f: (2 * s(f), -5 + 7 * ez(f / 40) + 1.8 * math.sin(2 * PH(f, .6)), 2.4 * s(f)), 19, fill=5); world((.03, .025, .06), .3)


# ---------- 描画 ----------
def setup(sc, night):
    r = sc.render; r.engine = "CYCLES"; r.resolution_x, r.resolution_y = 720, 1280; r.resolution_percentage = int(os.environ.get("SC", 100)); r.fps = FPS; cy = sc.cycles; cy.device = "CPU"; cy.samples = int(os.environ.get("SPP", 12)); cy.use_adaptive_sampling = True; cy.adaptive_threshold = .04
    cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"; cy.denoising_input_passes = "RGB_ALBEDO_NORMAL"; cy.denoising_prefilter = "FAST"; cy.max_bounces = 4; cy.diffuse_bounces = 1 if night else 2; cy.glossy_bounces = 2; cy.transmission_bounces = 2; cy.transparent_max_bounces = 6; cy.caustics_reflective = cy.caustics_refractive = False; cy.sample_clamp_indirect = 3; cy.blur_glossy = .6; cy.use_light_tree = False
    r.use_motion_blur = True; r.motion_blur_shutter = .5 if night else .35; r.use_persistent_data = True; sc.view_layers[0].use_pass_mist = True; sc.world.mist_settings.start = 0; sc.world.mist_settings.depth = 150; sc.world.mist_settings.falloff = "LINEAR"; sc.view_settings.view_transform = "Raw"
    for m in bpy.data.materials:  # 小さな光は、光源としては数えない（映りこみには出る）。描画が速くなる
        if m.name.split(".")[0] in ("win", "lamp", "gold", "sweat", "cface", "cred", "fwh", "mbulb") or m.name.startswith(("bill", "sheet")): m.cycles.emission_sampling = "NONE"
    im = r.image_settings
    if hasattr(im, "media_type"): im.media_type = "MULTI_LAYER_IMAGE"
    im.file_format = "OPEN_EXR_MULTILAYER"; im.color_depth = "16"; im.exr_codec = "DWAB"
    if os.environ.get("THREADS"): r.threads_mode = "FIXED"; r.threads = int(os.environ["THREADS"])


def one(name, stills=None):
    f0, f1, _ = SHOTS[name]; n = f1 - f0; d = f"{OUT}/{'pv' if stills else 'exr'}/{name}"; os.makedirs(d, exist_ok=True); path = lambda f: f"{d}/{f:03d}.exr"
    todo = [round(float(u) * (n - 1)) for u in stills] if stills else [f for f in range(n) if not os.path.exists(path(f))]
    k, m = map(int, os.environ.get("PART", "0/1").split("/")); todo = [f for i, f in enumerate(todo) if i * m // len(todo) == k]
    if not todo: return
    sc = reset(); night = name in NIGHT
    if night: world((.05, .025, .07), .35); globals()["s_" + name](n)
    else: import day; day.FN[name](n)
    setup(sc, night)
    for f in todo: sc.frame_set(f); t = path(f)[:-4] + ".tmp.exr"; sc.render.filepath = t; bpy.ops.render.render(write_still=True); os.replace(t, path(f))


if __name__ == "__main__":
    names = {"all": list(SHOTS), "night": NIGHT, "day": [n for n in SHOTS if n not in NIGHT]}.get(sys.argv[1], sys.argv[1].split(","))
    if len(names) > 1:
        for n in names: subprocess.run([sys.executable, __file__, n, *sys.argv[2:]], check=False)
    else: one(names[0], sys.argv[3].split(",") if len(sys.argv) > 3 else None)
