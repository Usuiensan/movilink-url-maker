#!/usr/bin/env python3
"""Generate src/jusho-towns.js from jusho_towns.json + census_towns.json.
Runs on VM102 only. Adds census-name aliases for jusho towns whose name
differs by a prefix (旧町名など) or chome split/merge, so the Worker can
match census S_NAME exactly. Aliases only added within the same
municipality when a suffix/base relation exists.
"""
import json, re

def normalize(name):
    s = re.sub(r"[\s　]", "", str(name or ""))
    s = re.sub(r"^大字", "", s)
    return s.replace("ヶ", "ケ").replace("ヵ", "カ").replace("ゎ", "わ")

def base(name):
    # strip trailing chome: 一丁目..九十九丁目 / 1丁目
    return re.sub(r"([一二三四五六七八九十]+|\d+)丁目$", "", name)

jusho = json.load(open("jusho_towns.json", encoding="utf-8"))
census = json.load(open("census_towns.json", encoding="utf-8"))["census"]

final = {}
alias_total = 0
extra_census_matched = 0
for code, towns in sorted(jusho.items()):
    jusho_norm = {normalize(t) for t in towns}
    census_names = census.get(code, [])
    aliases = []
    for c in census_names:
        parts = [normalize(p) for p in re.split(r"[・、]", c)]
        if any(p in jusho_norm for p in parts):
            continue
        # alias check per part
        hit = False
        for p in parts:
            for j in jusho_norm:
                if j.endswith(p) or p.endswith(j) or base(j) == base(p):
                    hit = True
                    break
            if hit:
                break
        if hit:
            aliases.append(c)
            extra_census_matched += 1
    alias_total += len(aliases)
    names = sorted(set(towns) | set(aliases))
    final[code] = "\n".join(names)

print("municipalities:", len(final))
print("aliases added:", alias_total, "extra census towns matched:", extra_census_matched)
print("total names:", sum(v.count("\n") + 1 for v in final.values()))

header = """// 住居表示データがある丁目の町名集合（市区町村コード -> 町名を改行区切り）。
// 国土地理院「電子国土基本図（地名情報）住居表示住所」CSV
// （https://saigai.gsi.go.jp/jusho/download/ 、674市区町村・基礎番号点
// 22,836,032件）から町名を集計し、国勢調査町丁・字等境界データ
// （2020年）の町名と表記が異なる分（旧町名の前置・丁目の分割統合）は
// 同一市区町村内の接尾辞／丁目除去一致でエイリアスを追加した。
// 集計・生成はVM102で実施（2026-12-24）。再生成手順は
// scripts/gen-jusho-towns.md 参照。
export const JUSHO_TOWNS = """
with open("jusho-towns.js", "w", encoding="utf-8") as f:
    f.write(header)
    f.write(json.dumps(final, ensure_ascii=False, separators=(",", ":"), sort_keys=True))
    f.write(";\n")
import os
print("jusho-towns.js bytes:", os.path.getsize("jusho-towns.js"))
