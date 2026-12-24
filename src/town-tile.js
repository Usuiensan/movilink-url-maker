// 丁目（町丁・字）境界タイルの中継・変換。
//
// 境界は Geoshapeリポジトリ「行政境界データセット ベクトルタイル地図」
// (https://geoshape.ex.nii.ac.jp/vector-adm/) の town タイル
// （原典: e-Stat「令和2年国勢調査 町丁・字等別境界データ」2020年）。
// 国勢調査用の境界のため、実際の町丁・字の境界と一致しない場合がある。
//
// 元タイルは属性25項目入りで重い（東京z12で約130KB）ため、ここで
// 属性を町名と住居表示有無フラグだけに削り、形状を簡略化して返す。
// 住居表示有無は、国土地理院「住居表示住所」CSV全市区町村分から
// 集計した町名集合（src/jusho-towns.js、集計はVM102で実施）との
// 市区町村コード＋町名の照合で判定する。照合できない丁目は
// 「データなし」側に倒す（推測で塗らない）。
//
// 応答はエッジキャッシュ前提（Cache-Controlは呼び出し側で付ける）。

import { JUSHO_TOWNS } from "./jusho-towns.js";

const ORIGIN = "https://geoshape.ex.nii.ac.jp/vector-adm/tile/town";
export const TOWN_TILE_MIN_Z = 10;
export const TOWN_TILE_MAX_Z = 14;

// ---- 町名の正規化（国勢調査S_NAMEと住居表示CSVの表記ゆれ吸収）----
export function normalizeTownName(name) {
  return String(name || "")
    .replace(/[\s　]/g, "")
    .replace(/^大字/, "")
    .replace(/ヶ/g, "ケ")
    .replace(/ヵ/g, "カ")
    .replace(/ゎ/g, "わ");
}

let jushoTownSet = null;
function townSet() {
  if (jushoTownSet) return jushoTownSet;
  jushoTownSet = new Set();
  for (const [code, names] of Object.entries(JUSHO_TOWNS)) {
    for (const name of names.split("\n")) {
      if (name) jushoTownSet.add(code + "|" + normalizeTownName(name));
    }
  }
  return jushoTownSet;
}

// census S_NAME は複数町が「・」で結合されたポリゴンがある。
export function hasJusho(code, sName) {
  const set = townSet();
  for (const part of String(sName || "").split(/[・、]/)) {
    if (set.has(code + "|" + normalizeTownName(part))) return true;
  }
  return false;
}

// ---- 最小MVT（Mapbox Vector Tile）デコーダ／エンコーダ ----
function readVarint(buf, pos) {
  let result = 0;
  let shift = 0;
  let byte;
  do {
    byte = buf[pos++];
    result += (byte & 0x7f) * 2 ** shift;
    shift += 7;
  } while (byte & 0x80);
  return [result, pos];
}

function* readFields(buf) {
  let pos = 0;
  while (pos < buf.length) {
    let key;
    [key, pos] = readVarint(buf, pos);
    const field = Math.floor(key / 8);
    const wire = key % 8;
    if (wire === 0) {
      let v;
      [v, pos] = readVarint(buf, pos);
      yield [field, v];
    } else if (wire === 2) {
      let len;
      [len, pos] = readVarint(buf, pos);
      yield [field, buf.subarray(pos, pos + len)];
      pos += len;
    } else if (wire === 5) {
      yield [field, buf.subarray(pos, pos + 4)];
      pos += 4;
    } else if (wire === 1) {
      yield [field, buf.subarray(pos, pos + 8)];
      pos += 8;
    } else {
      throw new Error("bad wire type " + wire);
    }
  }
}

function readPacked(buf) {
  const out = [];
  let pos = 0;
  while (pos < buf.length) {
    let v;
    [v, pos] = readVarint(buf, pos);
    out.push(v);
  }
  return out;
}

const textDecoder = new TextDecoder();
function readValue(buf) {
  for (const [field, v] of readFields(buf)) {
    if (field === 1) return textDecoder.decode(v);
    if (field === 4 || field === 6) return v; // int64 / uint64
    if (field === 5) return (v >> 1) ^ -(v & 1); // sint64
    if (field === 7) return v !== 0;
  }
  return null;
}

// geometry: コマンド列をリング（[x,y]配列）の配列へ。polygon前提。
export function decodeGeometry(geom) {
  const rings = [];
  let ring = null;
  let x = 0;
  let y = 0;
  let i = 0;
  while (i < geom.length) {
    const cmd = geom[i] & 7;
    const count = geom[i] >> 3;
    i++;
    if (cmd === 1) {
      // MoveTo
      for (let k = 0; k < count; k++) {
        x += (geom[i] >> 1) ^ -(geom[i] & 1);
        y += (geom[i + 1] >> 1) ^ -(geom[i + 1] & 1);
        i += 2;
        ring = [[x, y]];
        rings.push(ring);
      }
    } else if (cmd === 2) {
      // LineTo
      for (let k = 0; k < count; k++) {
        x += (geom[i] >> 1) ^ -(geom[i] & 1);
        y += (geom[i + 1] >> 1) ^ -(geom[i + 1] & 1);
        i += 2;
        if (ring) ring.push([x, y]);
      }
    } else if (cmd === 7) {
      // ClosePath: 始点へ戻る線は描画側で閉じる
      if (ring && ring.length > 1) {
        const [fx, fy] = ring[0];
        const [lx, ly] = ring[ring.length - 1];
        if (fx === lx && fy === ly) ring.pop();
      }
      ring = null;
    } else {
      break;
    }
  }
  return rings.filter((r) => r.length >= 3);
}

// Douglas-Peucker（リング用、始点固定）。toleranceはextent単位。
function simplifyRing(ring, tolerance) {
  if (ring.length <= 4 || tolerance <= 0) return ring;
  const keep = new Uint8Array(ring.length);
  keep[0] = 1;
  keep[ring.length - 1] = 1;
  const stack = [[0, ring.length - 1]];
  const tol2 = tolerance * tolerance;
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = ring[a];
    const [bx, by] = ring[b];
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy;
    let maxD2 = 0;
    let maxI = -1;
    for (let i = a + 1; i < b; i++) {
      const [px, py] = ring[i];
      let d2;
      if (len2 === 0) {
        d2 = (px - ax) ** 2 + (py - ay) ** 2;
      } else {
        const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
        d2 = (px - (ax + t * dx)) ** 2 + (py - (ay + t * dy)) ** 2;
      }
      if (d2 > maxD2) {
        maxD2 = d2;
        maxI = i;
      }
    }
    if (maxI > 0 && maxD2 > tol2) {
      keep[maxI] = 1;
      stack.push([a, maxI], [maxI, b]);
    }
  }
  const out = ring.filter((_, i) => keep[i]);
  return out.length >= 3 ? out : ring;
}

class Writer {
  constructor() {
    this.bytes = [];
  }
  varint(v) {
    let n = v;
    while (n >= 0x80) {
      this.bytes.push((n % 128) | 0x80);
      n = Math.floor(n / 128);
    }
    this.bytes.push(n);
  }
  tag(field, wire) {
    this.varint(field * 8 + wire);
  }
  bytesField(field, data) {
    this.tag(field, 2);
    this.varint(data.length);
    for (const b of data) this.bytes.push(b);
  }
  stringField(field, s) {
    this.bytesField(field, new TextEncoder().encode(s));
  }
  varintField(field, v) {
    this.tag(field, 0);
    this.varint(v);
  }
  packedField(field, values) {
    const inner = new Writer();
    for (const v of values) inner.varint(v);
    this.bytesField(field, inner.bytes);
  }
  finish() {
    return new Uint8Array(this.bytes);
  }
}

function encodeGeometry(rings) {
  const geom = [];
  let x = 0;
  let y = 0;
  const zig = (n) => (n << 1) ^ (n >> 31);
  for (const ring of rings) {
    if (ring.length < 3) continue;
    geom.push((1 << 3) | 1);
    geom.push(zig(ring[0][0] - x), zig(ring[0][1] - y));
    x = ring[0][0];
    y = ring[0][1];
    geom.push(((ring.length - 1) << 3) | 2);
    for (let i = 1; i < ring.length; i++) {
      geom.push(zig(ring[i][0] - x), zig(ring[i][1] - y));
      x = ring[i][0];
      y = ring[i][1];
    }
    // ClosePath: カーソルはリング始点へ戻る
    geom.push((1 << 3) | 7);
    x = ring[0][0];
    y = ring[0][1];
  }
  return geom;
}

// 元タイル（Uint8Array）を変換して返す。townレイヤーが無ければ空タイル。
export function transformTownTile(buf, z) {
  const tolerance = z <= 10 ? 6 : z === 11 ? 4 : z === 12 ? 2.5 : z === 13 ? 1.5 : 0;
  let layerBuf = null;
  for (const [field, v] of readFields(buf)) {
    if (field !== 3) continue;
    for (const [lf, lv] of readFields(v)) {
      if (lf === 1 && textDecoder.decode(lv) === "town") layerBuf = v;
    }
  }
  const keys = [];
  const values = [];
  const features = [];
  let extent = 4096;
  if (layerBuf) {
    const srcKeys = [];
    const srcValues = [];
    const srcFeatures = [];
    for (const [lf, lv] of readFields(layerBuf)) {
      if (lf === 2) srcFeatures.push(lv);
      else if (lf === 3) srcKeys.push(textDecoder.decode(lv));
      else if (lf === 4) srcValues.push(readValue(lv));
      else if (lf === 5) extent = lv;
    }
    const keyIndex = (k) => {
      let i = keys.indexOf(k);
      if (i < 0) i = keys.push(k) - 1;
      return i;
    };
    const valueIndex = (val) => {
      let i = values.findIndex((v) => v === val);
      if (i < 0) i = values.push(val) - 1;
      return i;
    };
    for (const feat of srcFeatures) {
      let tags = [];
      let geom = [];
      let type = 0;
      for (const [ff, fv] of readFields(feat)) {
        if (ff === 2) tags = readPacked(fv);
        else if (ff === 3) type = fv;
        else if (ff === 4) geom = readPacked(fv);
      }
      if (type !== 3 || !geom.length) continue;
      const props = {};
      for (let i = 0; i + 1 < tags.length; i += 2) {
        props[srcKeys[tags[i]]] = srcValues[tags[i + 1]];
      }
      const code = String(props.PREF || "") + String(props.CITY || "");
      const name = String(props.S_NAME || "");
      const rings = decodeGeometry(geom).map((r) => simplifyRing(r, tolerance));
      if (!rings.length) continue;
      features.push({
        tags: [
          keyIndex("j"), valueIndex(hasJusho(code, name) ? 1 : 0),
          keyIndex("n"), valueIndex(name),
          keyIndex("c"), valueIndex(code),
        ],
        geom: encodeGeometry(rings),
      });
    }
  }
  const layer = new Writer();
  layer.varintField(15, 2); // version
  layer.stringField(1, "town");
  for (const f of features) {
    const feat = new Writer();
    feat.packedField(2, f.tags);
    feat.varintField(3, 3); // POLYGON
    feat.packedField(4, f.geom);
    layer.bytesField(2, feat.finish());
  }
  for (const k of keys) layer.stringField(3, k);
  for (const v of values) {
    const val = new Writer();
    if (typeof v === "string") val.stringField(1, v);
    else val.varintField(6, v); // uint64
    layer.bytesField(4, val.finish());
  }
  layer.varintField(5, extent);
  const tile = new Writer();
  tile.bytesField(3, layer.finish());
  return tile.finish();
}

const tileCache = new Map(); // "z/x/y" -> Promise<Uint8Array|null>
const MAX_CACHED = 128;

// 変換済みタイルを返す。元タイルが無い（海上など）場合はnull。
export function fetchTownTile(z, x, y) {
  const key = `${z}/${x}/${y}`;
  if (tileCache.has(key)) return tileCache.get(key);
  const promise = (async () => {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await fetch(`${ORIGIN}/${z}/${x}/${y}.pbf`, {
          headers: { "User-Agent": "go.usuiensan.dev mapcode-grid (town boundary relay)" },
          signal: AbortSignal.timeout(10000),
          cf: { cacheTtl: 604800, cacheEverything: true },
        });
        if (response.status === 404) return null;
        if (!response.ok) {
          // Geoshape側はバースト時に403を返すことがある。一度だけ待って再試行。
          if (attempt === 0) {
            await new Promise((r) => setTimeout(r, 600));
            continue;
          }
          return null;
        }
        const buf = new Uint8Array(await response.arrayBuffer());
        return transformTownTile(buf, z);
      } catch {
        if (attempt === 0) await new Promise((r) => setTimeout(r, 600));
      }
    }
    return null;
  })();
  tileCache.set(key, promise);
  if (tileCache.size > MAX_CACHED) tileCache.delete(tileCache.keys().next().value);
  promise.then((res) => {
    if (res === null && tileCache.get(key) === promise) tileCache.delete(key);
  });
  return promise;
}
