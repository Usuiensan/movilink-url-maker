#!/usr/bin/env python3
"""Aggregate GSI jusho (住居表示住所) town names per municipality.
Runs on VM102 only (user instruction 2026-12-24).
Output: jusho_towns.json {code: [town, ...]}, stats printed.
"""
import urllib.request, zipfile, io, re, json, time, sys
from concurrent.futures import ThreadPoolExecutor

BASE = "https://saigai.gsi.go.jp/jusho/download/"
UA = {"User-Agent": "Mozilla/5.0"}

def fetch(url, timeout=60):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()

# 1. list municipality zips from pref pages
codes = []
for pref in range(1, 48):
    html = fetch(f"{BASE}pref/{pref:02d}.html", 30).decode("utf-8", "replace")
    codes += re.findall(r"data/(\d{5})\.zip", html)
codes = sorted(set(codes))
print("municipalities with jusho data:", len(codes), flush=True)

def towns_of(code):
    for attempt in range(3):
        try:
            d = fetch(f"{BASE}data/{code}.zip", 120)
            z = zipfile.ZipFile(io.BytesIO(d))
            csvs = [n for n in z.namelist() if n.lower().endswith(".csv")]
            towns = set()
            rows = 0
            for name in csvs:
                text = z.read(name).decode("utf-8", "replace")
                for line in text.splitlines():
                    if not line:
                        continue
                    parts = line.split(",")
                    if len(parts) >= 2 and parts[0] == code:
                        towns.add(parts[1])
                        rows += 1
            return code, sorted(towns), rows, len(d)
        except Exception as e:
            if attempt == 2:
                return code, None, str(e), 0
            time.sleep(2 * (attempt + 1))

result = {}
total_rows = 0
total_bytes = 0
failed = []
done = 0
with ThreadPoolExecutor(max_workers=4) as ex:
    for code, towns, rows, nbytes in ex.map(towns_of, codes):
        done += 1
        if towns is None:
            failed.append((code, rows))
        else:
            result[code] = towns
            total_rows += rows
            total_bytes += nbytes
        if done % 100 == 0:
            print(f"{done}/{len(codes)} rows={total_rows} bytes={total_bytes}", flush=True)

with open("jusho_towns.json", "w", encoding="utf-8") as f:
    json.dump(result, f, ensure_ascii=False, separators=(",", ":"), sort_keys=True)
ntowns = sum(len(v) for v in result.values())
print(f"done municipalities={len(result)} towns={ntowns} rows={total_rows} zip_bytes={total_bytes}")
print("failed:", failed)
import os
print("json bytes:", os.path.getsize("jusho_towns.json"))
