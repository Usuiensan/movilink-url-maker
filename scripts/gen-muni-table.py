#!/usr/bin/env python3
"""Generate the compact municipality-code table embedded in mapcode-grid.html.

Source: 総務省「全国地方公共団体コード」Excel linked from
https://www.soumu.go.jp/denshijiti/code.html (the 住居表示住所 feature maps
GSI experimental_jhj 市区町村コード to 都道府県+市区町村名, including
政令指定都市の区). Requires openpyxl.

Usage:
  python3 scripts/gen-muni-table.py [--xlsx path] [--url xlsx-url]

Prints the MUNI_RAW string value; paste it into mapcode-grid.html and run
`npm run build:grid`. Update the 令和 date comment next to MUNI_RAW too.
"""
import argparse
import io
import sys
import urllib.request
from collections import defaultdict

# 令和6年1月1日現在 list, linked from the page above as of 2026-12.
DEFAULT_URL = "https://www.soumu.go.jp/main_content/000925835.xlsx"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--xlsx", help="local xlsx instead of downloading")
    ap.add_argument("--url", default=DEFAULT_URL)
    args = ap.parse_args()

    import openpyxl

    if args.xlsx:
        wb = openpyxl.load_workbook(args.xlsx, read_only=True)
    else:
        req = urllib.request.Request(args.url, headers={"User-Agent": "Mozilla/5.0"})
        data = urllib.request.urlopen(req, timeout=60).read()
        wb = openpyxl.load_workbook(io.BytesIO(data), read_only=True)

    entries = {}  # 5-digit code -> (prefecture, municipality)
    for ws in wb.worksheets:
        for row in ws.iter_rows(min_row=2, values_only=True):
            code, pref, city = row[0], row[1], row[2]
            if not code or not pref or not city:
                continue
            code5 = str(code)[:5]  # drop the check digit
            if code5 in entries and entries[code5] != (pref, city):
                print(f"conflict {code5}: {entries[code5]} vs {(pref, city)}",
                      file=sys.stderr)
                sys.exit(1)
            entries[code5] = (pref, city)

    groups = defaultdict(list)
    for code5, (pref, city) in sorted(entries.items()):
        groups[(code5[:2], pref)].append(code5[2:] + city)
    raw = ";".join(
        f"{pc}{pn}:" + ",".join(items) for (pc, pn), items in sorted(groups.items())
    )
    assert '"' not in raw and "\\" not in raw
    print(raw)
    print(f"# {len(entries)} entries, {len(raw)} chars, "
          f"{len(raw.encode())} bytes utf-8", file=sys.stderr)


if __name__ == "__main__":
    main()
