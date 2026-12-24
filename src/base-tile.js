// 背景地図タイル（OSM系）のキャッシュプロキシ。
//
// 実測（2026-12-24、VM102から池袋z16）:
// - tile.openstreetmap.de（日英併記）はドイツのサーバでHTTP/1.1のみ、
//   1枚あたり約1.2秒。25枚表示で約6秒かかるのが「タイルが遅い」の正体。
// - tile.openstreetmap.jp Bright-JA（日本語のみ）は中央値約80msと速いが、
//   Cache-Controlが無くブラウザキャッシュが効きにくい。未描画タイルは
//   数秒かかることがある。
// 地理院タイル（標準/淡色/航空写真）はCloudFront配信で約70msと速いため
// プロキシしない。
//
// Worker経由にすることで、Cloudflareエッジキャッシュ（7日）＋
// ブラウザキャッシュ（7日、stale-while-revalidate）を効かせ、
// ブラウザとはHTTP/2で多重化する。出典表記は表示側のattributionで維持。
// 上流への負荷はキャッシュでむしろ減る。

export const BASE_TILE_SOURCES = {
  osm: "https://tile.openstreetmap.de",
  osmja: "https://tile.openstreetmap.jp/styles/osm-bright-ja",
};

export const BASE_TILE_MAX_Z = 19;
const BASE_TILE_TIMEOUT_MS = 15000;
export const BASE_TILE_CACHE_CONTROL =
  "public, max-age=604800, stale-while-revalidate=86400";

// タイル画像を返す。範囲外・上流異常はnull（404扱い）。
export async function fetchBaseTile(source, z, x, y) {
  const base = BASE_TILE_SOURCES[source];
  if (!base) return null;
  if (
    !Number.isInteger(z) || z < 0 || z > BASE_TILE_MAX_Z ||
    !Number.isInteger(x) || !Number.isInteger(y) ||
    x < 0 || y < 0 || x >= 2 ** z || y >= 2 ** z
  ) {
    return null;
  }
  try {
    const response = await fetch(`${base}/${z}/${x}/${y}.png`, {
      headers: {
        "User-Agent": "go.usuiensan.dev mapcode-grid (base tile cache proxy)",
      },
      signal: AbortSignal.timeout(BASE_TILE_TIMEOUT_MS),
      cf: { cacheTtl: 604800, cacheEverything: true },
    });
    if (!response.ok) return null;
    return new Uint8Array(await response.arrayBuffer());
  } catch {
    return null;
  }
}
