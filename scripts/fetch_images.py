import json, os, sys, time, urllib.error, urllib.parse, urllib.request

path = sys.argv[1] if len(sys.argv) > 1 else "data/story.json"
key = os.environ.get("PIXABAY_API_KEY", "").strip()
if not key:
    print("PIXABAY_API_KEY kosong, gambar objek pakai emoji")
    sys.exit(0)

with open(path, encoding="utf-8") as f:
    story = json.load(f)

TYPES = {"ilustrasi": "vector", "foto": "photo"}
first = TYPES.get(story.get("gaya_gambar"), "vector")
order = [first] + (["illustration"] if first == "vector" else [])
os.makedirs("public/img", exist_ok=True)
UA = {"User-Agent": "video-otomatis/1.0"}
cache = {}
last = [0.0]


def search(q, lang, t):
    wait = 0.8 - (time.time() - last[0])
    if wait > 0:
        time.sleep(wait)
    last[0] = time.time()
    params = urllib.parse.urlencode({
        "key": key, "q": q, "lang": lang, "image_type": t,
        "safesearch": "true", "per_page": 5, "order": "popular",
    })
    req = urllib.request.Request("https://pixabay.com/api/?" + params, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r).get("hits", [])


def get(url):
    for k in range(3):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code == 429 and k < 2:
                time.sleep(4 * (k + 1))
                continue
            raise
    return None


def fetch(q, lang, idx):
    ck = (q, lang)
    if ck in cache:
        return cache[ck]
    res = None
    for t in order:
        try:
            hits = search(q, lang, t)
        except Exception as e:
            print("Gagal cari", q, t, repr(e)[:100])
            continue
        for h in hits:
            url = h.get("webformatURL")
            if not url:
                continue
            ext = os.path.splitext(urllib.parse.urlparse(url).path)[1] or ".jpg"
            name = "img/g" + str(idx) + ext
            try:
                time.sleep(0.8)
                data = get(url)
                with open("public/" + name, "wb") as f:
                    f.write(data)
                res = name
                break
            except Exception as e:
                print("Gagal unduh", q, repr(e)[:100])
        if res:
            break
    cache[ck] = res
    return res


ok = 0
miss = 0
idx = 0
for s in story.get("scenes", []):
    v = s.get("visual")
    if not isinstance(v, dict):
        continue
    for it in v.get("gambar", []) or []:
        if it.get("file"):
            continue
        q = (it.get("cari") or "").strip()
        lang = "en"
        if not q:
            q = (it.get("label") or "").strip()
            lang = "id"
        if not q:
            continue
        idx += 1
        name = fetch(q, lang, idx)
        if name:
            it["file"] = name
            ok += 1
            print("OK:", q, "->", name)
        else:
            miss += 1
            print("Tidak ketemu:", q, "(pakai emoji)")

with open(path, "w", encoding="utf-8") as f:
    json.dump(story, f, ensure_ascii=False, indent=2)
print("Gambar dari Pixabay:", ok, ", pakai emoji:", miss)
