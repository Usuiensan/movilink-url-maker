// 交差点名タイル（OpenStreetMap）のプロキシ。
//
// データはVM102で取得・集約・タイル生成し、nginx静的配信
// （192.168.68.100:8795、トンネル経由で abr.usuiensan.dev）から
// /intersection-tiles/{z}/{x}/{y}.pbf として出す。Workerは検証と中継だけ。
// 原典: OpenStreetMap contributors (ODbL)。日本の交差点名は
// highway=traffic_signals ノードの name として登録されているものを使い、
// 同名・近接ノードは同一交差点として集約済み。
// 手元の全国交差点名調査データ（公開しない判定済み）は再配布になるため
// 使わない。表示側に出典明記が必要。

export const INTERSECTION_TILE_MIN_Z = 12;
export const INTERSECTION_TILE_MAX_Z = 16;

const DEFAULT_INTERSECTION_TILE_BASE =
  "https://abr.usuiensan.dev/intersection-tiles";
const INTERSECTION_TIMEOUT_MS = 10000;

const tileCache = new Map(); // "z/x/y" -> Promise<Uint8Array|null>
const MAX_CACHED = 128;

// タイルを返す。データが無いタイル・上流異常はnull（404扱い）。
// 上流異常をキャッシュに残さないよう、nullは即座に外す。
export function fetchIntersectionTile(z, x, y, env) {
  const key = `${z}/${x}/${y}`;
  if (tileCache.has(key)) return tileCache.get(key);
  const base = String(
    env?.INTERSECTION_TILE_BASE || DEFAULT_INTERSECTION_TILE_BASE
  ).replace(/\/+$/, "");
  const promise = (async () => {
    try {
      const response = await fetch(`${base}/${z}/${x}/${y}.pbf`, {
        headers: {
          "User-Agent": "go.usuiensan.dev mapcode-grid (intersection tile proxy)",
        },
        signal: AbortSignal.timeout(INTERSECTION_TIMEOUT_MS),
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
