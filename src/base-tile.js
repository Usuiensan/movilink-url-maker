// 背景地図タイル（OSM系）のキャッシュプロキシ。
//
// 実測（2026-12-24、VM102から池袋z16）:
// - tile.openstreetmap.de（日英併記）はドイツのサーバでHTTP/1.1のみ、
//   1枚あたり約1.2秒。25枚表示で約6秒かかるのが「タイルが遅い」の正体。
// - tile.openstreetmap.jp Bright-JA（日本語のみ）は中央値約80msと速いが、
//   Cache-Controlが無くブラウザキャッシュが効きにくい。未描画タイルは
//   数秒かかることがある（仙台初回で最大13.8秒を実測）。
// - Bright-JAのPNG（256px）は平均75〜88KB/枚と重い（地理院stdは35KB）。
//   一度.jpg（平均約15KB）にしたが、画質低下に加え、高ズーム並列取得時に
//   上流変換が "Renderer timeout"（503）となり、本番プロキシ経由で
//   池袋z19の25枚中10枚が404になることを実測した（2026-12-24）。
//   .webpも変換待ちで遅い（松山z19で中央値約1.2秒）。
// - 代わりに@2x.png（512px）をtileSize:512 + zoomOffset:-1で使う。
//   512pxタイル約6枚で256pxタイル25枚分を覆うため、画面あたり容量は
//   PNG256と同程度（池袋z16相当で約1.3MB vs 約1.6MB）で、文字・線は
//   PNG256より高精細。地図z20では@2x z19が実解像度相当になる。
//   @2x.pngは高知・池袋の並列取得で全枚200、中央値約0.2〜0.4秒だった。
// - 日英併記（.de）が体感で速いのは、直接取得では1枚約0.9〜1.2秒と
//   遅い一方、タイルが小さく（z19中央値約5〜12KB）、事前描画済みで
//   変換失敗・再試行が無く、プロキシ＋ブラウザキャッシュ後は
//   池袋z19の25枚が約0.15秒で返るため。
// 地理院タイル（標準/淡色/航空写真）はCloudFront配信で約70msと速いため
// プロキシしない。
//
// Worker経由にすることで、Cloudflareエッジキャッシュ（7日）＋
// ブラウザキャッシュ（7日、stale-while-revalidate）を効かせ、
// ブラウザとはHTTP/2で多重化する。出典表記は表示側のattributionで維持。
// 上流への負荷はキャッシュでむしろ減る。
// 応答はarrayBufferで全量読まず、上流bodyをそのままストリーミング返却する。

export const BASE_TILE_SOURCES = {
  osm: { base: "https://tile.openstreetmap.de", suffix: ".png", type: "image/png" },
  osmja: {
    base: "https://tile.openstreetmap.jp/styles/osm-bright-ja",
    suffix: "@2x.png",
    type: "image/png",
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
      const response = await fetch(`${src.base}/${z}/${x}/${y}${src.suffix}`, {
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
