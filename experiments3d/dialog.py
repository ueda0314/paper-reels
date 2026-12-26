"""会話の場面: ナレーションの代わりに、何人かの声（VOICEVOX）を時刻を決めて重ねた音声を作る。

台本の書き方:
  "cast": {"w1": {"speaker": 2, "name": "四国めたん", "group": "women", "gain": 1.0}, ...}
  場面 {"id": "party", "dialog": [{"who": "w1", "at": 0.2, "text": "..."}, ...], "capWho": ["w1"]}
      at   場面の頭からの秒。書かなければ、同じ group の前のせりふの 0.12 秒あと
      gain その1行だけの音量（cast の gain に掛ける）
  場面 {"id": "replay", "replay": {"scene": "party", "from": 3, "to": 8, "gain": {"women": 0.1}}}
      前の会話の一部を、group ごとに音量を変えて流し直す（せりふも間合いも同じ音を使う）
どちらも場面に "lines"（who / at / dur / text）が付くので、scene.js の口の動きや字幕に使える。
"""
import io, os, wave
import numpy as np
from voice import _cache_path, _voicevox

SR = 24000  # VOICEVOX の出力


def is_dialog(s):
    return "dialog" in s or "replay" in s


def _read(b):
    w = wave.open(io.BytesIO(b))
    assert w.getframerate() == SR and w.getnchannels() == 1 and w.getsampwidth() == 2
    return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768


def _line(c, text, cache):
    speed, vv = c.get("speed", 1.1), {"prePhonemeLength": 0.02, "postPhonemeLength": 0.05, **c.get("vv", {})}
    p = _cache_path(cache, "voicevox", c["speaker"], speed, vv, text)
    if not os.path.exists(p):
        b = _voicevox(text, c["speaker"], speed, vv)
        with open(p, "wb") as f:
            f.write(b)
    with open(p, "rb") as f:
        return _read(f.read())


def _tracks(s, cast, cache):
    """せりふごとの (行の情報, 音)。音量は cast と行の gain を掛けたもの"""
    end, out = {}, []
    for l in s["dialog"]:
        c = cast[l["who"]]
        a = _line(c, l.get("yomi", l["text"]), cache)
        a = a / max(1e-6, float(np.sqrt(np.mean(a[np.abs(a) > 0.01] ** 2)))) * 0.09  # 声ごとの大きさをそろえる
        at = l.get("at", end.get(c["group"], 0.0) + 0.12)
        end[c["group"]] = at + len(a) / SR
        out.append(({"who": l["who"], "at": round(at, 3), "dur": round(len(a) / SR, 3), "text": l["text"]},
                    a * c.get("gain", 1.0) * l.get("gain", 1.0)))
    return out


def render(s, scenes, cast, cache, path):
    r = s.get("replay")
    src = next(x for x in scenes if x["id"] == r["scene"]) if r else s
    tr = _tracks(src, cast, cache)
    total = max(l["at"] + l["dur"] for l, _ in tr)
    x = np.zeros(int(total * SR) + SR, np.float32)
    for l, a in tr:
        i = int(l["at"] * SR)
        x[i:i + len(a)] += a * (r["gain"].get(cast[l["who"]]["group"], 1.0) if r else 1.0)
    t0, t1 = (r["from"], r["to"]) if r else (0.0, total)
    x = x[int(t0 * SR):int(t1 * SR)]
    f = min(len(x) // 2, int(0.08 * SR)) if r else 0
    if f:  # 途中から切り出すときのプツッという音を防ぐ
        x[:f] *= np.linspace(0, 1, f)
        x[-f:] *= np.linspace(1, 0, f)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
    lines = [dict(l, at=round(l["at"] - t0, 3)) for l, _ in tr if l["at"] < t1 and l["at"] + l["dur"] > t0]
    return dict(s, say=s.get("say", ""), lines=lines)


def credits(scenes, cast):
    who = {l["who"] for s in scenes for l in s.get("dialog", [])}
    return list(dict.fromkeys(f"VOICEVOX:{c['name']}" for k, c in cast.items() if k in who))
