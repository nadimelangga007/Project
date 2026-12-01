import json, os, sys, time, urllib.request, urllib.error

ide = os.environ.get("IDE", "").strip()
if not ide:
    print("Ide kosong, pakai data/story.json yang sudah ada")
    sys.exit(0)

key = os.environ["GEMINI_API_KEY"]
PLACES = ["kota", "jalan", "rumah", "taman", "kamar", "kelas", "kafe", "desa", "pantai", "hutan", "gunung"]
TIMES = ["pagi", "siang", "senja", "malam"]
CUACA = ["cerah", "mendung", "hujan", "salju", "kabut"]
MOODS = ["normal", "ceria", "sedih", "tegang", "seram"]
PROPS = ["tidak", "gelas", "pedang", "payung", "tas", "buku", "bunga"]
EKSPR = ["netral", "senang", "sedih", "kaget", "marah"]
BAJU = ["biru", "merah", "hijau", "kuning", "ungu", "pink", "oranye", "hitam", "putih", "abu"]
CELANA = ["biru", "hitam", "cokelat", "abu", "hijau"]
RAMBUT = ["hitam", "cokelat", "pirang", "merah", "ungu", "abu", "biru"]
GAYA = ["pendek", "panjang", "kuncir", "botak"]
AKS = ["tidak", "topi", "kacamata", "keduanya"]
VOICE = {"cowok": "id-ID-ArdiNeural", "cewek": "id-ID-GadisNeural"}
CE_GAYA = ["pixel", "stick", "papan", "komik", "kinetic", "synthwave", "papercut", "isometric", "glow", "maths"]
EX_GAYA = ["synthwave", "papercut", "isometric", "glow", "maths"]
TIPE = ["judul", "angka", "bar", "donut", "langkah", "atom", "gambar"]
candidates = [
    os.environ.get("GEMINI_MODEL", "").strip(),
    "gemini-3.8-flash",
    "gemini-3.5-flash-lite",
    "gemini-3.7-flash",
    "gemini-3.1-flash-lite",
]
models = [m for m in candidates if m]

prompt = (
    "Kamu pembuat naskah video pendek vertikal berbahasa Indonesia. "
    "Pertama pilih kolom mode: cerita (kisah dengan tokoh yang saling ngobrol) atau penjelasan "
    "(menjelaskan topik, fakta, cara kerja, atau data, tanpa karakter). "
    "Kalau ide meminta menjelaskan sesuatu, pilih penjelasan; kalau berupa kisah atau tokoh, pilih cerita. "
    "ATURAN MODE CERITA: "
    "Buat 4 sampai 6 scene. Tiap scene satu kalimat pendek (maksimal 12 kata) yang enak dibacakan. "
    "Buat daftar karakter di kolom karakter (2 sampai 3 orang, nama pendek sesuai cerita). "
    "Tiap karakter punya: nama, gender (cowok atau cewek), baju (biru, merah, hijau, kuning, ungu, pink, oranye, hitam, putih, abu), "
    "celana (biru, hitam, cokelat, abu, hijau), rambut (hitam, cokelat, pirang, merah, ungu, abu, biru), "
    "gaya_rambut (pendek, panjang, kuncir, botak), aksesori (tidak, topi, kacamata, keduanya). "
    "Pilih penampilan yang cocok dengan ceritanya. "
    "Kolom pembicara di tiap scene adalah nomor urut karakter yang bicara, mulai dari 0. "
    "Kolom ekspresi adalah ekspresi karakter yang bicara, dan reaksi adalah ekspresi karakter lain; "
    "pilih satu: netral, senang, sedih, kaget, marah. "
    "Kolom place pilih satu: kota (di luar, pinggir jalan kota), jalan (jalan raya), desa (pedesaan dan sawah), pantai, hutan, gunung (pegunungan), "
    "taman (taman luar ruangan), rumah (ruang tamu atau dalam rumah), kamar (kamar tidur), kelas (ruang kelas sekolah), kafe (kafe atau warung). "
    "Kolom time pilih satu: pagi, siang, senja, malam. "
    "Isi place dan time sesuai tempat dan waktu kejadian tiap scene. "
    "Kolom action pilih satu: bicara (berdiri ngobrol) atau jalan (jalan bersama). "
    "Kolom prop pilih satu: tidak, gelas, pedang, payung, tas, buku, bunga "
    "(benda yang dibawa karakter sesuai cerita; kalau benda itu dibawa terus, isi sama di semua scene yang relevan). "
    "Kolom pembawa adalah nomor urut karakter yang membawa benda itu (mulai dari 0). "
    "Kolom cuaca pilih satu: cerah, mendung, hujan, salju, kabut. "
    "Kolom mood pilih satu: normal, ceria, sedih, tegang, seram (suasana hati adegan). "
    "Kolom gaya (satu untuk seluruh video) pilih satu: pixel, stick (stick figure di kertas putih), papan (papan tulis kapur), "
    "komik (komik dengan balon dialog), kinetic (hanya teks besar yang bergerak, tanpa karakter), synthwave, papercut, isometric, glow, maths (karakter dengan tema visual itu, tempat hanya berupa keterangan). "
    "Isi pixel kecuali ide menyebut gaya lain dengan jelas. "
    'Bentuk JSON mode cerita: {"mode": "cerita", "title": "...", "gaya": "pixel", "karakter": [{"nama": "...", "gender": "...", "baju": "...", "celana": "...", "rambut": "...", "gaya_rambut": "...", "aksesori": "..."}], '
    '"scenes": [{"text": "...", "pembicara": 0, "ekspresi": "...", "reaksi": "...", "place": "...", "time": "...", "action": "...", "prop": "...", "pembawa": 0, "cuaca": "...", "mood": "..."}]}. '
    "ATURAN MODE PENJELASAN: "
    "Buat 4 sampai 6 scene. Isi kolom gaya satu dari: synthwave (neon retro), papercut (kertas berlapis), isometric (blok miring), "
    "glow (latar gelap dengan garis menyala, cocok untuk sains), maths (diagram rapi di kertas krem); "
    "pilih sesuai permintaan ide, atau yang paling cocok dengan topik. "
    "Isi kolom narator: cowok atau cewek. "
    "Tiap scene hanya punya text (narasi satu sampai dua kalimat pendek, maksimal 25 kata) dan visual. "
    "Visual punya tipe: gambar, judul, angka, bar, donut, langkah, atau atom, dengan isian judul (maksimal 20 karakter) dan sub (maksimal 40 karakter, boleh kosong), serta: "
    "untuk angka isi nilai (angka), satuan (misalnya % atau km), dan label; "
    "untuk bar isi data berupa 3 sampai 6 pasangan label (maksimal 10 karakter) dan nilai (angka); "
    "untuk donut isi nilai (0 sampai 100) dan label; "
    "untuk langkah isi langkah berupa 3 sampai 5 teks pendek (maksimal 28 karakter); "
    "untuk gambar isi gambar berupa 1 sampai 4 objek, masing-masing punya emoji (satu emoji yang menggambarkan objek, misalnya 🪨 untuk batu, ☀️ untuk matahari, 🌍 untuk bumi), label (nama objek, maksimal 16 karakter), cari (kata pencarian gambar dalam bahasa Inggris, 1 sampai 3 kata, berupa benda konkret, misalnya rock, blue sky, ocean), dan kata (kata kunci persis dari narasi, huruf kecil, tempat objek itu disebut); urutkan sesuai urutan disebut dalam narasi; isi panah true kalau objek-objek itu berurutan sebagai sebab-akibat atau alur. "
    "Utamakan tipe gambar: setiap objek nyata yang disebut dalam narasi (langit, matahari, batu, air, dan sebagainya) harus tampil sebagai gambar pada scene itu; pakai angka, bar, donut, langkah, atau atom hanya kalau memang berupa data atau proses; scene judul juga boleh memuat satu sampai tiga gambar. Isi kolom gaya_gambar (satu untuk seluruh video): ilustrasi, atau foto kalau ide meminta foto asli; kalau tidak disebut isi ilustrasi. "
    "untuk atom isi unsur (nama unsur) dan elektron (jumlah elektron per kulit, contoh [2, 8, 1]). "
    "Scene pertama biasanya bertipe judul. "
    "Gunakan fakta yang benar dan jangan mengarang angka; kalau tidak yakin dengan angka, pakai tipe judul atau langkah. "
    'Bentuk JSON mode penjelasan: {"mode": "penjelasan", "title": "...", "gaya": "...", "gaya_gambar": "ilustrasi", "narator": "...", '
    '"scenes": [{"text": "...", "visual": {"tipe": "...", "judul": "...", "sub": "...", "nilai": 0, "satuan": "...", "label": "...", '
    '"gambar": [{"emoji": "...", "label": "...", "cari": "...", "unggah": 0, "kata": "..."}], "panah": false, "data": [{"label": "...", "nilai": 0}], "langkah": ["..."], "unsur": "...", "elektron": [2, 8, 1]}}]}. '
    "Balas HANYA JSON valid sesuai mode yang dipilih. "
    "Ide: " + ide
)

import base64
uploads = []
try:
    with open("data/uploads.json", encoding="utf-8") as f:
        uploads = json.load(f)
except Exception:
    uploads = []
parts = []
if uploads:
    prompt = prompt + (
        " Pengguna menyertakan " + str(len(uploads)) + " gambar (nomor 1 sampai " + str(len(uploads))
        + ", terlampir setelah teks ini) dengan keterangan: "
        + "; ".join(str(u["no"]) + " = " + (u.get("cap") or "tanpa keterangan") for u in uploads)
        + ". Lihat isi gambar-gambar itu. Di mode penjelasan, pakai tipe gambar pada scene yang relevan, dan untuk objek yang sesuai dengan gambar kiriman isi kolom unggah (nomor gambar) serta label yang sesuai isi gambar, tanpa perlu emoji atau cari. Setiap gambar kiriman dipakai sekali, urut sesuai narasi. "
    )
parts.append({"text": prompt})
for u in uploads:
    try:
        ext = os.path.splitext(u["file"])[1].lower()
        mime = {".png": "image/png", ".webp": "image/webp"}.get(ext, "image/jpeg")
        with open("public/" + u["file"], "rb") as f:
            parts.append({"inlineData": {"mimeType": mime, "data": base64.b64encode(f.read()).decode("ascii")}})
    except Exception as e:
        print("Gagal baca gambar kiriman", u.get("no"), repr(e)[:80])

body = json.dumps({
    "contents": [{"parts": parts}],
    "generationConfig": {"responseMimeType": "application/json"},
}).encode("utf-8")

result = None
for model in models:
    url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent"
    for attempt in range(3):
        req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json", "x-goog-api-key": key})
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                data = json.load(r)
            text = data["candidates"][0]["content"]["parts"][0]["text"].strip()
            if text.startswith("```"):
                text = text.split("\n", 1)[1].rsplit("```", 1)[0]
            result = json.loads(text)
            break
        except urllib.error.HTTPError as e:
            print("Gagal", model, "percobaan", attempt + 1, e.code, e.read().decode("utf-8")[:150])
            if e.code != 503:
                break
            time.sleep(10 * (attempt + 1))
        except Exception as e:
            print("Gagal", model, repr(e))
            break
    if result:
        print("Model dipakai:", model)
        break

if not result or not result.get("scenes"):
    print("Gemini tidak menghasilkan naskah")
    sys.exit(1)


def pick(v, allowed, default):
    return v if v in allowed else default


def as_idx(v, n):
    try:
        i = int(v)
    except Exception:
        i = 0
    return min(max(i, 0), n - 1)


def num(v, default=0):
    try:
        f = float(v)
    except Exception:
        return default
    return int(f) if f == int(f) else round(f, 2)


def lst(v):
    return v if isinstance(v, list) else []


mode = pick(result.get("mode"), ["cerita", "penjelasan"], "cerita")

if mode == "penjelasan":
    nar = pick(result.get("narator"), ["cowok", "cewek"], "cewek")
    title = str(result.get("title") or "Video")
    for s in result["scenes"]:
        s["text"] = str(s.get("text") or "...")
        s["voice"] = VOICE[nar]
        s["pitch"] = "+0Hz"
        v = s.get("visual") if isinstance(s.get("visual"), dict) else {}
        t = pick(v.get("tipe"), TIPE, "judul")
        o = {"tipe": t, "judul": str(v.get("judul") or "")[:24], "sub": str(v.get("sub") or "")[:44]}
        if t == "angka":
            o["nilai"] = num(v.get("nilai"))
            o["satuan"] = str(v.get("satuan") or "")[:6]
            o["label"] = str(v.get("label") or "")[:40]
        elif t == "donut":
            o["nilai"] = min(max(num(v.get("nilai")), 0), 100)
            o["label"] = str(v.get("label") or "")[:40]
        elif t == "bar":
            data = []
            for d in lst(v.get("data"))[:6]:
                if isinstance(d, dict):
                    data.append({"label": str(d.get("label") or "")[:10], "nilai": num(d.get("nilai"))})
            if len(data) < 2:
                o["tipe"] = "judul"
            else:
                o["data"] = data
        elif t == "langkah":
            items = [str(x)[:28] for x in lst(v.get("langkah"))[:5] if str(x).strip()]
            if len(items) < 2:
                o["tipe"] = "judul"
            else:
                o["items"] = items
        elif t == "atom":
            el = []
            for x in lst(v.get("elektron"))[:4]:
                n = int(num(x))
                if 0 < n <= 18:
                    el.append(n)
            o["unsur"] = str(v.get("unsur") or "")[:14]
            o["elektron"] = el or [2, 8, 1]
        gl = []
        for g in lst(v.get("gambar"))[:4]:
            if isinstance(g, dict) and (str(g.get("emoji") or "").strip() or int(num(g.get("unggah"))) > 0):
                gl.append({"emoji": str(g.get("emoji") or "🖼️").strip()[:12], "label": str(g.get("label") or "")[:16], "kata": str(g.get("kata") or "").lower().strip()[:20], "cari": str(g.get("cari") or "").strip()[:40], "unggah": int(num(g.get("unggah")))})
        for it in gl:
            n_up = it.get("unggah", 0)
            if n_up and n_up <= len(uploads):
                it["file"] = uploads[n_up - 1]["file"]
        txt = s["text"].lower()
        for k, it in enumerate(gl):
            pos = txt.find(it["kata"]) if it["kata"] else -1
            it["muncul"] = round(pos / max(len(txt), 1), 3) if pos >= 0 else round(0.05 + 0.7 * k / max(len(gl), 1), 3)
        if o["tipe"] == "gambar" and not gl:
            o["tipe"] = "judul"
        if gl:
            o["gambar"] = gl
            o["panah"] = bool(v.get("panah"))
        if o["tipe"] == "judul" and not o["judul"]:
            o["judul"] = title[:24]
        s["visual"] = o
    result.pop("karakter", None)
    result["mode"] = "penjelasan"
    result["gaya"] = pick(result.get("gaya"), EX_GAYA, "glow")
    result["gaya_gambar"] = pick(result.get("gaya_gambar"), ["ilustrasi", "foto"], "ilustrasi")
    result["fps"] = 30
    result["title"] = title
    with open("data/story.json", "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)
    print("Mode: penjelasan, gaya:", result["gaya"], ", narator:", nar)
    for s in result["scenes"]:
        print("-", s["visual"]["tipe"], ":", s["text"])
    sys.exit(0)

kar = result.get("karakter")
if not isinstance(kar, list) or not kar:
    kar = [{"nama": "Ardi", "gender": "cowok"}, {"nama": "Gadis", "gender": "cewek"}]
kar = kar[:3]
if len(kar) < 2:
    kar.append({"nama": "Gadis", "gender": "cewek"})

cleaned = []
count = {"cowok": 0, "cewek": 0}
for i, k in enumerate(kar):
    if not isinstance(k, dict):
        k = {}
    g = pick(k.get("gender"), ["cowok", "cewek"], "cowok" if i % 2 == 0 else "cewek")
    pitch = "+0Hz"
    if count[g] == 1:
        pitch = "-22Hz" if g == "cowok" else "+20Hz"
    elif count[g] >= 2:
        pitch = "+22Hz" if g == "cowok" else "-18Hz"
    count[g] += 1
    cleaned.append({
        "nama": str(k.get("nama") or ("Karakter" + str(i + 1)))[:12],
        "gender": g,
        "baju": pick(k.get("baju"), BAJU, "biru"),
        "celana": pick(k.get("celana"), CELANA, "biru"),
        "rambut": pick(k.get("rambut"), RAMBUT, "hitam"),
        "gaya_rambut": pick(k.get("gaya_rambut"), GAYA, "panjang" if g == "cewek" else "pendek"),
        "aksesori": pick(k.get("aksesori"), AKS, "tidak"),
        "voice": VOICE[g],
        "pitch": pitch,
    })

n = len(cleaned)
for s in result["scenes"]:
    b = as_idx(s.get("pembicara"), n)
    s["pembicara"] = b
    s["voice"] = cleaned[b]["voice"]
    s["pitch"] = cleaned[b]["pitch"]
    s["ekspresi"] = pick(s.get("ekspresi"), EKSPR, "netral")
    s["reaksi"] = pick(s.get("reaksi"), EKSPR, "netral")
    s["place"] = pick(s.get("place"), PLACES, "kota")
    s["time"] = pick(s.get("time"), TIMES, "siang")
    s["action"] = pick(s.get("action"), ["bicara", "jalan"], "bicara")
    s["prop"] = pick(s.get("prop"), PROPS, "tidak")
    s["pembawa"] = as_idx(s.get("pembawa"), n)
    s["cuaca"] = pick(s.get("cuaca"), CUACA, "cerah")
    s["mood"] = pick(s.get("mood"), MOODS, "normal")
    s["text"] = str(s.get("text") or "...")

result["mode"] = "cerita"
result["karakter"] = cleaned
result["gaya"] = pick(result.get("gaya"), CE_GAYA, "pixel")
result["fps"] = 30
result.setdefault("title", "Video")

with open("data/story.json", "w", encoding="utf-8") as f:
    json.dump(result, f, ensure_ascii=False, indent=2)

print("Mode: cerita, gaya:", result["gaya"])
print("Karakter:", ", ".join(c["nama"] + " (" + c["gender"] + ")" for c in cleaned))
print("Naskah:", len(result["scenes"]), "scene")
for s in result["scenes"]:
    print("-", cleaned[s["pembicara"]]["nama"], s["place"], s["time"], s["cuaca"], s["mood"], s["ekspresi"], ":", s["text"])
