import json, math, os, shutil

MAX = 12
d = json.load(open("data/timeline.json", encoding="utf-8"))

if isinstance(d, list):
    key, scenes = None, d
else:
    key = "scenes" if "scenes" in d else next(
        k for k, v in d.items() if isinstance(v, list) and v and isinstance(v[0], dict))
    scenes = d[key]

n = max(1, math.ceil(len(scenes) / MAX))
size = math.ceil(len(scenes) / n)

shutil.rmtree("data/parts", ignore_errors=True)
os.makedirs("data/parts")

for i in range(n):
    chunk = scenes[i * size:(i + 1) * size]
    if key is None:
        out = chunk
    else:
        out = dict(d)
        out[key] = chunk
    with open("data/parts/part%d.json" % (i + 1), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False)

print("Dipecah jadi", n, "bagian dari", len(scenes), "scene")
