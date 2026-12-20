"""ズームアウト動物クイズ: 写真の一部から少しずつ引いていき、何の動物かを当てるリールを作る。

  python3 zoomquiz/make.py zoomquiz/eps/chameleon.json      # -> zoomquiz/out/<slug>.mp4
  python3 zoomquiz/make.py zoomquiz/eps/chameleon.json 0,4,20   # 指定秒の静止画だけ（out/<slug>_<秒>.jpg）

台本（eps/<名前>.json）:
  image   写真（img/ 内。CC0 など自由に使えるもの）
  start   いちばん寄ったときの中心（写真の幅・高さに対する割合 [x, y]）
  home    いちばん引いたとき（正解）の中心
  levels  [{"zoom": 倍率, "label": "見出し", "say": "読み上げ"}]  寄った順に並べる。最後に zoom 1 の正解場面が付く
  hook / answer / answer_say / fact / outro   読み上げと表示
ナレーションは experiments3d/voice.py（Google の無料枠 → VOICEVOX）を使う。
"""
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "experiments3d"))
from voice import Narrator, GoogleFailed  # noqa: E402

FONT = os.path.join(ROOT, "template/assets/fonts/NotoSansJP.ttf")
W, H, FPS = 1080, 1920, 30
TRANS = 1.1  # 引いていく時間（秒）
YELLOW, BG = (255, 226, 40), (14, 14, 18)


def font(size, weight="Black"):
    f = ImageFont.truetype(FONT, size)
    f.set_variation_by_name(weight)
    return f


def text(d, xy, s, size, fill=(255, 255, 255), stroke=0, sfill=(0, 0, 0), anchor="mm", weight="Black"):
    d.text(xy, s, font=font(size, weight), fill=fill, stroke_width=stroke, stroke_fill=sfill, anchor=anchor)


def ease(t):
    return t * t * (3 - 2 * t)


def wav_len(p):
    return float(subprocess.check_output(["ffprobe", "-v", "0", "-show_entries", "format=duration", "-of", "csv=p=0", p]))


def main():
    spec_path = sys.argv[1]
    stills = [float(x) for x in sys.argv[2].split(",")] if len(sys.argv) > 2 else None
    sp = json.load(open(spec_path))
    slug = sp["slug"]
    out = os.path.join(HERE, "out", slug)
    os.makedirs(out, exist_ok=True)
    img = Image.open(os.path.join(HERE, "img", sp["image"])).convert("RGB")
    IW, IH = img.size

    # 写真の枠: 正解場面で写真全体（またはできるだけ広く）が入る比率にする
    aspect = sp.get("aspect", IW / IH)
    BW = W
    BH = int(round(BW / aspect))
    BH = min(BH, 1000)
    BY = sp.get("box_y", 560)
    # zoom 1 のときに写真から切り出す大きさ（枠と同じ比率で、写真に収まる最大）
    cw1 = min(IW, IH * BW / BH)
    ch1 = cw1 * BH / BW

    # ---- ナレーション ----
    lines = [sp["hook"]] + [lv["say"] for lv in sp["levels"]] + ["正解は…", sp["answer_say"], sp["fact"], sp["outro"]]
    items = [{"text": t, "speed": sp.get("speed", 1.1), "vv": {"prePhonemeLength": 0.05, "postPhonemeLength": 0.1}} for t in lines]
    nar = Narrator(slug, items, os.path.join(out, "cache"), gvoice=sp.get("gvoice"))

    def synth_all():
        ds = []
        for i in range(len(lines)):
            p = os.path.join(out, f"vo{i}.wav")
            nar.synth(i, p)
            ds.append(wav_len(p))
        return ds
    try:
        dur = synth_all()
    except GoogleFailed as ex:
        nar.fallback(ex)
        dur = synth_all()
    finally:
        nar.finish()

    # ---- タイムライン ----
    # 場面: ("hold", level番号, 長さ) / ("trans", from, to, 長さ) / ("reveal", 長さ)
    segs, vo_at, t = [], [], 0.0
    zooms = [lv["zoom"] for lv in sp["levels"]] + [1.0]
    # 最初の場面: フック → レベル1の見出し
    for i, lv in enumerate(sp["levels"]):
        start = t
        if i == 0:
            vo_at.append((0, t + 0.3))
            t += 0.3 + dur[0] + 0.25
        vo_at.append((1 + i, t))
        t += dur[1 + i] + 0.2
        count = sp.get("count", 2.5)
        t += count  # 考える時間（カウントダウン）
        segs.append(("hold", i, start, t, t - count))
        segs.append(("trans", i, t, t + TRANS))
        t += TRANS
    # 正解
    r0 = t
    vo_at.append((len(sp["levels"]) + 1, t + 0.2))  # 正解は…
    t += 0.2 + dur[len(sp["levels"]) + 1] + 0.5
    ans_t = t
    vo_at.append((len(sp["levels"]) + 2, t))
    t += dur[len(sp["levels"]) + 2] + 0.35
    fact_t = t
    vo_at.append((len(sp["levels"]) + 3, t))
    t += dur[len(sp["levels"]) + 3] + 0.4
    outro_t = t
    vo_at.append((len(sp["levels"]) + 4, t))
    t += dur[len(sp["levels"]) + 4] + 1.2
    segs.append(("reveal", r0, t))
    total = t

    # ---- 画像の切り出し ----
    sx, sy = sp["start"]
    hx, hy = sp["home"]
    zmax = zooms[0]

    def crop_at(z):
        a = math.log(z) / math.log(zmax) if zmax > 1 else 0  # 1=いちばん寄り, 0=全体
        cx = (hx + (sx - hx) * a) * IW
        cy = (hy + (sy - hy) * a) * IH
        cw, ch = cw1 / z, ch1 / z
        cx = min(max(cx, cw / 2), IW - cw / 2)
        cy = min(max(cy, ch / 2), IH - ch / 2)
        return img.resize((BW, BH), Image.LANCZOS, box=(cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2))

    def zoom_at(tt):
        for s in segs:
            if s[0] == "hold" and s[2] <= tt < s[3]:
                return zooms[s[1]]
            if s[0] == "trans" and s[2] <= tt < s[3]:
                k = ease((tt - s[2]) / (s[3] - s[2]))
                a, b = math.log(zooms[s[1]]), math.log(zooms[s[1] + 1])
                return math.exp(a + (b - a) * k)
        return 1.0

    # ---- 動かない部分（背景・見出し） ----
    base = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(base)
    glow = Image.new("RGB", (W // 4, H // 4), BG)
    ImageDraw.Draw(glow).ellipse((20, 60, W // 4 - 20, H // 4 - 60), fill=(70, 18, 18))
    base = glow.filter(ImageFilter.GaussianBlur(40)).resize((W, H), Image.BILINEAR)
    d = ImageDraw.Draw(base)
    text(d, (W // 2, BY - 230), sp.get("title", "この動物はなに？"), 104, YELLOW, 10)
    text(d, (W // 2, BY - 110), sp.get("sub", "ズームアウトクイズ"), 50, (255, 255, 255), 5, weight="Bold")

    def frame_overlay(tt):
        """場面ごとに変わる文字（レベル・カウントダウン・正解）"""
        ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        od = ImageDraw.Draw(ov)
        ly = BY + BH + 95
        for s in segs:
            if s[0] == "hold" and s[2] <= tt < s[3]:
                i = s[1]
                lv = sp["levels"][i]
                n = len(sp["levels"])
                text(od, (W // 2, ly), f"レベル{n - i}", 56, (255, 255, 255), 5, weight="Bold")
                if tt >= vo_at[1 + i][1]:  # ナレーションに合わせて見出しを出す
                    text(od, (W // 2, ly + 100), lv["label"], 76, YELLOW, 8)
                if tt >= s[4]:  # カウントダウン
                    left = s[3] - tt
                    k = left / (s[3] - s[4])
                    bw = int(760 * k)
                    od.rounded_rectangle((W // 2 - 380, ly + 185, W // 2 + 380, ly + 215), 15, fill=(255, 255, 255, 60))
                    if bw > 30:
                        od.rounded_rectangle((W // 2 - 380, ly + 185, W // 2 - 380 + bw, ly + 215), 15, fill=YELLOW + (255,))
                    od.ellipse((W - 190, BY + 30, W - 30, BY + 190), fill=(0, 0, 0, 170), outline=YELLOW + (255,), width=6)
                    text(od, (W - 110, BY + 110), str(int(math.ceil(left))), 100, (255, 255, 255), 0)
            if s[0] == "reveal" and tt >= s[1]:
                if tt < ans_t:
                    text(od, (W // 2, ly + 40), "正解は…", 92, (255, 255, 255), 8)
                else:
                    k = min(1, (tt - ans_t) / 0.25)
                    text(od, (W // 2, ly + 30), sp["answer"], int(110 * (0.7 + 0.3 * ease(k))), YELLOW, 10)
                    if sp.get("answer_sub"):
                        text(od, (W // 2, ly + 135), sp["answer_sub"], 48, (255, 255, 255), 5, weight="Bold")
                if tt >= fact_t:
                    for j, ln in enumerate(sp["fact_lines"]):
                        text(od, (W // 2, ly + 240 + j * 72), ln, 54, (255, 255, 255), 5, weight="Bold")
                if tt >= outro_t:
                    od.rectangle((0, BY + BH - 110, W, BY + BH - 20), fill=(0, 0, 0, 160))
                    text(od, (W // 2, BY + BH - 65), "どこで分かった？ コメントで教えてね", 52, YELLOW, 6, weight="Bold")
        text(od, (W - 30, BY + BH + 24), sp["credit"], 26, (200, 200, 200), 3, anchor="rm", weight="Regular")
        return ov

    def render(tt):
        fr = base.copy()
        z = zoom_at(tt)
        ph = crop_at(z)
        fr.paste(ph, (0, BY))
        ov = frame_overlay(tt)
        fr.paste(ov, (0, 0), ov)
        # 写真の枠線
        ImageDraw.Draw(fr).rectangle((0, BY - 4, W - 1, BY + BH + 3), outline=(255, 255, 255), width=4)
        return fr

    if stills:
        for s in stills:
            render(s).save(os.path.join(out, f"{slug}_{s}.jpg"), quality=88)
        print("total", round(total, 2))
        return

    # ---- 効果音（カウントの音・引く音・正解の音） ----
    sr = 48000
    sfx = np.zeros(int((total + 1) * sr), np.float32)

    def add(at, wave):
        i = int(at * sr)
        sfx[i:i + len(wave)] += wave[: len(sfx) - i]

    tt_ = np.arange(int(0.07 * sr)) / sr
    tick = (np.sin(2 * np.pi * 1500 * tt_) * np.exp(-tt_ * 60) * 0.35).astype(np.float32)
    tw = np.arange(int(TRANS * sr)) / sr
    noise = np.random.default_rng(1).standard_normal(len(tw)).astype(np.float32)
    whoosh = np.convolve(noise, np.ones(40) / 40, "same") * np.sin(np.pi * tw / TRANS) ** 2 * 0.25
    td = np.arange(int(1.2 * sr)) / sr
    ding = sum(np.sin(2 * np.pi * f * td) for f in (880, 1320, 1760)) * np.exp(-td * 3.5) * 0.18
    for s in segs:
        if s[0] == "hold":
            for k in range(int(round(s[3] - s[4]))):
                add(s[4] + k, tick)
        if s[0] == "trans":
            add(s[2], whoosh.astype(np.float32))
    add(ans_t, ding.astype(np.float32))
    import wave
    def write_wav(p, a):
        a = np.clip(a, -1, 1)
        with wave.open(p, "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
            w.writeframes((a * 32767).astype(np.int16).tobytes())
    write_wav(os.path.join(out, "sfx.wav"), sfx)

    ins, filt = [], []
    for k, (i, at) in enumerate(vo_at):
        ins += ["-i", os.path.join(out, f"vo{i}.wav")]
        filt.append(f"[{k}:a]aresample=48000,adelay={int(at * 1000)}:all=1[a{k}]")
    n = len(vo_at)
    ins += ["-i", os.path.join(out, "sfx.wav")]
    filt.append("".join(f"[a{k}]" for k in range(n)) + f"amix=inputs={n}:normalize=0,volume=1.5[vo]")
    filt.append(f"[{n}:a]volume=0.8[s];[vo][s]amix=inputs=2:normalize=0,loudnorm=I=-15:TP=-1.5,apad=whole_dur={total:.3f}[o]")
    mix = os.path.join(out, "mix.wav")
    subprocess.run(["ffmpeg", "-y", "-v", "error", *ins, "-filter_complex", ";".join(filt), "-map", "[o]", "-ar", "48000", "-t", f"{total:.3f}", mix], check=True)

    # ---- 映像 ----
    mp4 = os.path.join(out, f"{slug}.mp4")
    p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-i", mix, "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-profile:v", "high",
                          "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", mp4], stdin=subprocess.PIPE)
    nf = int(total * FPS)
    for f in range(nf):
        p.stdin.write(render(f / FPS).tobytes())
    p.stdin.close()
    p.wait()
    print("done", mp4, round(total, 2), "s")
    print("声:", nar.engine, "クレジット:", nar.credit())


if __name__ == "__main__":
    main()
