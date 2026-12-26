"""料理当てクイズの動画を作る（experiments3d/ で実行）

  python3 food_build.py <ep> voice                声と timed.json（場面の開始秒）と効果音だけ
  python3 food_build.py <ep> stills m1:1.5 ans:3  「場面:秒」の静止画を並べた一覧 → eps/<ep>/out/sheet.jpg
  python3 food_build.py <ep> all                  声 → 全コマ描画 → 音と合わせて eps/<ep>/out/<ep>.mp4（4コアで約10分）
  python3 food_build.py <ep> motion               描画済みのコマを0.4秒おきに並べた一覧 → eps/<ep>/out/motion.jpg
  python3 food_build.py <ep> redraw m5 ans        直した場面だけ描き直して書き出す（場面の長さが変わったときは all）

描画は150コマずつに分けて並列で行い、途中で止まっても all をもう一度実行すれば続きから始まる（描いた後に scene.js や台本を
変えたときは、redraw を使うか eps/<ep>/out/frames を消してから all）。出典の場面は 0.6 秒より後が静止画なので、1コマを使い回す。
"""
import glob, json, math, os, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
FPS, WORKERS = 30, int(os.environ.get("WORKERS", "4"))
ENV = dict(os.environ)
ENV.setdefault("NODE_PATH", "/opt/node22/lib/node_modules")  # playwright の置き場所


def load(ep):
    return json.load(open(f"eps/{ep}/out/timed.json"))


def tempo(ep):  # 台本の "tempo": 1.15 なら、声・音・映像をまとめて1.15倍の速さにする
    return json.load(open(f"eps/{ep}/script.json")).get("tempo", 1)


def voice(ep):
    subprocess.run([sys.executable, "tts.py", ep], check=True)
    subprocess.run([sys.executable, "sfx.py", f"eps/{ep}/out/timed.json", f"eps/{ep}/out/sfx.wav"], check=True)


def sheet(files, labels, out, cols, w, h):
    from PIL import Image, ImageDraw
    S = Image.new("RGB", (cols * w, -(-len(files) // cols) * h))
    for k, f in enumerate(files):
        im = Image.open(f); im.draft("RGB", (w * 2, h * 2)); x, y = k % cols * w, k // cols * h
        S.paste(im.convert("RGB").resize((w, h)), (x, y)); ImageDraw.Draw(S).text((x + 4, y + 4), labels[k], fill=(255, 0, 0))
    S.save(out, quality=88); print(out)


def stills(ep, marks):
    st = {s["id"]: s["start"] for s in load(ep)["scenes"]}
    ts = [round(st[m.split(":")[0]] + float(m.split(":")[1]), 2) for m in marks]
    d = f"eps/{ep}/out/stills"; shutil.rmtree(d, ignore_errors=True)
    r = subprocess.run(["node", "shot.js", ep, d, str(FPS), ",".join(f"{t:g}" for t in ts)], env=ENV, capture_output=True, text=True)
    err = [l for l in (r.stdout + r.stderr).splitlines() if "[err]" in l or "Error" in l]
    if r.returncode or err:
        sys.exit("\n".join(err) or r.stderr)
    sheet([f"{d}/t{t:g}.jpg" for t in ts], marks, f"eps/{ep}/out/sheet.jpg", min(6, len(ts)), 330, 587)


def layout(ep):
    T, fps = load(ep), FPS / tempo(ep)  # 場面の秒は元の速さのまま。1コマで進む秒だけを大きくする
    s = {x["id"]: x for x in T["scenes"]}
    return math.ceil((s["cite"]["start"] + .6) * fps), math.ceil(s["outro"]["start"] * fps), math.ceil(T["total"] * fps)


def draw(ep, ranges, resume):
    d = f"eps/{ep}/out/frames"; os.makedirs(d, exist_ok=True)
    jobs = [(i, min(b, i + 149)) for a, b in ranges for i in range(a, b + 1, 150)]

    def one(j):
        e = dict(ENV, FROM=str(j[0]), TO=str(j[1]))
        if resume:
            e["RESUME"] = "1"
        r = subprocess.run(["node", "shot.js", ep, d, str(FPS / tempo(ep))], env=e, capture_output=True, text=True)
        bad = [l for l in (r.stdout + r.stderr).splitlines() if "[err]" in l]
        if r.returncode or bad:
            raise RuntimeError(f"コマ {j}: " + ("\n".join(bad) or r.stderr[-800:]))
        print("描画", j, flush=True)
    with ThreadPoolExecutor(WORKERS) as ex:
        list(ex.map(one, jobs))


def finish(ep):
    T = load(ep); a, b, n = layout(ep); D = f"eps/{ep}/out"
    for i in range(a + 1, b):
        shutil.copy(f"{D}/frames/{a:05d}.jpg", f"{D}/frames/{i:05d}.jpg")
    for f in glob.glob(f"{D}/frames/*.jpg"):  # 前の版が長かったときの余りを消す
        if int(os.path.basename(f)[:5]) >= n:
            os.remove(f)
    miss = [i for i in range(n) if not os.path.exists(f"{D}/frames/{i:05d}.jpg")]
    if miss:
        sys.exit(f"足りないコマが {len(miss)} 枚あります（{miss[:5]} …）。all をもう一度実行してください")
    k = len(T["scenes"]); ins = [x for i in range(k) for x in ("-i", f"{D}/vo{i}.wav")]
    f = ";".join(f"[{i}:a]aresample=48000,adelay={int(s['start'] * 1000)}:all=1[a{i}]" for i, s in enumerate(T["scenes"]))
    f += ";" + "".join(f"[a{i}]" for i in range(k)) + f"amix=inputs={k}:normalize=0,apad=whole_dur={T['total']}[vo]"
    ff = ["ffmpeg", "-y", "-v", "error"]
    subprocess.run([*ff, *ins, "-filter_complex", f, "-map", "[vo]", "-ac", "1", "-ar", "48000", f"{D}/vo.wav"], check=True)
    # 声が出ている間は効果音を下げ、全体を -15 LUFS にそろえる
    subprocess.run([*ff, "-i", f"{D}/vo.wav", "-i", f"{D}/sfx.wav", "-filter_complex",
                    "[1:a]volume=0.55[s];[s][0:a]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=300[sd];"
                    f"[0:a]volume=1.6[v];[v][sd]amix=inputs=2:normalize=0,atempo={tempo(ep)},loudnorm=I=-15:TP=-1.5[o]",
                    "-map", "[o]", "-ar", "48000", f"{D}/mix.wav"], check=True)
    subprocess.run([*ff, "-framerate", str(FPS), "-i", f"{D}/frames/%05d.jpg", "-i", f"{D}/mix.wav", "-c:v", "libx264", "-preset", "slow",
                    "-crf", "19", "-pix_fmt", "yuv420p", "-profile:v", "high", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
                    "-shortest", f"{D}/{ep}.mp4"], check=True)
    print(f"完成 {D}/{ep}.mp4  {n / FPS:.1f}秒")


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    ep, cmd, rest = sys.argv[1], sys.argv[2], sys.argv[3:]
    if cmd == "voice":
        voice(ep)
    elif cmd == "stills":
        stills(ep, rest)
    elif cmd == "all":
        voice(ep); a, b, n = layout(ep); draw(ep, [(0, a), (b, n - 1)], True); finish(ep)
    elif cmd == "redraw":
        old = layout(ep); voice(ep); T = load(ep)
        if layout(ep) != old:
            sys.exit("場面の長さが変わったので、eps/<ep>/out/frames を消して all を実行してください")
        a, b, n = old; R = []
        for i, s in enumerate(T["scenes"]):
            if s["id"] in rest:
                fps = FPS / tempo(ep); x = int(s["start"] * fps); y = min(n - 1, math.ceil((s["start"] + s["len"]) * fps))
                R.append((x, a if s["id"] == "cite" else y))
        draw(ep, R, False); finish(ep)
    elif cmd == "motion":
        F = sorted(glob.glob(f"eps/{ep}/out/frames/*.jpg"))[::12]
        sheet(F, [f"{int(os.path.basename(f)[:5]) / FPS:.1f}s" for f in F], f"eps/{ep}/out/motion.jpg", 16, 124, 220)
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
