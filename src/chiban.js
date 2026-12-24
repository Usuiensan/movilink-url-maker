// 地番（筆）解決: 法務省「登記所備付地図データ」をベクトルタイル化した
// amx-a (MojMap_amx_2024.pmtiles, z14-16 fudeレイヤー) を PMTiles の
// Range取得で引き、点を含む筆ポリゴンの地番区域・地番を返す。
//
// 制約（表示側で明示すること）:
// - 公共座標系の筆のみ。任意座標系（全国の約半数超）は位置が定まらず
//   含まれないため、データなし区域が広い。
// - tippecanoe --drop-densest-as-needed で生成されており、密集地では
//   小さい筆が間引かれている場合がある。
// - 2024年版データ。分筆・合筆など最新の登記とは限らない。
// - 地番は住居表示とは別物。住居表示区域でも地番は存在するが、
//   住所として使う番号ではない。
// 出典: 登記所備付地図データ（法務省）を加工して作成（amx-a /
// MojMap_amx_2024.pmtiles 経由）。

const PMTILES_URL =
  "https://data.source.coop/smartmaps/amx-2024-04/MojMap_amx_2024.pmtiles";
const ZOOM = 16;
const MAX_TILE_BYTES = 4 * 1024 * 1024;

async function fetchRange(offset, length) {
  const response = await fetch(PMTILES_URL, {
    headers: { Range: `bytes=${offset}-${offset + length - 1}` },
    signal: AbortSignal.timeout(8000),
    cf: { cacheTtl: 86400, cacheEverything: true },
  });
  if (!response.ok && response.status !== 206) {
    throw new Error(`pmtiles range fetch failed: ${response.status}`);
  }
  return new Uint8Array(await response.arrayBuffer());
}

async function gunzip(bytes) {
  const stream = new Blob([bytes])
    .stream()
    .pipeThrough(new DecompressionStream("gzip"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

// ---- PMTiles directory -------------------------------------------------

function readVarints(buf) {
  const out = [];
  let i = 0;
  while (i < buf.length) {
    let v = 0;
    let shift = 0;
    for (;;) {
      const byte = buf[i++];
      v += (byte & 0x7f) * 2 ** shift;
      if (!(byte & 0x80)) break;
      shift += 7;
    }
    out.push(v);
  }
  return out;
}

async function parseDirectory(offset, length) {
  const raw = await fetchRange(offset, length);
  const buf = raw[0] === 0x1f && raw[1] === 0x8b ? await gunzip(raw) : raw;
  const vs = readVarints(buf);
  const n = vs[0];
  let pos = 1;
  const ids = [];
  let last = 0;
  for (let i = 0; i < n; i++) ids.push((last += vs[pos++]));
  const runs = vs.slice(pos, pos + n);
  pos += n;
  const lengths = vs.slice(pos, pos + n);
  pos += n;
  const offsets = [];
  for (let i = 0; i < n; i++) {
    const v = vs[pos++];
    offsets.push(v === 0 ? offsets[i - 1] + lengths[i - 1] : v - 1);
  }
  return ids.map((id, i) => ({
    id,
    run: runs[i],
    length: lengths[i],
    offset: offsets[i],
  }));
}

let headerPromise = null;
function loadHeader() {
  if (!headerPromise) {
    headerPromise = (async () => {
      const h = await fetchRange(0, 127);
      const view = new DataView(h.buffer, h.byteOffset, h.byteLength);
      const u64 = (at) => Number(view.getBigUint64(at, true));
      const header = {
        rootOffset: u64(8),
        rootLength: u64(16),
        leafOffset: u64(40),
        tileDataOffset: u64(56),
      };
      header.root = await parseDirectory(header.rootOffset, header.rootLength);
      return header;
    })();
    headerPromise.catch(() => {
      headerPromise = null;
    });
  }
  return headerPromise;
}

const leafCache = new Map(); // root entry id -> Promise<entries>
function loadLeaf(header, entry) {
  if (!leafCache.has(entry.id)) {
    const promise = parseDirectory(
      header.leafOffset + entry.offset,
      entry.length
    );
    leafCache.set(entry.id, promise);
    if (leafCache.size > 64) leafCache.delete(leafCache.keys().next().value);
    promise.catch(() => leafCache.delete(entry.id));
  }
  return leafCache.get(entry.id);
}

function findEntry(entries, tileId) {
  let found = null;
  for (const entry of entries) {
    if (entry.id > tileId) break;
    found = entry;
  }
  return found;
}

// PMTiles tile id: cumulative count of tiles in lower zooms + Hilbert index.
export function tileId(z, x, y) {
  let acc = 0;
  for (let i = 0; i < z; i++) acc += 4 ** i;
  const n = 1 << z;
  let d = 0;
  let xx = x;
  let yy = y;
  for (let s = n >> 1; s > 0; s >>= 1) {
    const rx = xx & s ? 1 : 0;
    const ry = yy & s ? 1 : 0;
    d += s * s * ((3 * rx) ^ ry);
    if (ry === 0) {
      if (rx === 1) {
        xx = s - 1 - (xx & (s - 1));
        yy = s - 1 - (yy & (s - 1));
      }
      [xx, yy] = [yy, xx];
    }
  }
  return acc + d;
}

const tileCache = new Map(); // "x/y" -> Promise<Uint8Array|null>
function loadTile(x, y) {
  const key = x + "/" + y;
  if (!tileCache.has(key)) {
    const promise = (async () => {
      const header = await loadHeader();
      const id = tileId(ZOOM, x, y);
      let entry = findEntry(header.root, id);
      if (!entry) return null;
      if (entry.run === 0) {
        entry = findEntry(await loadLeaf(header, entry), id);
        if (!entry) return null;
      }
      if (id >= entry.id + entry.run) return null;
      if (entry.length > MAX_TILE_BYTES) return null;
      const raw = await fetchRange(
        header.tileDataOffset + entry.offset,
        entry.length
      );
      return raw[0] === 0x1f && raw[1] === 0x8b ? gunzip(raw) : raw;
    })();
    tileCache.set(key, promise);
    if (tileCache.size > 128) tileCache.delete(tileCache.keys().next().value);
    promise.catch(() => tileCache.delete(key));
  }
  return tileCache.get(key);
}

// ---- MVT decode --------------------------------------------------------

function* protoFields(buf) {
  let i = 0;
  const varint = () => {
    let v = 0;
    let shift = 0;
    for (;;) {
      const byte = buf[i++];
      v += (byte & 0x7f) * 2 ** shift;
      if (!(byte & 0x80)) return v;
      shift += 7;
    }
  };
  while (i < buf.length) {
    const tag = varint();
    const field = tag >> 3;
    const wire = tag & 7;
    if (wire === 0) {
      yield [field, varint()];
    } else if (wire === 2) {
      const length = varint();
      yield [field, buf.subarray(i, i + length)];
      i += length;
    } else if (wire === 5) {
      yield [field, buf.subarray(i, i + 4)];
      i += 4;
    } else if (wire === 1) {
      yield [field, buf.subarray(i, i + 8)];
      i += 8;
    } else {
      throw new Error(`unsupported wire type ${wire}`);
    }
  }
}

const textDecoder = new TextDecoder();
const zigzag = (v) => (v >> 1) ^ -(v & 1);

function packedVarints(buf) {
  return readVarints(buf);
}

function decodeValue(buf) {
  for (const [field, value] of protoFields(buf)) {
    if (field === 1) return textDecoder.decode(value);
    if (field === 4) return new DataView(value.buffer, value.byteOffset).getFloat32(0, true);
    if (field === 5) return new DataView(value.buffer, value.byteOffset).getFloat64(0, true);
    if (field === 6) return zigzag(value);
    if (field === 7) return Boolean(value);
    if (field === 3 || field === 2) return value;
  }
  return null;
}

function decodeRings(geometry) {
  const rings = [];
  let ring = null;
  let cx = 0;
  let cy = 0;
  let i = 0;
  while (i < geometry.length) {
    const cmd = geometry[i] & 7;
    const count = geometry[i] >> 3;
    i++;
    for (let k = 0; k < count; k++) {
      if (cmd === 1 || cmd === 2) {
        cx += zigzag(geometry[i++]);
        cy += zigzag(geometry[i++]);
        if (cmd === 1) {
          if (ring) rings.push(ring);
          ring = [[cx, cy]];
        } else if (ring) {
          ring.push([cx, cy]);
        }
      } else if (cmd === 7) {
        if (ring) rings.push(ring);
        ring = null;
      }
    }
  }
  if (ring) rings.push(ring);
  return rings;
}

function pointInRing(px, py, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [x1, y1] = ring[i];
    const [x2, y2] = ring[j];
    if (
      y1 > py !== y2 > py &&
      px < ((x2 - x1) * (py - y1)) / (y2 - y1) + x1
    ) {
      inside = !inside;
    }
  }
  return inside;
}

// 地番区域 is like "千代田区_外神田_４丁目__" or
// "京都市伏見区_下鳥羽城ノ越町___": 市区町村_大字_丁目_小字_予備.
export function formatChiban(area, chiban) {
  const parts = String(area || "")
    .split("_")
    .map((p) => p.trim())
    .filter(Boolean);
  const name = parts.join("");
  const num = String(chiban || "").trim();
  if (!name && !num) return "";
  return name + (num ? " " + num : "");
}

// Returns { found, available, parcel, source }. found=false means the
// point is not inside any parcel in the tile (道路・公共用地、任意座標系
// 区域、間引かれた筆など) or the tile itself is absent.
export async function lookupChiban(lat, lon) {
  const source =
    "登記所備付地図データ（法務省）を加工して作成（amx-a MojMap_amx_2024、公共座標系のみ）";
  try {
    const n = 2 ** ZOOM;
    const xFloat = ((lon + 180) / 360) * n;
    const clat = Math.max(-85.0511, Math.min(85.0511, lat));
    const yFloat =
      ((1 - Math.asinh(Math.tan((clat * Math.PI) / 180)) / Math.PI) / 2) * n;
    const x = Math.floor(xFloat);
    const y = Math.floor(yFloat);
    const tile = await loadTile(x, y);
    if (!tile) return { found: false, available: true, parcel: null, source };

    for (const [field, layer] of protoFields(tile)) {
      if (field !== 3) continue;
      let extent = 4096;
      const keys = [];
      const values = [];
      const features = [];
      for (const [lf, lv] of protoFields(layer)) {
        if (lf === 2) features.push(lv);
        else if (lf === 3) keys.push(textDecoder.decode(lv));
        else if (lf === 4) values.push(decodeValue(lv));
        else if (lf === 5) extent = lv;
      }
      const px = (xFloat - x) * extent;
      const py = (yFloat - y) * extent;
      for (const feature of features) {
        let tags = [];
        let geometry = [];
        for (const [ff, fv] of protoFields(feature)) {
          if (ff === 2) tags = packedVarints(fv);
          else if (ff === 4) geometry = packedVarints(fv);
        }
        const rings = decodeRings(geometry);
        let crossings = 0;
        for (const ring of rings) {
          if (pointInRing(px, py, ring)) crossings++;
        }
        if (crossings % 2 !== 1) continue;
        const props = {};
        for (let i = 0; i + 1 < tags.length; i += 2) {
          props[keys[tags[i]]] = values[tags[i + 1]];
        }
        const area = String(props["地番区域"] || "");
        const chiban = String(props["地番"] || "");
        return {
          found: true,
          available: true,
          parcel: {
            address: formatChiban(area, chiban),
            area,
            chiban,
            precision: String(props["精度区分"] || ""),
            coordinateSystem: String(props["座標系"] || ""),
            mapName: String(props["地図名"] || ""),
          },
          source,
        };
      }
    }
    return { found: false, available: true, parcel: null, source };
  } catch {
    return { found: false, available: false, parcel: null, source };
  }
}
