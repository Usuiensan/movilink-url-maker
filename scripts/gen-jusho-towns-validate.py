#!/usr/bin/env python3
"""Validate jusho town-name matching against census (e-Stat 2020) town names.
Runs on VM102 only. Downloads e-Stat small-area boundary shapefiles per
prefecture and reads only DBF attributes (PREF, CITY, S_NAME).
"""
import urllib.request, zipfile, io, json, struct, re, time
from concurrent.futures import ThreadPoolExecutor

UA = {"User-Agent": "Mozilla/5.0"}

def fetch(url, timeout=120):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()

def parse_dbf(data):
    # dBASE III/IV header
    nrec = struct.unpack("<I", data[4:8])[0]
    hlen = struct.unpack("<H", data[8:10])[0]
    rlen = struct.unpack("<H", data[10:12])[0]
    fields = []
    pos = 32
    while data[pos] != 0x0D:
        name = data[pos:pos+11].split(b"\x00")[0].decode("ascii", "replace")
        flen = data[pos+16]
        fields.append((name, flen))
        pos += 32
    rows = []
    for i in range(nrec):
        rec = data[hlen + i*rlen: hlen + (i+1)*rlen]
        if not rec or rec[0:1] == b"*":
            continue
        row = {}
        off = 1
        for name, flen in fields:
            raw = rec[off:off+flen]
            off += flen
            if name in ("PREF", "CITY", "S_NAME", "HCODE"):
                row[name] = raw.decode("cp932", "replace").strip()
        rows.append(row)
    return rows

def census_pref(pref):
    url = (f"https://www.e-stat.go.jp/gis/statmap-search/data?"
           f"dlserveyId=A002005212020&code={pref:02d}&coordSys=1"
           f"&format=shape&downloadType=5&datum=2011")
    for attempt in range(3):
        try:
            d = fetch(url)
            z = zipfile.ZipFile(io.BytesIO(d))
            dbfs = [n for n in z.namelist() if n.lower().endswith(".dbf")]
            rows = []
            for n in dbfs:
                rows += parse_dbf(z.read(n))
            return pref, rows, len(d)
        except Exception as e:
            if attempt == 2:
                return pref, None, str(e)
            time.sleep(3)

def normalize(name):
    s = re.sub(r"[\s　]", "", str(name or ""))
    s = re.sub(r"^大字", "", s)
    return s.replace("ヶ", "ケ").replace("ヵ", "カ").replace("ゎ", "わ")

jusho = json.load(open("jusho_towns.json", encoding="utf-8"))
jusho_set = set()
for code, towns in jusho.items():
    for t in towns:
        jusho_set.add(code + "|" + normalize(t))

census = {}  # code -> set of S_NAME
total_bytes = 0
failed = []
with ThreadPoolExecutor(max_workers=3) as ex:
    for pref, rows, info in ex.map(census_pref, range(1, 48)):
        if rows is None:
            failed.append((pref, info))
            print("pref", pref, "FAILED", info, flush=True)
            continue
        total_bytes += info
        for r in rows:
            code = r.get("PREF", "") + r.get("CITY", "")
            if code and r.get("S_NAME"):
                census.setdefault(code, set()).add(r["S_NAME"])
        print("pref", pref, "rows", len(rows), flush=True)

print("census municipalities:", len(census),
      "towns:", sum(len(v) for v in census.values()),
      "zip_bytes:", total_bytes, "failed:", failed)

# Match analysis: only municipalities that have jusho data
stats = {"muni": 0, "census_towns": 0, "matched": 0, "unmatched": 0}
unmatched_samples = {}
jusho_unmatched = {}  # jusho towns with no census counterpart
for code, towns in sorted(jusho.items()):
    ct = census.get(code, set())
    stats["muni"] += 1
    stats["census_towns"] += len(ct)
    census_norm = {normalize(t) for t in ct}
    # split combined census names
    census_parts = set()
    for t in ct:
        for part in re.split(r"[・、]", t):
            census_parts.add(normalize(part))
    matched = 0
    unmatched = []
    for t in ct:
        if any(code + "|" + normalize(p) in jusho_set
               for p in re.split(r"[・、]", t)):
            matched += 1
        else:
            unmatched.append(t)
    stats["matched"] += matched
    stats["unmatched"] += len(unmatched)
    if unmatched:
        unmatched_samples[code] = unmatched[:8]
    ju = [t for t in towns if normalize(t) not in census_parts]
    if ju:
        jusho_unmatched[code] = ju

print("in jusho municipalities:", stats)
print("census towns matched rate:",
      round(stats["matched"] / max(1, stats["census_towns"]) * 100, 2), "%")
print("jusho towns with no census name match:",
      sum(len(v) for v in jusho_unmatched.values()),
      "in", len(jusho_unmatched), "municipalities")
for code in ("13101", "26109", "14103", "27128"):
    print(code, "census unmatched sample:", unmatched_samples.get(code))
    print(code, "jusho unmatched sample:", jusho_unmatched.get(code, [])[:8])
# worst municipalities by jusho-unmatched ratio
worst = sorted(jusho_unmatched.items(),
               key=lambda kv: -len(kv[1]) / max(1, len(jusho[kv[0]])))[:15]
for code, ju in worst:
    print("worst", code, len(ju), "/", len(jusho[code]), ju[:5])

json.dump({"census": {k: sorted(v) for k, v in census.items()}},
          open("census_towns.json", "w", encoding="utf-8"),
          ensure_ascii=False)
