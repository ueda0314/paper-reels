"""リールの表紙（サムネイル）画像を作る（Pillow と ffmpeg だけ）

  python3 -I pipeline/thumb.py <script.json> <動画.mp4> <出力.jpg>

script.json の "thumb" を使う:
  "thumb": {
    "q":  ["急いでいる時", "倒れた人を", "助けますか？"],   # 大見出し（1行8文字くらいまで、3〜4行）
    "t":  40.5,                                        # 動画の何秒目の場面を中央に使うか
    "by": "Darley & Batson",                           # 下に小さく出す著者（任意）
    "year": 1973,                                      # 任意。無ければ出典の文から拾う
    "band": [540, 1290],                               # 任意。動画(1080x1920)から切り出す縦の範囲
    "tag": "古典落語", "stamp": "つづく…"                 # 任意。上の帯と判の文字（実験以外の動画用）
  }
"thumb" が無いときは、冒頭フックの見出し（scenes[0].head）と動画の 1/3 地点の場面を使う。

デザイン: 黒に近い背景 + 赤いにじみ、黄色の極太見出し（赤と黒の二重フチ）、
実験の1場面を少し傾けた「記録写真」風カードで見せ、角に赤い「結果は…？」の判。
Instagram のプロフィール一覧（3:4 で上下が切れる）でも見出しとカードが残る位置に置く。
"""
import json, os, random, re, subprocess, sys, tempfile

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

W, H = 1080, 1920
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, "..", "template", "assets", "fonts", "NotoSansJP.ttf")
YELLOW_TOP, YELLOW_BOTTOM = (255, 247, 150), (255, 210, 0)
RED = (225, 30, 30)
INK = (10, 8, 10)


def font(size, weight="Black"):
    f = ImageFont.truetype(FONT, size)
    f.set_variation_by_name(weight)
    return f


def spec(script):
    th = dict(script.get("thumb") or {})
    if not th.get("q"):
        th["q"] = script["scenes"][0]["head"]
    if not th.get("year"):
        m = re.search(r"\((\d{4})\)", script.get("citation", {}).get("text", ""))
        th["year"] = int(m.group(1)) if m else None
    return th


def grab(video, t):
    if t is None:
        dur = float(subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video]))
        t = dur / 3
    with tempfile.TemporaryDirectory() as d:
        p = os.path.join(d, "f.png")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", video, "-frames:v", "1", p], check=True)
        return Image.open(p).convert("RGB").resize((W, H))


def background():
    bg = Image.new("RGB", (W, H), (12, 10, 14))
    glow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(glow).ellipse((-200, 700, W + 200, 1700), fill=150)
    glow = glow.filter(ImageFilter.GaussianBlur(220))
    bg = Image.composite(Image.new("RGB", (W, H), (120, 10, 16)), bg, glow)
    # 細かいノイズ（ざらつき）
    rnd = random.Random(7)
    noise = Image.frombytes("L", (W // 2, H // 2), bytes(rnd.randrange(256) for _ in range(W * H // 4))).resize((W, H))
    bg = Image.blend(bg, Image.merge("RGB", (noise,) * 3), 0.05)
    # 四隅を暗く
    vig = Image.new("L", (W, H), 0)
    ImageDraw.Draw(vig).rectangle((60, 60, W - 60, H - 60), fill=255)
    vig = vig.filter(ImageFilter.GaussianBlur(160))
    return Image.composite(bg, Image.new("RGB", (W, H), (0, 0, 0)), vig)


def gradient(w, h, y0=0, y1=None):
    y1 = y1 or h
    g = Image.new("RGB", (1, h))
    for y in range(h):
        k = min(1, max(0, (y - y0) / max(1, y1 - y0)))
        g.putpixel((0, y), tuple(int(a + (b - a) * k) for a, b in zip(YELLOW_TOP, YELLOW_BOTTOM)))
    return g.resize((w, h))


def headline(img, lines, top, max_w=980, max_size=None, weight="ExtraBold"):
    """読みやすさ優先: 明るい黄色、細めの赤フチ + 太い黒フチ、字間を少し空けて字どうしのフチが潰れないようにする"""
    max_size = max_size or (140 if len(lines) <= 3 else 128)
    size = max_size
    while size > 60:
        f = font(size, weight)
        track = int(size * 0.04)
        widths = [sum(f.getlength(c) for c in l) + track * (len(l) - 1) for l in lines]
        if max(widths) <= max_w:
            break
        size -= 4
    red_w, ink_w = max(4, int(size * 0.05)), int(size * 0.13)
    gap = int(size * 1.2)
    y = top
    for line, lw in zip(lines, widths):
        pad = ink_w + 30
        layer = Image.new("RGBA", (int(lw) + pad * 2, size + pad * 2), (0, 0, 0, 0))
        mask = Image.new("L", layer.size, 0)
        ink = Image.new("L", layer.size, 0)
        red = Image.new("L", layer.size, 0)
        x = pad
        oy = pad - int(size * 0.1)
        for c in line:
            ImageDraw.Draw(ink).text((x, oy), c, font=f, fill=255, stroke_width=ink_w, stroke_fill=255)
            ImageDraw.Draw(red).text((x, oy), c, font=f, fill=255, stroke_width=red_w, stroke_fill=255)
            ImageDraw.Draw(mask).text((x, oy), c, font=f, fill=255)
            x += f.getlength(c) + track
        # 影 → 黒フチ → 赤フチ → 黄色の文字
        shadow = Image.new("RGBA", layer.size, (0, 0, 0, 0))
        shadow.putalpha(ink.point(lambda v: int(v * 0.85)))
        layer.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(8)), (0, 0))
        layer = Image.composite(Image.new("RGBA", layer.size, INK + (255,)), layer, ink)
        layer = Image.composite(Image.new("RGBA", layer.size, RED + (255,)), layer, red)
        top_y, bot_y = oy + int(size * 0.2), oy + int(size * 1.15)
        layer = Image.composite(gradient(layer.width, layer.height, top_y, bot_y).convert("RGBA"), layer, mask)
        img.alpha_composite(layer, (int((W - layer.width) / 2), y - pad + 6))
        y += gap
    return y


def card(img, frame, top, bottom, band=(540, 1290)):
    # 動画の上の見出し帯と下の字幕を避けて、3Dの場面だけ切り出す（band = 使う縦の範囲。上下に余れば中央を使う）
    crop = frame.crop((0, band[0], W, band[1]))
    cw = 900
    full = int(crop.height * cw / crop.width)
    ch = min(full, bottom - top - 40, 640)
    off = (full - ch) // 2
    crop = crop.resize((cw, full)).crop((0, off, cw, off + ch))
    pad = 14
    c = Image.new("RGBA", (cw + pad * 2, ch + pad * 2), (245, 240, 230, 255))
    c.paste(crop, (pad, pad))
    ImageDraw.Draw(c).rectangle((pad, pad, pad + cw - 1, pad + ch - 1), outline=(30, 30, 30), width=2)
    c = c.rotate(-2.2, expand=True, resample=Image.BICUBIC)
    sh = Image.new("RGBA", c.size, (0, 0, 0, 0))
    sh.putalpha(c.getchannel("A").point(lambda a: int(a * 0.7)))
    x = (W - c.width) // 2
    y = top + (bottom - top - c.height) // 2
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(18)), (x + 10, y + 22))
    img.alpha_composite(c, (x, y))
    return x, y, c.width, c.height


def stamp(img, cx, cy, text="結果は…？"):
    f = font(64)
    tw = int(f.getlength(text))
    s = Image.new("RGBA", (tw + 80, 140), (0, 0, 0, 0))
    d = ImageDraw.Draw(s)
    d.rounded_rectangle((6, 6, s.width - 6, s.height - 6), radius=18, outline=RED + (255,), width=8)
    d.text((40, 26), text, font=f, fill=RED + (255,))
    # かすれ
    rnd = random.Random(3)
    holes = Image.new("L", s.size, 255)
    hd = ImageDraw.Draw(holes)
    for _ in range(140):
        x, y, r = rnd.randrange(s.width), rnd.randrange(s.height), rnd.choice((1, 2, 3))
        hd.ellipse((x - r, y - r, x + r, y + r), fill=0)
    s.putalpha(ImageChops.multiply(s.getchannel("A"), holes))
    bg = Image.new("RGBA", s.size, (255, 255, 255, 0))
    ImageDraw.Draw(bg).rounded_rectangle((6, 6, s.width - 6, s.height - 6), radius=18, fill=(255, 248, 235, 235))
    bg.alpha_composite(s)
    bg = bg.rotate(8, expand=True, resample=Image.BICUBIC)
    img.alpha_composite(bg, (int(cx - bg.width / 2), int(cy - bg.height / 2)))


def tag(img, year, y=236, text=None):
    text = text or (f"{year}年の実験" if year else "実在した実験")
    f = font(44, "Bold")
    tw = int(f.getlength(text))
    x = (W - tw) // 2
    d = ImageDraw.Draw(img)
    d.rectangle((x - 26, y, x + tw + 26, y + 70), fill=RED)
    d.text((x, y + 6), text, font=f, fill=(255, 255, 255))


def footer(img, by, year, y=1640):
    if not by:
        return
    text = f"{by}（{year}）" if year else by
    f = font(36, "Medium")
    d = ImageDraw.Draw(img)
    d.text(((W - f.getlength(text)) / 2, y), text, font=f, fill=(200, 190, 190))


def make(script_path, video, out):
    script = json.load(open(script_path, encoding="utf-8"))
    th = spec(script)
    img = background().convert("RGBA")
    tag(img, th.get("year"), text=th.get("tag"))  # 実験以外（落語など）は "tag" で上の帯を差し替える
    y = headline(img, th["q"], 340)
    x, cy, cw, ch = card(img, grab(video, th.get("t")), y + 30, 1560, th.get("band") or (540, 1290))
    stamp(img, x + cw - 170, cy + ch - 30, th.get("stamp") or "結果は…？")
    footer(img, th.get("by"), th.get("year"))
    img.convert("RGB").save(out, "JPEG", quality=90, optimize=True)
    print("thumb:", out)


if __name__ == "__main__":
    if len(sys.argv) != 4:
        print(__doc__)
        sys.exit(2)
    make(*sys.argv[1:])
