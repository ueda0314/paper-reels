"""『消えた60秒』のカット割り（24fps・120BPM。1拍 = 12コマ）。usage: scene.py <カット名,..|all> [stills 0.5,..]
描いたコマは out/exr/<カット>/<コマ>.exr。すでにあるコマは飛ばす"""
import math, os, random, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.dirname(HERE)]; sys.dont_write_bytecode = True
FPS, END = 24, 720
CUTS = [  # 名前, 場面の全長, もや(1mあたり), 使いはじめのコマ, 使うコマ数。名前が p で始まるカットは一人称
    ("cross", 60, .016, 0, 60), ("cctv", 36, .010, 0, 36), ("vault", 48, .022, 0, 48), ("case", 24, .0, 0, 24), ("turn", 48, .022, 0, 48), ("bolt", 24, .016, 0, 24),
    ("chase", 48, .020, 0, 24), ("prun", 48, .018, 0, 48), ("top", 24, .012, 0, 24), ("pslide", 48, .014, 0, 30), ("shutter", 48, .040, 30, 18),
    ("proof", 24, .006, 0, 24), ("leap", 48, .006, 0, 28), ("pdown", 48, .010, 24, 20), ("land", 12, .020, 0, 12), ("car", 48, .024, 0, 48),
    ("cctv2", 12, .010, 0, 12), ("legs", 12, .020, 0, 12), ("face", 12, .014, 0, 12), ("clock", 12, .012, 0, 12), ("ring", 48, .032, 0, 48), ("title", 72, 0, 0, 72), ("gone", 36, .018, 0, 36)]
SHOTS, OFF, LEN, _f = {}, {}, {}, 0
for _n, _l, _h, _o, _d in CUTS: SHOTS[_n] = (_f, _f + _d, _h); OFF[_n] = _o; LEN[_n] = _l; _f += _d
assert _f == END, _f
OUT = f"{HERE}/out"

if __name__ == "__main__":
    import bpy, numpy as np
    from mathutils import Vector
    from lib import *
    import people as P, world as W
    from people import Person, run, stand, mix
    from world import splash, quad
    CYC = 15.5  # 1周期（2歩）のコマ数
    PH = lambda f, o=0.0: 2 * math.pi * f / CYC + o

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

    CIV = [(.10, .03, .03), (.03, .05, .09), (.12, .11, .10), (.05, .07, .05), (.16, .12, .06), (.04, .04, .05), (.20, .20, .19), (.07, .04, .08)]
    def crowd(n, seed, pos, agents=.5):
        r = random.Random(seed); out = []
        for i in range(n): k = "agent" if r.random() < agents else "civ"; p = Person(k, f"p{i}", r.choice(CIV)); h = r.uniform(.94, 1.06); p.arm.scale = (h, h, h); p.o = r.uniform(0, 6.28); p.v = r.uniform(.96, 1.05); p.p = pos(i, r); p.kind = k; out.append(p)
        return out

    def briefcase(par=None):
        """持ち手が原点。長い向きは Y"""
        al = M("al", Metallic=1.0, Base_Color=(.42, .43, .45), Roughness=.28).m; dk = plain("dk", (.01, .01, .01), .3); e = link(bpy.data.objects.new("case", None), par); q = link(bpy.data.objects.new("ci", None), e); q.location = (0, 0, -.43); q.rotation_euler = (0, 0, math.pi / 2)
        for y in (-1, 1): box("a", (.50, .066, .35), (0, y * .036, .19), al, .018, q)
        box("m", (.488, .012, .338), (0, 0, .19), dk, .002, q)
        for x in (-1, 1):
            box("la", (.05, .05, .022), (x * .15, -.035, .368), dk, .004, q); box("hp", (.022, .03, .05), (x * .07, 0, .385), dk, .004, q)
            for z in (.03, .35): box("co", (.05, .15, .05), (x * .232, 0, z), dk, .012, q)
        box("h", (.17, .032, .026), (0, 0, .415), dk, .010, q); return e

    def carry(h):
        h.case = briefcase(h.arm); h.case.scale = (.86,) * 3; return h

    def rim(loc, tgt, p, col, size=1.5): o = area(loc, tgt, size, p, col); o.visible_camera = o.visible_glossy = False; return o
    lerp = lambda a, b, u: a + (b - a) * u
    ez = lambda u: (lambda v: v * v * (3 - 2 * v))(min(1, max(0, u)))

    def s_cross(n):
        W.street(-14, 36, (0,), wet=.60); W.screen(states=[(W.clock_tex("23:59:59"), 0), (W.clock_tex("00:00:00"), 17)], power=4)
        h = Person("hero", "hero")
        for f in range(-1, n + 2): h.set(stand(f / 24 * 1.2, 1.4), (0, -2.3, 0), .06, f, ground=0)
        XY = [(-2.6, .4), (-1.5, 2.6), (2.0, 1.0), (3.4, 3.2), (-3.6, 4.4), (1.1, 5.2), (-.9, 7.5), (2.8, 8.2), (-4.2, 9.5), (4.4, 6.0)]
        for i, p in enumerate(crowd(10, 7, lambda i, r: XY[i], .3)):
            s = -1 if i % 2 else 1; yaw = s * math.pi / 2 if i < 7 else math.pi * (i % 2); d = (-math.sin(yaw), math.cos(yaw)); u = i % 3 != 1
            if u: W.umbrella(p.arm, clear=i % 4 == 0)
            for f in range(-1, n + 2):
                q = run(PH(f * .62, p.o), .42, 3); q["faL"] = (30, 0, 0); q["faR"] = (30, 0, 0)
                if u: q["uaR"] = (28, 6, 0); q["faR"] = (112, 0, 0)
                p.set(q, (p.p[0] + d[0] * (f - 30) * .05, p.p[1] + d[1] * (f - 30) * .05, 0), yaw, f, ground=0)
        c = camera(25, 2.8); cam_fn(c, n, lambda f: ((.55 - .4 * f / n, -7.6 + 2.0 * max(0, f / n) ** .8, .42 + .1 * f / n), (0, 6, 3.3), 5.0 - 1.9 * f / n, .0)); rim((3, 3, 5), (0, -2, 1.2), 160, (.5, .8, 1))

    def s_cctv(n, on=False):
        W.street(-4, 40, (), seed=11, wet=.5); e, b = W.cctv((0, 0, 4.4), .42)
        for f in range(-1, n + 2):
            if not on: t = f - 15; a = 0 if t < 0 else -30 * (1 - math.exp(-t / 3.2) * math.cos(t * .85)); pw = (60 if f < 12 or f == 14 else 0)
            else: a = -30 * (1 - ez((f - 1) / 5)); pw = 90 if f >= 3 and f not in (5,) else 0
            e.rotation_euler = (math.radians(-a if False else a) * -1, 0, 0); e.keyframe_insert("rotation_euler", frame=f); b.inputs["Emission Strength"].default_value = pw; b.inputs["Emission Strength"].keyframe_insert("default_value", frame=f)
        c = camera(70, 1.1)
        if on: c.data.lens = 95; cam_fn(c, n, lambda f: ((.44, -1.25 + .02 * f, 4.32), (.08, -.15, 4.39), 1.0 - .02 * f, .05))
        else: cam_fn(c, n, lambda f: ((.92 - .006 * f, -1.42, 4.02), (.05, 0, 4.42), 1.45, -.03))
        area((1.2, -1.5, 5.6), (0, 0, 4.4), .8, 26, (.55, .8, 1)); area((-1.2, .6, 4.2), (0, 0, 4.4), .5, 20, (1, .35, .15))

    def core(par=None, loc=(0, 0, 0), s=.11):
        e = link(bpy.data.objects.new("core", None), par); e.location = loc; box("c", (s, s, s), (0, 0, 0), M("cg", Base_Color=(.6, .9, 1), Roughness=.04, Transmission_Weight=1.0, IOR=1.3).m, .006, e); o = box("ci", (s * .52,) * 3, (0, 0, 0), W.emit("ci", (.18, .75, 1), 9), .01, e); o.rotation_euler = (.6, .6, 0); return e, o

    def s_vault(n):
        k = M("vf", Base_Color=(.012, .013, .016), Roughness=.07, Coat_Weight=.5); k.bump(k.noise(3, 3), .03, .01); wl = M("vw"); wl.set("Base Color", wl.mix(wl.noise(1.4, 6), (.10, .105, .115), (.16, .165, .175))); wl.set("Roughness", .38); g = W.Geo(); g.box((-6, -3, -.1), (6, 24, 0), 0)
        for y in np.arange(-3, 23, 1.6):
            for s in (-1, 1): g.box((min(s * 2.0, s * 2.5), y + .03, 0), (max(s * 2.0, s * 2.5), y + 1.57, 3.2), 1); g.box((min(s * 1.99, s * 2.02), y - .02, .05), (max(s * 1.99, s * 2.02), y + .02, 3.1), 3 if int(y * 10) % 3 == 0 else 2)
            g.box((-2.5, y + .03, 3.2), (2.5, y + 1.57, 3.5), 1)
        g.box((-2.5, 22, 0), (2.5, 22.3, 3.4), 3); g.make("v", [k.m, wl.m, plain("vd", (.01, .01, .012), .3), W.emit("vl", (.45, .8, 1), 2.2)])
        box("ped", (.52, .52, 1.0), (0, 0, .5), plain("pd", (.03, .032, .036), .18, .8), .02); box("pt", (.42, .42, .02), (0, 0, 1.01), W.emit("pt", (.2, .75, 1), 5), .004); e, o = core(loc=(0, 0, 1.24), s=.24)
        for f in range(-1, n + 2): e.rotation_euler = (0, 0, f * .035); e.location.z = 1.25 + .02 * math.sin(f * .16); e.keyframe_insert("rotation_euler", frame=f); e.keyframe_insert("location", frame=f)
        red = W.emit("las", (1, .02, .015), 26); r = random.Random(4)
        for i in range(13):
            y = 2.0 + i * .95; z0, z1 = r.uniform(.2, 2.9), r.uniform(.2, 2.9); g = W.Geo(); g.tube((-2, 0, z0 - 1.5), (2, 0, z1 - 1.5), .006, 0, 6); q = g.make("l", [red]); q.location = (0, y, 1.5)
            for f in (-1, n + 1): q.rotation_euler = (0, .35 * math.sin(i * 1.3) * (1 if f > 0 else -1), 0); q.location.z = 1.5 + .5 * math.sin(i * 2 + (2.2 if f > 0 else 0)); q.keyframe_insert("rotation_euler", frame=f); q.keyframe_insert("location", frame=f)
        h = Person("hero", "hero")
        for f in range(-1, n + 2):
            q = run(PH(f * .55), .40, 4); q["faL"] = q["faR"] = (26, 0, 0); h.set(q, (-.42, 5.6 - f * .062, 0), math.pi, f, ground=0)
        c = camera(34, 1.6); cam_fn(c, n, lambda f: ((-.42 + .2 * f / n, -2.35 + .35 * f / n, 1.12), (.05, 2, 1.30), lerp(2.4, 7.4 - f * .06, ez((f - 8) / 14)), .02)); rim((0, 11, 3.0), (0, 5, 1), 110, (.55, .85, 1), 2.2); world((.1, .2, .35), .02)

    def s_case(n):
        k = M("mt", Base_Color=(.02, .021, .024), Roughness=.16); k.bump(k.noise(5, 4), .1, .01); box("t", (6, 6, .1), (0, 0, -.05), k.m); al = M("al", Metallic=1.0, Base_Color=(.42, .43, .45)); al.set("Roughness", al.ramp(al.noise(8, 5, .7, vec=al.scale((1, 40, 1))), [(.3, .22), (.7, .42)])); fo = M("foam", Base_Color=(.012, .012, .013), Roughness=.95); fo.bump(fo.noise(160, 2), .8, .004); dk = plain("dk", (.01, .01, .01), .3)
        w, d, h = .46, .33, .055
        def half(z0, par):
            for x in (-1, 1): box("s", (.012, d, h), (x * w / 2, 0, z0), al.m, .004, par)
            for y in (-1, 1): box("s", (w, .012, h), (0, y * d / 2, z0), al.m, .004, par)
            box("b", (w, d, .008), (0, 0, z0 - h / 2), al.m, .003, par)
        half(h / 2 + .005, None); g = W.Geo(); a = .062
        for A in (((-w / 2, -d / 2), (-a, d / 2)), ((a, -d / 2), (w / 2, d / 2)), ((-a, a), (a, d / 2)), ((-a, -d / 2), (a, -a))): g.box((*A[0], .01), (*A[1], .052), 0)
        g.make("f", [fo.m]); core(loc=(0, 0, .058), s=.10); rim((0, 0, .16), (0, 0, 2), 2.2, (.25, .85, 1), .10)
        L = link(bpy.data.objects.new("lid", None)); L.location = (0, d / 2 + .004, h + .008); q = link(bpy.data.objects.new("li", None), L); q.location = (0, -d / 2 - .004, h); q.rotation_euler = (math.pi, 0, 0); half(h / 2 - .002, q)
        for x in (-1, 1): box("la", (.045, .012, .03), (x * .14, -d / 2 - .010, h - .004), al.m, .003); box("c", (.02, .02, .02), (x * w / 2, -d / 2, .03), dk, .004)
        g = W.Geo(); g.tube((-.055, -d / 2 - .055, .03), (.055, -d / 2 - .055, .03), .011, 0, 12); g.tube((-.055, -d / 2 - .055, .03), (-.055, -d / 2, .03), .008, 0, 8); g.tube((.055, -d / 2 - .055, .03), (.055, -d / 2, .03), .008, 0, 8); g.make("hd", [dk])
        for f in range(-1, n + 2): u = min(1, max(0, (f - 5) / 9)); L.rotation_euler = (math.radians(-103 * (1 - u ** 2.4)), 0, 0); L.keyframe_insert("rotation_euler", frame=f)
        c = camera(50, 1.8); cam_fn(c, n, lambda f: ((.26 - .002 * f, -.98 + .004 * f, .60), (0, -.015, .07), 1.12, .06)); area((-.8, .6, .9), (0, 0, 0), .5, 14, (1, .25, .12)); area((.9, .2, 1.0), (0, 0, 0), .4, 18, (.6, .85, 1)); world((.1, .15, .25), .05)

    def s_turn(n):
        W.street(-10, 90, (0,), seed=21, wet=.60); XY = [(-.75, 1.0), (.62, 1.5), (-1.75, 2.0), (1.75, 2.4), (-.15, 2.9), (-2.8, 3.4), (2.9, 3.7), (.95, 4.2), (-1.3, 4.5), (-3.6, 5.6), (3.7, 5.4), (.1, 6.1), (2.1, 6.6), (-2.3, 7.1), (1.2, 8.2), (-.9, 8.6)]
        for i, p in enumerate(crowd(16, 5, lambda i, r: XY[i], .75)):
            y0 = random.Random(i).choice([.2, -.4, .6, 1.9, -1.7, -.1]); d = 13 + (i * 5) % 4; u = i in (3, 5, 9, 12, 14)
            if u: W.umbrella(p.arm)
            t = math.atan2(-(0 - p.p[0]), -2.6 - p.p[1]) ; t = math.atan2(p.p[0], -2.6 - p.p[1])
            dy = (t - y0 + math.pi) % (2 * math.pi) - math.pi
            for f in range(-1, n + 2):
                a = ez((f - d) / 5); b = ez((f - d - 2) / 7); q = stand(f / 24 + p.o, .3); hd = math.degrees(dy * (a - b)); q["head"] = (-2 - 4 * b, 0, max(-78, min(78, hd)))
                if u: q["uaR"] = (28, 6, 0); q["faR"] = (112, 0, 0)
                p.set(q, (*p.p, 0), y0 + dy * b, f, ground=0)
        c = camera(38, 2.2); cam_fn(c, n, lambda f: ((.05, -2.9 + .020 * f, 1.48), (0, 3, 1.52), 4.3 - .02 * f, 0)); a = rim((0, -4, 5.5), (0, 2, 1.4), 0, (1, .13, .07), 3.0); rim((-2, -3, 3), (0, 2, 1.5), 60, (.8, .85, 1), 1)
        for f, v in ((0, 30), (12, 30), (15, 230), (n, 190)): a.data.energy = v; a.data.keyframe_insert("energy", frame=f)
        rim((0, 9, 5), (0, 2, 1.4), 300, (.45, .75, 1), 2.5)

    def s_bolt(n):
        W.street(-10, 36, (3,), seed=31, wet=.62); h = carry(Person("hero", "hero")); s0 = stand(0, .5); s0["thR"] = (24, 0, 0); s0["shR"] = (-30, 0, 0); s0["ftR"] = (6, 0, 0); s0["thL"] = (-18, 0, 0); s0["shL"] = (-10, 0, 0); s0["ftL"] = (8, 0, 0); s0["root"] = (-10, 0, 0)
        for f in range(-1, n + 2): t = max(0, f - 5); d = .27 * max(0, t - 4 * (1 - math.exp(-t / 4))); h.set(mix(s0, run(PH(t, -1.0)), t / 5), (.12, d, 0), 0, f, ground=0)
        splash((.2, .05, .01), 6, 70, 2.6, .8, .010, (0, -1.6), 2); splash((.05, 1.3, .01), 12, 50, 2.4, 1, .010, (0, -.8), 3); c = camera(24, 2.0); cam_fn(c, n, lambda f: ((.0 + shake(f, .006)[0], -1.15, .13), (.1, 4, .62 + .25 * ez((f - 6) / 10)), 1.3 + max(0, f - 8) * .12, .05)); rim((-2, 5, 4), (0, 0, .5), 260, (1, .4, .2)); rim((3, 2, 4), (0, 0, .5), 200, (.4, .75, 1))

    def chase(n, m, y0, v, seed, lanes=4.0, gap=(3.2, 13), hero=True, agents=.55, kn=1.0):
        h = carry(Person("hero", "hero")) if hero else None
        if h:
            for f in range(-1, n + 2): h.set(run(PH(f, .6)), (.1, y0 + v * f, 0), 0, f, ground=0)
        r0 = random.Random(seed); slots = [(((i * .618 + .3) % 1 * 2 - 1) * lanes, -gap[0] - (gap[1] - gap[0]) * (i + r0.random() * .6) / m) for i in range(m)]; ps = crowd(m, seed, lambda i, r: slots[i], agents)
        for p in ps:
            for f in range(-1, n + 2): p.set(run(PH(f * p.v, p.o), kn, 12), (p.p[0] + .1 * math.sin(f * .12 + p.o), y0 + p.p[1] + v * 1.02 * f, 0), .04 * math.sin(p.o + f * .1), f, ground=0)
        return h, ps
    V = .262

    def s_chase(n):
        W.street(-96, 6, (-14, -62), seed=41, wet=.58); chase(n, 18, -30, V, 9); c = camera(31, 2.0)
        cam_fn(c, n, lambda f: ((.75 - .02 * f + shake(f, .03)[0], -30 + V * f + 3.5 + .012 * f, .62 + shake(f, .025)[1]), (.1 + shake(f, .03, 2)[0], -30 + V * f - 2, 1.18 + shake(f, .02)[2]), 3.7, .05 * math.sin(f * .1)))
        e = W.car("pc", head=True, beam=5000); e.location = (-2.4, -52, 0); e.rotation_euler = (0, 0, 0)
        for f in (-1, n + 1): e.location.y = -54 + .20 * f; e.keyframe_insert("location", frame=f)
        for f in range(4, n, 8): splash((.1, -30 + V * f + .3, .01), f, 26, 2.0, 1, .009, (0, .8), f)
        rg = link(bpy.data.objects.new("rig", None)); a = rim((-2.6, -26, 3.4), (0, -30, 1.1), 210, (.45, .8, 1), 1.0); b = rim((3.0, -33, 3.0), (0, -30, 1.1), 260, (1, .30, .20), 1.0); a.parent = rg; b.parent = rg
        for f in (-1, n + 1): rg.location = (0, V * f, 0); rg.keyframe_insert("location", frame=f)
        linear(rg, e)

    def linear(*obs):
        for o in obs:
            if not o.animation_data: continue
            for fc in fcurves(o):
                for k in fc.keyframe_points: k.interpolation = "LINEAR"

    def fcurves(o):
        a = o.animation_data.action
        try: return [fc for l in a.layers for st in l.strips for cb in st.channelbags for fc in cb.fcurves]
        except AttributeError: return a.fcurves

    def s_side(n):
        W.street(-70, 10, (-24,), seed=43, wet=.58); chase(n, 7, -36, V, 12, 2.2, (2.4, 8)); c = camera(40, 1.8); cam_fn(c, n, lambda f: ((4.35, -36.2 + V * f + shake(f, .03)[1], .95 + shake(f, .02)[2]), (0, -36.3 + V * f + .012 * f, 1.02), 4.3, -.05))
        g = W.Geo()
        for i in range(6): g.box((2.9, -37 + i * 1.9, 0), (2.96, -36.94 + i * 1.9, 1.0), 0); g.tube((2.93, -37 + i * 1.9, .85), (2.93, -35.1 + i * 1.9, .85), .02, 0)
        g.make("rail", [plain("rl", (.02, .02, .022), .3, .7)]); rg = link(bpy.data.objects.new("rig", None)); a = rim((-2.0, -33.5, 3.0), (0, -36, 1.1), 260, (1, .35, .25), 1.0); a.parent = rg; b = rim((2.6, -33.2, 2.6), (0, -36, 1.1), 90, (.5, .85, 1), .8); b.parent = rg
        for f in (-1, n + 1): rg.location = (0, V * f, 0); rg.keyframe_insert("location", frame=f)
        linear(rg)

    def s_top(n):
        W.street(-60, 30, (-20,), seed=45, wet=.62); chase(n, 9, -27, V, 14, 2.2, (1.7, 7)); r = random.Random(3)
        for i, p in enumerate(crowd(12, 33, lambda i, r: (((-1) ** i) * r.uniform(4.4, 7.8), r.uniform(-27, -19)), .6)):  # 左右から合流
            for f in range(-1, n + 2): p.set(run(PH(f * p.v, p.o)), (p.p[0] - (-1) ** i * .15 * f, p.p[1] + .14 * f, 0), (-1) ** i * .82, f, ground=0 if abs(p.p[0]) < 5 else .0)
        c = camera(30, 4.0); cam_fn(c, n, lambda f: ((.5, -28.2 + V * f, 9.0 - .05 * f), (.0, -26.6 + V * f, 0), 9, .28 + .010 * f)); rim((-4, -18, 7), (0, -22, 0), 1100, (.5, .8, 1), 2); rim((4, -28, 6), (0, -24, 0), 800, (1, .4, .25), 2)

    def s_shutter(n, first=False):
        k = M("tf"); s = k.n("ShaderNodeSeparateXYZ"); k.put(s, 0, k.co); m = k.math; fx = m("FRACT", m("MULTIPLY", m("ADD", s.outputs[0], 50.0), 1.6)); fy = m("FRACT", m("MULTIPLY", m("ADD", s.outputs[1], 50.0), 1.6)); gr = m("MAXIMUM", m("LESS_THAN", fx, .025), m("LESS_THAN", fy, .025))
        k.set("Base Color", k.mix(gr, k.mix(k.noise(2, 5), (.10, .10, .105), (.17, .165, .16)), (.02, .02, .02))); k.set("Roughness", k.ramp(k.noise(1.3, 4), [(.4, .06), (.65, .26)])); mesh("fl", [(-9, -30, 0), (9, -30, 0), (9, 14, 0), (-9, 14, 0)], [(0, 1, 2, 3)], k.m)
        wl = W.m_wall((.10, .10, .11)); g = W.Geo()
        for s in (-1, 1): g.box((min(s * 1.75, s * 4), -.35, 0), (max(s * 1.75, s * 4), .35, 4), 0); g.box((min(s * 2.2, s * 2.6), .35, 0), (max(s * 2.2, s * 2.6), 14, 3.4), 0); g.box((min(s * 1.70, s * 1.78), -.09, 0), (max(s * 1.70, s * 1.78), .09, 2.6), 1)
        g.box((-4, -.35, 2.5), (4, .35, 4), 0); g.box((-3, .35, 3.0), (3, 14, 3.4), 0); g.make("wl", [wl, plain("gd", (.2, .2, .21), .3, .9)])
        for i in range(3): p, S = W.sign_tex([3, 8, 11][i], False); quad = W.quad; y = 1.2 + i * 1.7; hh = .5; w = hh * S[0] / S[1]; quad("s", [(-2.19, y, 1.9), (-2.19, y + w, 1.9), (-2.19, y + w, 1.9 + hh), (-2.19, y, 1.9 + hh)], W.m_image(p, 2.2))
        ns = 26; V_, F = [], []; H = 2.6  # シャッター
        for i in range(ns * 6 + 1): z = i / 6 * .10; d = .016 * math.cos(2 * math.pi * i / 6); V_ += [(-1.72, d, z), (1.72, d, z)]
        F = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(ns * 6)]; st = M("sht", Metallic=.9, Base_Color=(.34, .35, .36)); st.set("Roughness", st.ramp(st.noise(5, 5, .7), [(.3, .25), (.7, .5)])); sh = mesh("sh", V_, F, st.m, True); so = sh.modifiers.new("s", "SOLIDIFY"); so.thickness = .006; b = box("bar", (3.44, .06, .08), (0, 0, .03), plain("br", (.03, .03, .032), .3, .8), .01, sh); box("yl", (3.40, .064, .035), (0, 0, .03), plain("yl", (.75, .50, .02), .5), .004, sh)
        zf = lambda f: max(.0, 1.95 - 1.95 * (max(0, f) / 41) ** 1.3) if f < 41 else .012 * max(0, math.sin((f - 41) * 1.6)) * math.exp(-(f - 41) / 3)
        for f in range(-1, n + 2): sh.location.z = zf(f); sh.keyframe_insert("location", frame=f)
        h = carry(Person("hero", "hero"))  # 外（奥）から手前へ
        def yh(f): t = f - 12; return (-4.3 + .255 * (f + 1)) if t < 0 else -.98 + 3.55 * (1 - math.exp(-t / 13.5)) * 1.02
        for f in range(-1, n + 2): u = (f - 9) / 7; q = mix(run(PH(f, 2.4)), P.SLIDE, u); h.set(q, (.12, yh(f), 0), .10 * ez(u), f, ground=None if u > .99 else 0)
        h.eyes = [h.eye.copy()] * (n + 3)
        # 滑りこみの高さ: 尻が床につく
        for f in range(-1, n + 2):
            if first and f < 9: h.set(arms(run(PH(f, 2.4), 1, 10), PH(f, 2.4)), (.12, yh(f), 0), 0, f, ground=0); h.eyes[f + 1] = h.eye.copy()
        for f in range(9, n + 2): pb = h.arm.pose.bones["root"]; u = ez((f - 9) / 7); q = mix(run(PH(f, 2.4)), P.SLIDE, (f - 9) / 7); h.set(q, (.12, yh(f), 0), .10 * u, None, ground=0); g0 = -h.low - .95; q["dz"] = lerp(g0, -.80, u); h.set(q, (.12, yh(f), 0), .10 * u, f); h.eyes[f + 1] = h.eye.copy()
        for p in crowd(7, 51, lambda i, r: ((i - 3) * .52, -r.uniform(.55, 1.5)), .7):
            for f in range(-1, n + 2): t = min(1, max(0, (f - 24) / 18)); y = p.p[1] - (1 - t) * 6.2; k_ = 1 - ez((f - 38) / 6); p.set(mix(stand(p.o), run(PH(f * p.v, p.o)), k_), (p.p[0], y, 0), 0, f, ground=0)
        splash((.12, .2, .01), 20, 60, 1.9, 1.0, .010, (0, 1.6), 5, life=18); splash((.12, 1.2, .01), 27, 50, 1.6, 1.0, .010, (0, 1.6), 6, life=18)
        if first:
            g = W.Geo()
            for s in (-1, 1): g.box((min(s * 1.75, s * 12), -.34, 0), (max(s * 1.75, s * 12), .34, 10), 0); g.box((min(s * 4.6, s * 9), -30, 0), (max(s * 4.6, s * 9), -.35, 9), 0)
            g.box((-1.75, -.34, 2.62), (1.75, .34, 10), 0)
            for i in range(6): g.box((-.7, 1.6 + i * 2.1, 2.93), (.7, 1.75 + i * 2.1, 2.98), 1)
            g.box((-1.75, -.42, 2.50), (1.75, -.36, 2.60), 2); g.make("w2", [wl, W.emit("st", (.75, .92, 1), 9), W.emit("rl", (1, .06, .03), 7)]); p_, S = W.sign_tex(12, False); quad("s", [(-1.5, -.40, 3.0), (1.5, -.40, 3.0), (1.5, -.40, 3.0 + 3 * S[1] / S[0]), (-1.5, -.40, 3.0 + 3 * S[1] / S[0])], W.m_image(p_, 4)); rim((0, 9, 2.7), (0, 2, 0), 160, (.7, .9, 1), 2); st_ = lambda f: math.sin(2 * PH(f, 2.4)) * (1 - ez((f - 8) / 5))
            pov(n, h, lambda f: (2.5 * math.sin(PH(f, 2.4)) * (1 - ez((f - 8) / 5)), lerp(-13 + 2 * st_(f), -9, ez((f - 9) / 7)), -7 * ez((f - 9) / 6)), 16); return
        c = camera(24, 2.4); cam_fn(c, n, lambda f: ((-1.80 + .004 * f, 3.0 + .012 * f, .34 + (shake(f, .03)[0] if 41 <= f < 46 else 0)), (lerp(.15, .62, ez((f - 16) / 24)), lerp(-.6, .95, ez((f - 12) / 26)), .80 - .22 * ez((f - 14) / 14)), max(1.5, math.hypot(1.9, 3.0 - yh(f))), -.06))
        rim((0, -7, 3.2), (0, 0, .8), 800, (.75, .90, 1), 2.4); rim((-3, -4, 2.6), (0, 0, .8), 260, (1, .35, .2)); rim((-.8, 4.2, 2.6), (0, 1.0, .3), 60, (1, .72, .48), .8); rim((1.9, 2.4, 1.6), (0, 1.4, .4), 26, (.4, .8, 1), .6); bg = quad("bg", [(-9, -14, 0), (9, -14, 0), (9, -14, 7), (-9, -14, 7)], W.emit("bg", (.35, .55, .8), .55)); world((.2, .35, .6), .02)

    def skyline(seed, y0, y1, xs, base=-30, moon=None, n=70):
        r = random.Random(seed); g = W.Geo()
        for i in range(n):
            x = r.uniform(*xs); y = r.uniform(y0, y1); w, d, h = r.uniform(6, 13), r.uniform(6, 13), r.uniform(18, 58) + base
            g.box((x - w / 2, y - d / 2, base), (x + w / 2, y + d / 2, h), 0)
            for fx in range(int(w / 1.1)):
                for z in np.arange(max(base + 2, -16), h - 1.5, 2.1):
                    if r.random() < .62: a = x - w / 2 + .35 + fx * 1.1; g.face([(a, y - d / 2 - .02, z), (a + .6, y - d / 2 - .02, z), (a + .6, y - d / 2 - .02, z + 1.0), (a, y - d / 2 - .02, z + 1.0)], 1)
            for fy in range(int(d / 1.1)):
                for z in np.arange(max(base + 2, -16), h - 1.5, 2.1):
                    for s in (-1, 1):
                        if r.random() < .55: a = y - d / 2 + .35 + fy * 1.1; X = x + s * (w / 2 + .02); g.face([(X, a, z), (X, a + .6, z), (X, a + .6, z + 1.0), (X, a, z + 1.0)][::s], 1)
            if r.random() < .4: g.box((x - .15, y - .15, h), (x + .15, y + .15, h + r.uniform(2, 7)), 0); g.box((x - .3, y - .3, h + 2), (x + .3, y + .3, h + 2.5), 2)
        g.make("sky", [plain("sb", (.03, .035, .045), .5), W.m_window(2.2, .55), W.emit("rd", (1, .03, .02), 30)])
        if moon: V_, F = P.loft([(-1, 0, 0, .01, .01), (-.95, 0, 0, .31, .31), (-.7, 0, 0, .714, .714), (0, 0, 0, 1, 1), (.7, 0, 0, .714, .714), (.95, 0, 0, .31, .31), (1, 0, 0, .01, .01)], 24, seg=48); k = M("moon", Base_Color=(0, 0, 0)); k.set("Emission Color", k.mix(k.ramp(k.noise(1.6, 6, .6), [(.42, 0.0), (.60, 1.0)]), (1, .93, .80), (.55, .52, .47))); k.set("Emission Strength", 2.6); o = mesh("moon", V_, F, k.m, True); o.location = moon[0]; o.scale = (moon[1],) * 3
        w = C.scene.world; world((.012, .022, .05), 1.0)

    def roofs(gap=(0, 3.6), drop=.8):
        k = M("rf"); k.set("Base Color", k.mix(k.noise(1.2, 6), (.05, .052, .056), (.11, .11, .11))); k.set("Roughness", k.ramp(k.noise(.6, 4), [(.42, .04), (.58, .42)])); k.bump(k.noise(24, 3), .2, .01); wl = W.m_wall((.12, .115, .11)); g = W.Geo(); r = random.Random(8)
        for a, b, z in ((-26, gap[0], 0), (gap[1], gap[1] + 26, -drop)):
            g.box((-7, a, z - 34), (7, b, z), 0); e = b if b == gap[0] else a; s = -1 if b == gap[0] else 1; g.box((-7, min(e, e + s * .28), z), (7, max(e, e + s * .28), z + .16), 1)
            for x in (-7, 6.72): g.box((x, a, z), (x + .28, b, z + .75), 1)
            for i in range(6): x = r.choice([-1, 1]) * r.uniform(3.2, 5.6); y = r.uniform(a + 2, b - 2); q = (r.uniform(.5, 1.0), r.uniform(.5, 1.1), r.uniform(.7, 1.6)); g.box((x - q[0], y - q[1], z), (x + q[0], y + q[1], z + q[2]), 2)
            for i in range(16):
                for x in (-7.02, 7.02):
                    pass
        f = g.make("rfs", [k.m, wl, plain("acb", (.22, .22, .215), .45, .2)]); return f

    def s_roof1(n):
        roofs(); skyline(4, 14, 90, (-60, 60), moon=((9, 150, 44), 9)); h = carry(Person("hero", "hero"))
        for f in range(-1, n + 2): h.set(run(PH(f, 1.0)), (.1, -7.6 + V * 1.1 * f, 0), 0, f, ground=0)
        for f in range(3, n, 8): splash((.1, -7.6 + V * 1.1 * f + .3, .01), f, 26, 2.0, 1, .009, (0, .8), f)
        c = camera(27, 2.8); cam_fn(c, n, lambda f: ((-.5 + shake(f, .03)[0], -10.6 + V * 1.0 * f, .55 + shake(f, .03)[1]), (.6, 0, 2.2 + shake(f, .03)[2]), 3.1, .04)); rim((3, 1, 5), (0, -4, 1), 500, (.55, .75, 1), 2); rim((-5, -6, 3), (0, -4, 1), 260, (1, .4, .2), 1.2)

    def s_leap(n):
        roofs((0, 4.4), 1.1); skyline(6, -40, 60, (-95, -24), moon=((-120, 21, 24), 15), n=80); h = carry(Person("hero", "hero")); T0, SL = 6, .30; tt = [0.0]
        for f in range(1, n + 3): tt.append(tt[-1] + (1.0 if f < T0 + 3 else max(SL, 1 - .7 * ez((f - T0 - 3) / 5))))  # 踏みきってからスロー
        hy = lambda f: -1.75 + .29 * (tt[f] if f >= 0 else f)
        for f in range(-1, n + 2):
            t = tt[f] if f >= 0 else f; ta = t - T0; y = -1.75 + .29 * t; air = max(0, ta) / 24
            if ta < 0: h.set(run(PH(t, -1.57 - PH(T0))), (0, y, 0), 0, f, ground=0)
            else: q = mix(mix(run(PH(t, -1.57 - PH(T0))), P.LEAP, ta / 5), run(PH(9.7, 0), .8, 6), (ta - 13) / 9); q["dz"] = .03 + 3.55 * air - 4.9 * air * air * 1.18; sw = math.sin(f * .55); q["tBL"] = (q["tBL"][0] + 7 * sw, 6, 0); q["tBR"] = (q["tBR"][0] - 6 * sw, -6, 0); h.set(q, (0, y, 0), 0, f)
        splash((0, -.1, .02), T0, 60, 2.2, .7, .012, (0, 1.4), 4, slow=.42, life=40)
        c = camera(34, 2.4); cam_fn(c, n, lambda f: ((5.5 - .010 * f, 1.0 + .75 * hy(f), .55 + .004 * f), (0, .35 + .92 * hy(f), 1.30), 5.5, -.07 + .0012 * f)); rim((-4, 4.5, 4), (0, 2, 1.4), 700, (.6, .8, 1), 1.6); rim((4.5, -1.5, 3), (0, 1.8, 1.5), 210, (1, .62, .38), 1.2); rim((0, 2.2, -9), (0, 2.2, 0), 2400, (1, .55, .25), 3)

    def s_land(n):
        roofs((-6, -2.4), 0); skyline(9, -90, -14, (-60, 60), n=60); h = carry(Person("hero", "hero"))
        for f in range(-1, n + 2):
            u = ez((f - 1) / 3.5); q = mix(P.LEAP, P.CROUCH, (f + 1) / 4.5); h.set(q, (0, 0, 0), 0, None, ground=0); g0 = -h.low - .95; q["dz"] = g0 + .55 * max(0, 1 - (f + 1) / 4); h.set(q, (0, -.55 + .10 * min(f, 4) + .03 * max(0, f - 4), .0), 0, f)
        splash((0, .15, .02), 3, 130, 3.4, 1.15, .012, (0, .8), 8, life=14); c = camera(28, 2.0); cam_fn(c, n, lambda f: ((.75, 2.45 - .02 * f, .24 + shake(f, .05)[1] * (3 <= f < 9)), (0, 0, .82 + shake(f, .05)[0] * (3 <= f < 9)), 2.5, .10)); rim((-1.5, -4, 3.5), (0, 0, .8), 520, (.55, .8, 1), 1.5); rim((3, .8, 1.6), (0, 0, .8), 120, (1, .58, .36), .8)

    def s_car(n):
        W.street(-14, 80, (22,), seed=61, wet=.60); h = carry(Person("hero", "hero")); s0 = stand(0, 1); s0["root"] = (-8, 0, 0); s0["thR"] = (34, 4, 0); s0["shR"] = (-44, 0, 0); s0["ftR"] = (10, 0, 0); s0["thL"] = (-14, -6, 0); s0["shL"] = (-16, 0, 0); s0["uaL"] = (20, 34, 0); s0["faL"] = (40, 0, 0); s0["uaR"] = (-10, -34, 0); s0["faR"] = (46, 0, 0)
        for f in range(-1, n + 2): u = (f - 12) / 8; h.set(mix(run(PH(f, .4)), s0, u), (-.35, -4.6 + (V * f if f < 12 else V * 12 + .9 * (1 - math.exp(-(f - 12) / 4))), 0), 0, f, ground=0)
        e = W.car(beam=16000)
        def pos(f): t = min(1, max(0, f / 37)); s = 1 - (1 - t) ** 2.0; return (1.6 - 1.9 * ez((t - .25) / .75), 44 - 39.6 * s, 0), math.pi + math.radians(82) * ez((t - .38) / .62) 
        for f in range(-1, n + 2): p, r = pos(f); e.location = p; e.rotation_euler = (0, .035 * ez((f - 18) / 10) * (1 - ez((f - 36) / 5)), r); e.keyframe_insert("location", frame=f); e.keyframe_insert("rotation_euler", frame=f)
        for f in range(16, 38, 3): p, r = pos(f); q = p[0] + 1.4 * math.sin(r), p[1] - 1.4 * math.cos(r); splash((q[0], q[1], .05), f, 40, 3.2, 1.0, .018, (0, -3.0), f, life=16)
        c = camera(30, 2.2); cam_fn(c, n, lambda f: ((.55 + shake(f, .015)[0], -7.0 + .035 * f, .50 + shake(f, .012)[1]), (-.05, 2, 1.12), lerp(3.4, 6.5, ez((f - 20) / 12)), .04 - .08 * f / n)); rim((3, -1, 4), (0, -2, 1), 150, (1, .35, .2), 1.2); rim((-1, 8.5, 5.5), (0, 4, .6), 900, (.5, .8, 1), 2.0); rim((4, 0, 3), (0, 4.4, .8), 260, (1, .45, .25), 1.6)

    def s_legs(n):
        W.street(-60, 20, (-22,), seed=71, wet=.62); _, ps = chase(n, 11, -26, V, 21, 1.6, (-1.5, 6), hero=False, agents=.9)
        for i, p in enumerate(ps):
            for f in range(2 + i % 5, n, 6): splash((p.p[0], -26 + p.p[1] + V * f + .3, .01), f, 14, 1.8, 1, .009, (0, .8), f + i)
        c = camera(34, 1.8); cam_fn(c, n, lambda f: ((-.95, -21.2 + V * f, .16), (.2, -26 + V * f, .52), 3.6, .12)); rim((3, -20, 3), (0, -24, .3), 420, (1, .3, .2), 1.4); rim((-3, -29, 3), (0, -24, .3), 420, (.5, .8, 1), 1.4)

    def s_face(n):
        W.street(-70, 10, (), seed=73, wet=.58); chase(n, 9, -34, V, 23, 2.4, (2.2, 8)); c = camera(96, 4.0); cam_fn(c, n, lambda f: ((1.5, -28.6 + V * f + shake(f, .02)[1], 1.42), (.1 + shake(f, .03)[0], -34 + V * f + .3, 1.47 + shake(f, .025)[2]), 5.5, -.04))
        rg = link(bpy.data.objects.new("rig", None)); a = rim((-1.8, -33, 2.5), (.1, -33.6, 1.5), 90, (1, .35, .22), .7); b = rim((2.2, -32, 2.2), (.1, -33.6, 1.5), 80, (.55, .85, 1), .7); a.parent = rg; b.parent = rg
        for f in (-1, n + 1): rg.location = (0, V * f, 0); rg.keyframe_insert("location", frame=f)
        linear(rg)

    def s_clock(n):
        W.street(0, 36, (12,), seed=3, wet=.6); W.screen(states=[(W.clock_tex("00:00:51", True), 0), (W.clock_tex("00:00:55", True), 5)], power=5)
        c = camera(30, 4); cam_fn(c, n, lambda f: ((-2.0, 8 + .45 * f, 1.0), (0, 36, 10.5), 25, .10 - .008 * f))

    def s_ring(n):
        W.street(-24, 34, (0,), seed=81, wet=.63); h = carry(Person("hero", "hero")); s0 = stand(0, 1); s0["root"] = (-3, 0, 0); s0["thL"] = (6, -9, 0); s0["thR"] = (-6, 9, 0); s0["uaL"] = (4, 14, 0); s0["uaR"] = (0, -14, 0)
        for f in range(-1, n + 2): q = dict(s0); q["head"] = (2, 0, 38 * math.sin(f / n * 5.2)); q["chest"] = (-2, 0, 14 * math.sin(f / n * 5.2)); q["tBL"] = (-5 + 3 * math.sin(f * .3), 0, 0); q["tBR"] = (-5 - 3 * math.sin(f * .3), 0, 0); h.set(q, (0, 0, 0), .0, f, ground=0)
        N = 34
        for i, p in enumerate(crowd(N, 91, lambda i, r: (2 * math.pi * (i + r.uniform(-.25, .25)) / N, r.uniform(4.9, 6.6)), .75)):
            for f in range(-1, n + 2):
                R = p.p[1] - .034 * f; a = p.p[0]; q = run(PH(f * .5, p.o), .36, 5); q["faL"] = q["faR"] = (34, 0, 0); p.set(q, (R * math.cos(a), R * math.sin(a), 0), a + math.pi / 2, f, ground=0)
        for x, y, r in ((-2.4, 11.5, math.pi + .20), (2.6, 12.5, math.pi - .2), (-2.8, -12, -.2), (2.4, -13, .16)): e = W.car(f"c{x}{y}", beam=2600); e.location = (x, y, 0); e.rotation_euler = (0, 0, r)
        def cp(f): a = -1.95 + .55 * f / n; u = f / n; return (3.9 * math.cos(a), 3.9 * math.sin(a), 1.0 + 1.5 * max(0, u) ** 1.5)
        c = camera(26, 2.8); cam_fn(c, n, lambda f: (cp(f), (0, 0, 1.25 - .1 * f / n), 3.9, .03)); rim((0, 0, 9), (0, 0, 0), 210, (.7, .87, 1), 1.0)

    def s_gone(n):
        W.street(-14, 36, (0,), wet=.62); W.screen(states=[(W.clock_tex("00:01:00", False, "市内監視カメラ 復旧"), 0)], power=4); e = link(bpy.data.objects.new("e", None)); e.location = (.02, -2.1, .02); e.rotation_euler = (0, 0, .42)
        bpy.data.objects.remove(e); e = briefcase(); e.location = (-.12, -1.75, .43 * 1.15); e.rotation_euler = (0, 0, -.38 + math.pi / 2); e.scale = (1.15,) * 3
        c = camera(26, 1.8); cam_fn(c, n, lambda f: ((.55 - .004 * f, -4.35 + .014 * f, .34), (0, 6, 2.9), 2.2, 0)); rim((1.5, -.2, 2.2), (0, -2.1, 0), 46, (.55, .85, 1), .6); rim((-1.6, -1.2, 1.6), (0, -2.1, 0), 30, (1, .4, .2), .6)

    def pov(n, h, dirs, lens=18, fst=5.0, fill=16, fwd=0.0):
        """一人称: 頭の位置にカメラ。dirs(f) -> (左右の向き 度, 上下 度, 傾き 度)"""
        m = h.ob.modifiers.new("m", "MASK"); m.vertex_group = "head"; m.invert_vertex_group = True; c = camera(lens, fst); eyes = [e + Vector((0, fwd, 0)) for e in h.eyes]
        def fn(f):
            e = eyes[f + 1]; y, p, r = (math.radians(v) for v in dirs(f)); d = Vector((-math.sin(y) * math.cos(p), math.cos(y) * math.cos(p), math.sin(p))); return tuple(e), tuple(e + d), 4.0, r
        cam_fn(c, n, fn); a = rim((0, 0, 0), (0, 1, -.35), fill, (.75, .88, 1), .5); b = rim((0, 0, 0), (0, 1, -.35), fill * 1.2, (1, .5, .3), .4)
        for f in range(-1, n + 2):
            for l, o in ((a, (-.7, -.1, .35)), (b, (.8, .1, .25))): l.location = eyes[f + 1] + Vector(o); l.keyframe_insert("location", frame=f)
        return c

    def arms(q, ph, up=46):
        """腕の振りを、視界に入る高さまで上げる"""
        for S, o in (("R", 0), ("L", math.pi)): sw = -math.sin(ph + o); q["ua" + S] = (up + 27 * sw, (-4 if S == "R" else 4), 0); q["fa" + S] = (62 + 12 * sw, 0, (16 if S == "R" else -16))
        q["chest"] = (0, 0, -9 * math.sin(ph)); return q

    def s_prun(n):
        W.street(-96, 30, (-14, -40), seed=41, wet=.58); h = carry(Person("hero", "hero")); h.eyes = []; Y0 = -44
        for f in range(-1, n + 2): h.set(arms(run(PH(f, .6), 1.0, 10), PH(f, .6)), (.1, Y0 + V * f, 0), 0, f, ground=0); h.eyes.append(h.eye.copy())
        r0 = random.Random(5); slots = [(((i * .618 + .22) % 1 * 2 - 1) * 3.4, -1.35 - 6.0 * (i + r0.random() * .5) / 18) for i in range(18)]
        for i, p in enumerate(crowd(18, 77, lambda i, r: slots[i], .6)):  # うしろの追っ手。近い人は手をのばす
            for f in range(-1, n + 2):
                q = run(PH(f * p.v, p.o), 1, 14)
                if i % 3 == 0 or -p.p[1] < 3.4: S = "RL"[i % 2]; q["ua" + S] = (82 + 8 * math.sin(f * .5 + i), 0, 0); q["fa" + S] = (16, 0, 0)
                p.set(q, (p.p[0] + .1 * math.sin(f * .12 + p.o), Y0 + p.p[1] + V * 1.03 * f, 0), 0, f, ground=0)
        XY = [(-3.6, 7.0), (3.9, 9.5), (-2.2, 14.5), (2.4, 17), (-4.6, 19), (4.8, 21), (.6, 24)]
        for i, p in enumerate(crowd(7, 83, lambda i, r: XY[i], .3)):  # 前から向かってくる人
            for f in range(-1, n + 2): sx = -.030 * p.p[0] * min(f, 22) / 1.6; x, y = p.p[0] + sx * .8, Y0 + p.p[1] + (-.02 if i < 2 else -.10) * f; q = run(PH(f * .9, p.o), .85, 10); q["uaR"] = q["uaL"] = (74, 0, 0); q["faR"] = q["faL"] = (22, 0, 0); p.set(q, (x, y, 0), math.pi + math.atan2(x - .1, 6) * (1 if False else -1), f, ground=0)
        w = lambda f: 168 * (ez((f - 13) / 6) - ez((f - 31) / 6)); st = lambda f: math.sin(2 * PH(f, .6))
        pov(n, h, lambda f: (w(f) + 2.5 * math.sin(PH(f, .6)), -14 + 9 * (w(f) / 168) + 2.0 * st(f), 2.6 * math.sin(PH(f, .6)) - 7 * math.sin(math.pi * w(f) / 168)))
        rg = link(bpy.data.objects.new("rig", None)); L_ = [rim((-3, Y0 - 1.0, 4.2), (0, Y0 - 4.5, 1.2), 420, (.55, .8, 1), 1.2), rim((3.2, Y0 - 2, 3.6), (0, Y0 - 5, 1.2), 420, (1, .32, .2), 1.2), rim((0, Y0 + 9, 5), (0, Y0 + 7, 0), 260, (.7, .85, 1), 1.5)]
        for l in L_: l.parent = rg
        for f in (-1, n + 1): rg.location = (0, V * f, 0); rg.keyframe_insert("location", frame=f)
        linear(rg); e = W.car("pc", beam=4000); e.location = (2.6, -76, 0); e.keyframe_insert("location", frame=-1); e.location.y = -64; e.keyframe_insert("location", frame=n + 1); linear(e)

    def s_proof(n):
        roofs(); skyline(4, 14, 90, (-60, 60), moon=((9, 150, 44), 9)); h = carry(Person("hero", "hero")); h.eyes = []
        for f in range(-1, n + 2): h.set(arms(run(PH(f, 1.0), 1, 10), PH(f, 1.0)), (.1, -7.8 + V * 1.15 * f, 0), 0, f, ground=0); h.eyes.append(h.eye.copy())
        pov(n, h, lambda f: (2.5 * math.sin(PH(f, 1.0)) - 2, -9 + 2.2 * math.sin(2 * PH(f, 1.0)) - 9 * ez((f - 13) / 10), 3 * math.sin(PH(f, 1.0)))); rim((3, 5, 5), (0, -2, 0), 1500, (.55, .75, 1), 2); rim((-5, 0, 3), (0, -2, 0), 500, (1, .4, .2), 1.5)

    def s_pdown(n):
        roofs((0, 4.4), 1.1); skyline(6, 12, 60, (-60, 60), n=40); h = carry(Person("hero", "hero")); h.eyes = []
        for f in range(-1, n + 2): u = f / n; q = dict(P.LEAP); q["dz"] = .95 - 1.1 * (u - .45) ** 2; q["head"] = (0, 0, 0); q["thR"] = (74, 0, 0); q["shR"] = (-34, 0, 0); q["thL"] = (38 + 10 * u, -8, 0); q["shL"] = (-30, 0, 0); q["uaR"] = (62, -46, 0); q["uaL"] = (66, 42, 0); q["faR"] = q["faL"] = (18, 0, 0); q["tFR"] = (66, 0, 0); q["tFL"] = (36, 0, 0); h.set(q, (0, -.1 + 2.9 * u, 0), 0, f); h.eyes.append(h.eye.copy())
        G0 = -21.0; o = mesh("rd", [(-60, -.1, G0), (60, -.1, G0), (60, 4.5, G0), (-60, 4.5, G0)], [(0, 1, 2, 3)], W.m_road((), False, .62)); g = W.Geo()
        for x in np.arange(-40, 41, 5.0): g.box((x, .12, G0 + 4.0), (x + 1.8, .16, G0 + 4.8), int(x / 5) % 3); g.box((x + 2.2, 4.24, G0 + 3.4), (x + 4.4, 4.28, G0 + 4.3), (int(x / 5) + 1) % 3)
        g.make("al", [W.emit("a1", (1, .55, .2), 14), W.emit("a2", (1, .15, .12), 12), W.emit("a3", (.3, .8, 1), 12)]); r = random.Random(3)
        for z in np.arange(-18, -3, 3.0):  # 壁の窓
            for x in np.arange(-6.4, 6.5, 1.7):
                for y, s in ((.02, 1), (4.38, -1)):
                    if r.random() < .6: quad("wn", [(x, y, z), (x + .9, y, z), (x + .9, y, z + 1.3), (x, y, z + 1.3)], W.WIN())
        for i, p in enumerate(crowd(26, 19, lambda i, r: (r.uniform(-5, 5), r.uniform(.6, 3.9)), .6)): p.set(stand(p.o), (p.p[0], p.p[1], G0), p.o, None, ground=0); p.arm.location = (p.p[0], p.p[1], G0); p.arm.rotation_euler = (0, 0, p.o)
        for x, rr in ((-9, -math.pi / 2), (9.5, math.pi / 2)): e = W.car(f"c{x}", beam=9000); e.location = (x, 2.2, G0); e.rotation_euler = (0, 0, rr)
        rim((0, 2.2, G0 + 9), (0, 2.2, G0), 2600, (1, .72, .45), 3); pov(n, h, lambda f: (3 * math.sin(f * .1), -70 + .16 * f, 8 - .35 * f), 18, 8, 22, .34); rim((0, 8, 2), (0, 5, -1), 500, (.55, .75, 1), 2)

    def s_pslide(n): s_shutter(n, True)

    FN = {"cctv2": lambda n: s_cctv(n, True)}
    def setup(sc, haze):
        r = sc.render; r.engine = "CYCLES"; r.resolution_x, r.resolution_y = 720, 1280; r.resolution_percentage = int(os.environ.get("SC", 100)); r.fps = FPS; cy = sc.cycles; cy.device = "CPU"; cy.samples = int(os.environ.get("SPP", 12)); cy.use_adaptive_sampling = True; cy.adaptive_threshold = .04
        cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"; cy.denoising_input_passes = "RGB_ALBEDO_NORMAL"; cy.denoising_prefilter = "FAST"; cy.max_bounces = 4; cy.diffuse_bounces = 1; cy.glossy_bounces = 2; cy.transmission_bounces = 4; cy.transparent_max_bounces = 6; cy.caustics_reflective = cy.caustics_refractive = False; cy.sample_clamp_indirect = 3; cy.blur_glossy = .6; cy.use_light_tree = False
        r.use_motion_blur = True; r.motion_blur_shutter = .5; r.use_persistent_data = True; sc.view_layers[0].use_pass_mist = True; sc.world.mist_settings.start = 0; sc.world.mist_settings.depth = 150; sc.world.mist_settings.falloff = "LINEAR"; sc.view_settings.view_transform = "Raw"
        for m in bpy.data.materials:  # 小さな光は、光源としては数えない（映りこみには出る）。描画が速くなる
            if m.name.split(".")[0] in ("win", "lamp", "tl", "rd", "led", "hl", "las"): m.cycles.emission_sampling = "NONE"
        im = r.image_settings
        if hasattr(im, "media_type"): im.media_type = "MULTI_LAYER_IMAGE"
        im.file_format = "OPEN_EXR_MULTILAYER"; im.color_depth = "16"; im.exr_codec = "DWAB"
        if os.environ.get("THREADS"): r.threads_mode = "FIXED"; r.threads = int(os.environ["THREADS"])

    def one(name, stills=None):
        f0, f1, hz = SHOTS[name]; n = LEN[name]; d = f"{OUT}/{'pv' if stills else 'exr'}/{name}"; os.makedirs(d, exist_ok=True); fr = [round(float(u) * (n - 1)) for u in stills] if stills else range(OFF[name], OFF[name] + f1 - f0); path = lambda f: f"{d}/{f:03d}.exr"; todo = [f for f in fr if stills or not os.path.exists(path(f))]
        k, m = map(int, os.environ.get("PART", "0/1").split("/")); todo = [f for i, f in enumerate(todo) if i * m // len(todo) == k]
        if not todo: return
        sc = reset(); world((.02, .035, .07), .35); FN.get(name) and FN[name](n) or (name not in FN and globals()["s_" + name](n)); setup(sc, hz)
        exec(os.environ.get("TWEAK", ""), {**globals(), "sc": sc})
        for f in todo:
            sc.frame_set(f); t = path(f)[:-4] + ".tmp.exr"; sc.render.filepath = t; bpy.ops.render.render(write_still=True); os.replace(t, path(f))
    names = [n for n in SHOTS if n != "title"] if sys.argv[1] == "all" else sys.argv[1].split(",")
    if len(names) > 1:
        for n in names: subprocess.run([sys.executable, __file__, n, *sys.argv[2:]], check=False)
    else: one(names[0], sys.argv[3].split(",") if len(sys.argv) > 3 else None)
