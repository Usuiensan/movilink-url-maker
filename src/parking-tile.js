// 駐車規制タイル（JARTIC交通規制情報）のプロキシ。
//
// データはVM102で月次に取得・抽出・タイル生成し、nginx静的配信
// （192.168.68.100:8795、トンネル経由で abr.usuiensan.dev）から
// /parking-tiles/{z}/{x}/{y}.pbf として出す。Workerは検証と中継だけ。
// 原典: JARTIC「交通規制情報」オープンデータ（各都道府県警察の
// 交通規制データベース、CC BY 4.0互換、出典・加工明記）。
//
// 「駐車禁止の線が無い＝駐車可」ではない。JARTIC自身が入力漏れ・
// 不一致があり得ると明記しており、法定駐車禁止場所（道交法44条・
// 45条）も含まれない。表示側の凡例・注記でその旨を明示する。

export const PARKING_TILE_MIN_Z = 11;
export const PARKING_TILE_MAX_Z = 16;

const DEFAULT_PARKING_TILE_BASE = "https://abr.usuiensan.dev/parking-tiles";
const PARKING_TIMEOUT_MS = 10000;

const tileCache = new Map(); // "z/x/y" -> Promise<Uint8Array|null>
const MAX_CACHED = 128;

// タイルを返す。データが無いタイル・上流異常はnull（404扱い）。
// 上流異常をキャッシュに残さないよう、nullは即座に外す。
export function fetchParkingTile(z, x, y, env) {
  const key = `${z}/${x}/${y}`;
  if (tileCache.has(key)) return tileCache.get(key);
  const base = String(env?.PARKING_TILE_BASE || DEFAULT_PARKING_TILE_BASE)
    .replace(/\/+$/, "");
  const promise = (async () => {
    try {
      const response = await fetch(`${base}/${z}/${x}/${y}.pbf`, {
        headers: { "User-Agent": "go.usuiensan.dev mapcode-grid (parking tile proxy)" },
        signal: AbortSignal.timeout(PARKING_TIMEOUT_MS),
        cf: { cacheTtl: 604800, cacheEverything: true },
      });
      if (!response.ok) return null;
      return new Uint8Array(await response.arrayBuffer());
    } catch {
      return null;
    }
  })();
  tileCache.set(key, promise);
  if (tileCache.size > MAX_CACHED) {
    tileCache.delete(tileCache.keys().next().value);
  }
  promise.then((res) => {
    if (res === null && tileCache.get(key) === promise) {
      tileCache.delete(key);
    }
  });
  return promise;
}
