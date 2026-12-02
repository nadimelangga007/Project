import json, os, re, sys, time, urllib.error, urllib.request

ide = os.environ.get("IDE", "").strip()


def out(v):
    p = os.environ.get("GITHUB_OUTPUT")
    if p:
        with open(p, "a") as f:
            f.write("vektor=" + v + "\n")


low = ide.lower()
OTHER = ["serial:", "jelaskan", "penjelasan", "kenapa", "mengapa", "bagaimana cara", "cara kerja", "apa itu",
         "pixel", "stick", "papan tulis", "komik", "kinetic", "synthwave", "papercut", "paper-cut", "isometric", "glow", "maths"]
if not ide or any(k in low for k in OTHER):
    out("0")
    print("Bukan cerita gaya vektor, pakai penyusun naskah biasa")
    sys.exit(0)

key = os.environ["GEMINI_API_KEY"]
N = 12
m = re.search(r"panjang\s*:\s*(\d+)", ide, re.I)
if m:
    N = min(max(int(m.group(1)), 6), 40)
    ide = re.sub(r"panjang\s*:\s*\d+", "", ide, flags=re.I).strip() or "cerita singkat yang menarik"

PLACES = ["kota", "jalan", "rumah", "taman", "kamar", "kelas", "kafe", "desa", "pantai", "hutan", "gunung", "sidang"]
TIMES = ["pagi", "siang", "senja", "malam"]
CUACA = ["cerah", "mendung", "hujan", "salju", "kabut"]
MOODS = ["normal", "ceria", "sedih", "tegang", "seram"]
EKSPR = ["netral", "senang", "sedih", "kaget", "marah"]
POSE = ["berdiri", "duduk", "angkat_tangan", "pegang_hp", "tunjuk"]
KAMERA = ["tetap", "zoom_masuk", "zoom_keluar", "geser_kiri", "geser_kanan"]
CALL = ["judul", "chip", "tag", "burst"]
BAJU = ["biru", "merah", "hijau", "kuning", "ungu", "pink", "oranye", "hitam", "putih", "abu"]
CELANA = ["biru", "hitam", "cokelat", "abu", "hijau"]
RAMBUT = ["hitam", "cokelat", "pirang", "merah", "ungu", "abu", "biru"]
GAYA = ["pendek", "panjang", "kuncir", "jabrik", "botak"]
AKS = ["tidak", "topi", "kacamata", "keduanya"]
KULIT = ["terang", "sawo", "gelap"]
VOICE = {"cowok": "id-ID-ArdiNeural", "cewek": "id-ID-GadisNeural"}
candidates = [
    os.environ.get("GEMINI_MODEL", "").strip(),
    "gemini-3.8-flash",
    "gemini-3.5-flash-lite",
    "gemini-3.7-flash",
    "gemini-3.1-flash-lite",
]
models = [m for m in candidates if m]

prompt = (
    "Kamu penulis naskah video pendek vertikal berbahasa Indonesia bergaya animasi flat vector bernarasi, "
    "seperti video cerita edukatif yang populer di TikTok: seorang narator menceritakan kisahnya, sementara tokoh-tokoh beraksi di layar. "
    "Buat " + str(N) + " scene. Kolom text tiap scene adalah narasi satu sampai dua kalimat pendek (maksimal 24 kata) yang dibacakan narator. "
    "Isi kolom narator: cowok atau cewek. "
    "Buat daftar karakter di kolom karakter (2 sampai 4 orang). Tiap karakter punya: nama (maksimal 12 karakter), gender (cowok atau cewek), "
    "baju (biru, merah, hijau, kuning, ungu, pink, oranye, hitam, putih, abu), celana (biru, hitam, cokelat, abu, hijau), "
    "rambut (hitam, cokelat, pirang, merah, ungu, abu, biru), gaya_rambut (pendek, panjang, kuncir, jabrik, botak), "
    "aksesori (tidak, topi, kacamata, keduanya), kulit (terang, sawo, gelap). Buat penampilan tiap karakter berbeda dan cocok dengan perannya. "
    "Tiap scene punya: place (kota, jalan, rumah, taman, kamar, kelas, kafe, desa, pantai, hutan, gunung, sidang) sesuai tempat kejadian; "
    "time (pagi, siang, senja, malam); cuaca (cerah, mendung, hujan, salju, kabut); mood (normal, ceria, sedih, tegang, seram); "
    "kamera (tetap, zoom_masuk, zoom_keluar, geser_kiri, geser_kanan), variasikan antar scene; "
    "tokoh: daftar 1 sampai 3 tokoh yang tampil di scene itu, urut dari kiri ke kanan, masing-masing {i: nomor karakter mulai dari 0, "
    "pose (berdiri, duduk, angkat_tangan, pegang_hp, tunjuk), ekspresi (netral, senang, sedih, kaget, marah)}. "
    "Pose duduk hanya dipakai di place kamar, kelas, rumah, kafe, atau sidang; di tempat lain pakai pose lain. "
    "teks_layar: daftar 0 sampai 3 teks di layar, masing-masing {tipe: judul (judul besar; boleh punya chip berupa label kecil di atasnya), "
    "chip (label kecil, misalnya angka atau pertanyaan pendek), tag (nama atau peran di atas kepala tokoh; isi untuk dengan nomor karakter), "
    "burst (ledakan teks untuk momen kejutan, maksimal 10 karakter), teks (maksimal 24 karakter)}. "
    "Scene pertama sebaiknya punya teks_layar bertipe judul sebagai pembuka yang menarik perhatian. "
    "Cerita harus punya pembuka, konflik, klimaks, dan penutup. "
    'Balas HANYA JSON valid dengan bentuk: {"title": "...", "narator": "...", "karakter": [{"nama": "...", "gender": "...", "baju": "...", "celana": "...", "rambut": "...", "gaya_rambut": "...", "aksesori": "...", "kulit": "..."}], '
    '"scenes": [{"text": "...", "place": "...", "time": "...", "cuaca": "...", "mood": "...", "kamera": "...", '
    '"tokoh": [{"i": 0, "pose": "...", "ekspresi": "..."}], "teks_layar": [{"tipe": "...", "teks": "...", "chip": "...", "untuk": 0}]}]}. '
    "Ide: " + ide
)

body = json.dumps({
    "contents": [{"parts": [{"text": prompt}]}],
    "generationConfig": {"responseMimeType": "application/json"},
}).encode("utf-8")

result = None
for model in models:
    url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent"
    for attempt in range(3):
        req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json", "x-goog-api-key": key})
        try:
            with urllib.request.urlopen(req, timeout=90) as r:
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


def lst(v):
    return v if isinstance(v, list) else []


kar = lst(result.get("karakter"))[:4]
if not kar:
    kar = [{"nama": "Raka", "gender": "cowok"}, {"nama": "Sari", "gender": "cewek"}]
if len(kar) < 2:
    kar.append({"nama": "Sari", "gender": "cewek"})
cleaned = []
for i, k in enumerate(kar):
    if not isinstance(k, dict):
        k = {}
    g = pick(k.get("gender"), ["cowok", "cewek"], "cowok" if i % 2 == 0 else "cewek")
    cleaned.append({
        "nama": str(k.get("nama") or ("Tokoh" + str(i + 1)))[:12],
        "gender": g,
        "baju": pick(k.get("baju"), BAJU, "biru"),
        "celana": pick(k.get("celana"), CELANA, "biru"),
        "rambut": pick(k.get("rambut"), RAMBUT, "hitam"),
        "gaya_rambut": pick(k.get("gaya_rambut"), GAYA, "panjang" if g == "cewek" else "pendek"),
        "aksesori": pick(k.get("aksesori"), AKS, "tidak"),
        "kulit": pick(k.get("kulit"), KULIT, "sawo"),
    })
n = len(cleaned)
nar = pick(result.get("narator"), ["cowok", "cewek"], "cowok")

for s in result["scenes"]:
    s["text"] = str(s.get("text") or "...")
    s["voice"] = VOICE[nar]
    s["pitch"] = "+0Hz"
    s["place"] = pick(s.get("place") or s.get("latar"), PLACES, "kota")
    s["time"] = pick(s.get("time"), TIMES, "siang")
    s["cuaca"] = pick(s.get("cuaca"), CUACA, "cerah")
    s["mood"] = pick(s.get("mood"), MOODS, "normal")
    s["kamera"] = pick(s.get("kamera"), KAMERA, "tetap")
    tk = []
    for t in lst(s.get("tokoh"))[:3]:
        if isinstance(t, dict):
            tk.append({"i": as_idx(t.get("i"), n), "pose": pick(t.get("pose"), POSE, "berdiri"), "ekspresi": pick(t.get("ekspresi"), EKSPR, "netral")})
    s["tokoh"] = tk or [{"i": 0, "pose": "berdiri", "ekspresi": "netral"}]
    cl = []
    for c in lst(s.get("teks_layar"))[:3]:
        if isinstance(c, dict) and str(c.get("teks") or "").strip():
            cl.append({"tipe": pick(c.get("tipe"), CALL, "chip"), "teks": str(c["teks"])[:26], "chip": str(c.get("chip") or "")[:26], "untuk": as_idx(c.get("untuk"), n)})
    s["teks_layar"] = cl

result["mode"] = "cerita"
result["gaya"] = "vektor"
result["narator"] = nar
result["karakter"] = cleaned
result["fps"] = 30
result.setdefault("title", "Video")
with open("data/story.json", "w", encoding="utf-8") as f:
    json.dump(result, f, ensure_ascii=False, indent=2)
out("1")
print("Mode: cerita gaya vektor, narator:", nar)
print("Karakter:", ", ".join(c["nama"] for c in cleaned))
for s in result["scenes"]:
    print("-", s["place"], s["time"], s["kamera"], ":", s["text"])
