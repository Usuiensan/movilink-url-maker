// 背景地図タイル（OSM系）のキャッシュプロキシ。
//
// 実測（2026-12-24、VM102から池袋z16）:
// - tile.openstreetmap.de（日英併記）はドイツのサーバでHTTP/1.1のみ、
//   1枚あたり約1.2秒。25枚表示で約6秒かかるのが「タイルが遅い」の正体。
// - tile.openstreetmap.jp Bright-JA（日本語のみ）は中央値約80msと速いが、
//   Cache-Controlが無くブラウザキャッシュが効きにくい。未描画タイルは
//   数秒かかることがある（仙台初回で最大13.8秒を実測）。
// - Bright-JAのPNGは平均75〜88KB/枚と重い（地理院stdは35KB）。
//   同じタイルを.jpgで取ると平均約15KB（約1/5）で、z18の日本語ラベルも
//   読めることを目視確認済み（2026-12-24）。そのためosmjaはjpgで取る。
//   初回のjpg変換で上流が約100ms余分にかかる場合があるが、上流nginxと
//   Cloudflareエッジの両方にキャッシュされ、2回目以降は25枚0.24秒前後。
// 地理院タイル（標準/淡色/航空写真）はCloudFront配信で約70msと速いため
// プロキシしない。
//
// Worker経由にすることで、Cloudflareエッジキャッシュ（7日）＋
// ブラウザキャッシュ（7日、stale-while-revalidate）を効かせ、
// ブラウザとはHTTP/2で多重化する。出典表記は表示側のattributionで維持。
// 上流への負荷はキャッシュでむしろ減る。
// 応答はarrayBufferで全量読まず、上流bodyをそのままストリーミング返却する。

export const BASE_TILE_SOURCES = {
  osm: { base: "https://tile.openstreetmap.de", ext: "png", type: "image/png" },
  osmja: {
    base: "https://tile.openstreetmap.jp/styles/osm-bright-ja",
    ext: "jpg",
    type: "image/jpeg",
  },
};

export const BASE_TILE_MAX_Z = 19;
const BASE_TILE_TIMEOUT_MS = 15000;
export const BASE_TILE_CACHE_CONTROL =
  "public, max-age=604800, stale-while-revalidate=86400";

// タイル画像を { body, contentType, contentLength } で返す。
// 範囲外・上流異常はnull（404扱い）。
export async function fetchBaseTile(source, z, x, y) {
  const src = BASE_TILE_SOURCES[source];
  if (!src) return null;
  if (
    !Number.isInteger(z) || z < 0 || z > BASE_TILE_MAX_Z ||
    !Number.isInteger(x) || !Number.isInteger(y) ||
    x < 0 || y < 0 || x >= 2 ** z || y >= 2 ** z
  ) {
    return null;
  }
  // 並列コールド取得時に上流が間欠的に失敗することがある（2026-12-24実測:
  // 広島25枚中4枚がプロキシ経由404、直後は200）。失敗時のみ最大3回まで
  // 再試行し、空白タイルを減らす。
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) {
      await new Promise((resolve) => setTimeout(resolve, 150 * attempt));
    }
    try {
      const response = await fetch(`${src.base}/${z}/${x}/${y}.${src.ext}`, {
        headers: {
          "User-Agent": "go.usuiensan.dev mapcode-grid (base tile cache proxy)",
        },
        signal: AbortSignal.timeout(BASE_TILE_TIMEOUT_MS),
        cf: { cacheTtl: 604800, cacheEverything: true },
      });
      if (!response.ok || !response.body) continue;
      return {
        body: response.body,
        contentType: src.type,
        contentLength: response.headers.get("Content-Length"),
      };
    } catch {
      // 次の試行へ
    }
  }
  return null;
}
