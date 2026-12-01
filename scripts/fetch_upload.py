import json, os, urllib.parse, urllib.request

raw = os.environ.get("GAMBAR", "").strip()
tok = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
os.makedirs("public/upload", exist_ok=True)
out = []
if raw and tok:
    try:
        items = json.loads(raw)
    except Exception:
        items = []
    for i, it in enumerate(items[:8]):
        try:
            u = "https://api.telegram.org/bot" + tok + "/getFile?file_id=" + urllib.parse.quote(it["id"])
            with urllib.request.urlopen(u, timeout=30) as r:
                path = json.load(r)["result"]["file_path"]
            ext = os.path.splitext(path)[1] or ".jpg"
            name = "upload/u" + str(i + 1) + ext
            with urllib.request.urlopen("https://api.telegram.org/file/bot" + tok + "/" + path, timeout=60) as r:
                data = r.read()
            with open("public/" + name, "wb") as f:
                f.write(data)
            out.append({"no": i + 1, "file": name, "cap": it.get("cap", "")})
            print("Gambar kiriman", i + 1, "->", name)
        except Exception as e:
            print("Gagal unduh gambar kiriman", i + 1, repr(e)[:120])
with open("data/uploads.json", "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False)
print("Gambar kiriman:", len(out))
