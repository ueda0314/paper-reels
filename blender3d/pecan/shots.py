"""カット割り（24fps）。名前が p で始まるカットは一人称。(名前, コマ数, もや 1mあたり)"""
FPS = 24
CUTS = [
    # 前半: ギラついた世界（逃走）
    ("prun", 72, .012), ("face", 60, .012), ("coin", 60, .006), ("pclock", 60, .012), ("cap", 60, .006), ("mirror", 60, .010), ("ptrophy", 60, .010), ("swarm", 72, .003), ("pant", 84, .012),
    # 光
    ("plight", 66, .010), ("beam", 60, .004), ("preach", 78, .010),
    # 後半: 柔らかい世界（居場所）
    ("popen", 132, .0035), ("ptree", 60, .002), ("pcoop", 60, .004), ("ppotato", 66, .002), ("pnegi", 48, .004), ("pkaki", 54, .003), ("ppizza", 66, .002), ("ptable", 126, .003), ("home", 108, .0022)]
SHOTS, _f = {}, 0
for _n, _d, _h in CUTS: SHOTS[_n] = (_f, _f + _d, _h); _f += _d
END = _f
if __name__ == "__main__":
    for k, (a, b, _) in SHOTS.items(): print(f"{k:8} {a:5} {a / FPS:6.2f} - {b / FPS:6.2f}")
