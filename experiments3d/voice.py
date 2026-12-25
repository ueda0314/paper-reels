"""ナレーションの声を作る。Google Cloud TTS を毎月の無料枠の中だけで使い、枠が足りなくなったら VOICEVOX に戻す。

決め方（1本の動画ごと。途中で声が混ざらないように、動画の頭で1回だけ決める）:
  1. 環境変数 GOOGLE_TTS_API_KEY が無い → VOICEVOX
  2. 今月これまでに Google に送った文字数 + この動画で送る文字数 が「無料枠 × GOOGLE_TTS_MARGIN（既定 0.9）」以下 → Google
     超える → VOICEVOX（その動画から。翌月の1日（米国太平洋時間）になると自動で Google に戻る）
  3. Google がエラーを返した（枠・キー・通信など）→ その動画は全部 VOICEVOX で作り直す

使った文字数は usage/google-tts/<YYYY-MM>/<slug>-<時刻>.json に1回ずつ書く。
このファイルを動画と一緒にコミットすると、ほかのスレッドや次のセッションでも合計に入る。
数えるときは手元のファイルと origin/main のファイルを合わせる（同じファイル名は1回だけ数える）。

環境変数:
  TTS_ENGINE           auto（既定）/ google / voicevox   google は枠を超えていても止めずに使う（料金に注意）
  GOOGLE_TTS_API_KEY   Cloud Text-to-Speech API のキー。クラウド環境の「ネットワークシークレット」に
                       キーを入れた場合（おすすめ）は不要: プロキシが X-Goog-Api-Key を付けるので、
                       声の一覧（無料）を1回取ってみて、通れば Google を使う
  GOOGLE_TTS_VOICE     声の名前（既定 ja-JP-Wavenet-D、男性）。台本の "gvoice" が優先
  GOOGLE_TTS_MARGIN    無料枠のうち使ってよい割合（既定 0.9）
"""
import base64, datetime, glob, hashlib, json, os, subprocess, urllib.error, urllib.parse, urllib.request

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
USAGE_DIR = os.path.join(ROOT, "usage", "google-tts")
VOICEVOX = os.environ.get("VOICEVOX_URL", "http://localhost:50021")
_local = urllib.request.build_opener(urllib.request.ProxyHandler({}))  # VOICEVOX は手元なのでプロキシを通さない

# 毎月の無料枠（文字数）。https://cloud.google.com/text-to-speech/pricing （2026-12 確認）
# 種類ごとに別の枠。知らない種類の声は枠 0 として扱い、Google を使わない。
FREE = {"Standard": 4_000_000, "Wavenet": 4_000_000, "Neural2": 1_000_000,
        "Polyglot": 1_000_000, "Chirp3-HD": 1_000_000, "Studio": 1_000_000}


def tier(voice):
    for k in FREE:
        if f"-{k}-".lower() in voice.lower():
            return k
    return None


def month_key(now=None):
    """Google の請求月は米国太平洋時間で区切られるので、それに合わせる"""
    now = now or datetime.datetime.now(datetime.timezone.utc)
    try:
        from zoneinfo import ZoneInfo
        return now.astimezone(ZoneInfo("America/Los_Angeles")).strftime("%Y-%m")
    except Exception:  # tzdata が無い環境: UTC-8 で近似
        return (now - datetime.timedelta(hours=8)).strftime("%Y-%m")


def _git(*a):
    return subprocess.run(["git", "-C", ROOT, *a], capture_output=True, text=True, timeout=30)


def used_this_month(t, month=None):
    """その種類の声で、今月 Google に送った文字数の合計"""
    month = month or month_key()
    rel = f"usage/google-tts/{month}"
    recs = {}
    for p in glob.glob(os.path.join(ROOT, rel, "*.json")):
        try:
            recs[os.path.basename(p)] = json.load(open(p))
        except Exception:
            pass
    try:  # ほかのスレッドがマージした分も数える（ネットが無ければ手元だけ）
        _git("fetch", "-q", "origin", "main")
        ls = _git("ls-tree", "-r", "--name-only", "origin/main", rel + "/")
        for name in ls.stdout.split():
            b = os.path.basename(name)
            if b not in recs:
                s = _git("show", f"origin/main:{name}")
                if s.returncode == 0:
                    recs[b] = json.loads(s.stdout)
    except Exception as ex:
        print(f"  （origin/main の使用量は読めませんでした: {ex}）")
    return sum(r.get("chars", 0) for r in recs.values() if r.get("tier") == t)


def record(slug, voice, chars):
    if chars <= 0:
        return None
    now = datetime.datetime.now(datetime.timezone.utc)
    d = os.path.join(USAGE_DIR, month_key(now))
    os.makedirs(d, exist_ok=True)
    p = os.path.join(d, f"{slug}-{now.strftime('%Y%m%dT%H%M%S%fZ')}.json")
    json.dump({"slug": slug, "voice": voice, "tier": tier(voice), "chars": chars,
               "at": now.isoformat(timespec="seconds")}, open(p, "w"), ensure_ascii=False)
    return p


def _cache_path(cache, *key):
    return os.path.join(cache, hashlib.sha256(json.dumps(key, ensure_ascii=False).encode()).hexdigest()[:24] + ".wav")


def _headers(key):
    h = {"Content-Type": "application/json"}
    if key:
        h["X-Goog-Api-Key"] = key
    return h


def google_reachable(key=""):
    """キーが使えるか（ネットワークシークレット経由を含む）を、料金のかからない声の一覧で確かめる"""
    try:
        r = urllib.request.Request("https://texttospeech.googleapis.com/v1/voices?languageCode=ja-JP", headers=_headers(key))
        return bool(json.loads(urllib.request.urlopen(r, timeout=20).read()).get("voices"))
    except Exception:
        return False


def _google(text, voice, rate, key):
    body = {"input": {"text": text},
            "voice": {"languageCode": "-".join(voice.split("-")[:2]), "name": voice},
            "audioConfig": {"audioEncoding": "LINEAR16", "sampleRateHertz": 48000, "speakingRate": rate}}
    req = urllib.request.Request("https://texttospeech.googleapis.com/v1/text:synthesize",
                                 data=json.dumps(body).encode(),
                                 headers=_headers(key))
    return base64.b64decode(json.loads(urllib.request.urlopen(req, timeout=60).read())["audioContent"])


def _voicevox(text, spk, speed, extra):
    q = json.loads(_local.open(urllib.request.Request(
        f"{VOICEVOX}/audio_query?speaker={spk}&text=" + urllib.parse.quote(text), method="POST")).read())
    extra = dict(extra)
    kana = q.get("kana", "")
    for a, b in extra.pop("kanaFix", {}).items():  # アクセントの直し。例: {"ウゴコオト'": "ウゴコ'オト"}（' の位置が下がり目）
        if a not in kana:
            print(f"  kanaFix: '{a}' が読みに無い: {kana}")
        kana = kana.replace(a, b)
    if kana != q.get("kana", ""):
        q["accent_phrases"] = json.loads(_local.open(urllib.request.Request(
            f"{VOICEVOX}/accent_phrases?speaker={spk}&is_kana=true&text=" + urllib.parse.quote(kana), method="POST")).read())
    q["speedScale"] = speed
    q.update(extra)
    return _local.open(urllib.request.Request(f"{VOICEVOX}/synthesis?speaker={spk}", data=json.dumps(q).encode(),
                                              headers={"Content-Type": "application/json"})).read()


class Narrator:
    """items: [{"text", "speed", "vv": VOICEVOX 用の追加設定}] をまとめて受け取り、声を決めてから1つずつ作る"""

    def __init__(self, slug, items, cache, speaker=13, vv_name="青山龍星", gvoice=None):
        self.slug, self.items, self.cache = slug, items, cache
        self.speaker, self.vv_name = speaker, vv_name
        self.gvoice = gvoice or os.environ.get("GOOGLE_TTS_VOICE", "ja-JP-Wavenet-D")
        self.key = os.environ.get("GOOGLE_TTS_API_KEY", "")
        self.sent = 0
        os.makedirs(cache, exist_ok=True)
        self.engine = self._decide()

    def _gpath(self, it):
        return _cache_path(self.cache, "google", self.gvoice, it["speed"], it["text"])

    def _decide(self):
        mode = os.environ.get("TTS_ENGINE", "auto")
        if mode == "voicevox":
            print("声: VOICEVOX（TTS_ENGINE=voicevox）")
            return "voicevox"
        if not self.key and not google_reachable():
            print("声: VOICEVOX（Google のキーが無いため。環境変数 GOOGLE_TTS_API_KEY もネットワークシークレットも見つからない）")
            return "voicevox"
        t = tier(self.gvoice)
        need = sum(len(it["text"]) for it in self.items if not os.path.exists(self._gpath(it)))
        if mode == "google":
            print(f"声: Google {self.gvoice}（TTS_ENGINE=google、枠の確認なし。今回 {need:,} 文字）")
            return "google"
        if t is None:
            print(f"声: VOICEVOX（{self.gvoice} は無料枠が分からない種類の声なので使いません）")
            return "voicevox"
        limit = int(FREE[t] * float(os.environ.get("GOOGLE_TTS_MARGIN", "0.9")))
        used = used_this_month(t)
        if used + need > limit:
            print(f"声: VOICEVOX（{month_key()} の Google {t} 枠: 使用 {used:,} + 今回 {need:,} > 上限 {limit:,}）")
            return "voicevox"
        print(f"声: Google {self.gvoice}（{month_key()} の {t} 枠: 使用 {used:,} + 今回 {need:,} / 上限 {limit:,}）")
        return "google"

    def credit(self):
        """出典カードとキャプションに入れるクレジット。Google の声はクレジット不要なので空"""
        return f"VOICEVOX:{self.vv_name}" if self.engine == "voicevox" else ""

    def synth(self, i, path):
        it = self.items[i]
        if self.engine == "google":
            c = self._gpath(it)
            if not os.path.exists(c):
                try:
                    w = _google(it["text"], self.gvoice, it["speed"], self.key)
                except (urllib.error.URLError, KeyError, ValueError) as ex:
                    detail = ex.read().decode(errors="replace")[:300] if isinstance(ex, urllib.error.HTTPError) else ex
                    raise GoogleFailed(" ".join(str(detail).split())[:200])
                finally:
                    self.sent += len(it["text"])  # 失敗しても送った分は数える（多めに数えて安全側に）
                open(c, "wb").write(w)
            data = open(c, "rb").read()
        else:
            spk = it.get("speaker", self.speaker)  # 落語などで登場人物ごとにスタイルを変えるとき（同じ青山龍星の中で）
            c = _cache_path(self.cache, "voicevox", spk, it["speed"], it.get("vv", {}), it["text"])
            if not os.path.exists(c):
                open(c, "wb").write(_voicevox(it["text"], spk, it["speed"], it.get("vv", {})))
            data = open(c, "rb").read()
        open(path, "wb").write(data)

    def fallback(self, why):
        print(f"声: Google でエラーが出たので、この動画は VOICEVOX で作り直します（{why}）")
        self.engine = "voicevox"

    def finish(self):
        p = record(self.slug, self.gvoice, self.sent)
        if p:
            print(f"Google に送った文字数 {self.sent:,} を {os.path.relpath(p, ROOT)} に記録しました。動画と一緒にコミットしてください")


class GoogleFailed(Exception):
    pass
