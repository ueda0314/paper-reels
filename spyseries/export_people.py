"""blender3d/spy/people.py の人物メッシュを、軽くして Three.js 用の JSON にする（Blender の描画は使わない）。bpy の入った python で1回だけ動かす"""
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f"{H}/../blender3d", f"{H}/../blender3d/spy"]; sys.dont_write_bytecode = True
import numpy as np, people as P
base = P.loft; out = {"bones": [[b, p, list(h)] for b, (p, h) in P.BONES.items()]}
hq = lambda n, q: (.95 if q > .4 else .7) if n == 72 else q  # 顔は目とまゆが崩れない細かさを残す
for kind, q, coat in (("coat", .5, True), ("suit", .36, False)):
    P.loft = lambda keys, n, axis="z", pw=2.0, seg=36, q=q: base(keys, max(3, round(n * hq(n, q))), axis, pw, max(6, round(seg * hq(n, q) / 2) * 2))
    p = P.body(coat); V = np.concatenate(p.V); names = list(P.BONES); W = np.zeros((len(V), len(names)))
    for off, n, w in p.W:
        for b, a in w.items(): W[off:off + n, names.index(b)] += np.asarray(a)
    I = np.argsort(-W, 1)[:, :4]; X = np.take_along_axis(W, I, 1); X /= X.sum(1, keepdims=True) + 1e-9; T = {}
    for f, m in zip(p.F, p.mat):
        y, z = V[list(f)].mean(0)[1:]; m = 8 if m == 2 and z > 1.4 else 9 if m == 3 and z < 1.717 and y > .055 else int(m)  # 8 顔 9 目とまゆ
        for i in range(1, len(f) - 1): T.setdefault(m, []).extend([f[0], f[i], f[i + 1]])
    out[kind] = {"v": np.round(V, 4).ravel().tolist(), "si": I.ravel().tolist(), "sw": np.round(X, 3).ravel().tolist(), "f": {str(k): v for k, v in T.items()}}; print(kind, len(V), {k: len(v) // 3 for k, v in T.items()})
json.dump(out, open(f"{H}/people.json", "w"), separators=(",", ":"))
