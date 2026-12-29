// ABR (アドレス・ベース・レジストリ) geocoder proxy.
//
// The ABR server itself runs on VM102 (127.0.0.1:8794 there, published
// through a tunnel as abr.usuiensan.dev). This Worker only validates
// input and forwards to its /geocode and /reverse endpoints; no ABR
// data is downloaded, imported or transformed here. The upstream base
// can be overridden with the ABR_BASE_URL Worker variable (e.g. while
// the tunnel hostname is being set up).
//
// Responses are the upstream GeoJSON FeatureCollection as-is. Anything
// else from upstream (non-2xx, timeout, non-JSON, unexpected shape) is
// a 502 with a JSON error, so callers can fall back to GSI/Nominatim
// instead of parsing a tunnel error page. Work per request is one
// fetch plus one JSON parse of a small payload (Worker CPU limit).

const DEFAULT_ABR_BASE = "https://abr.usuiensan.dev";
const ABR_TIMEOUT_MS = 4000;
export const ABR_ADDRESS_MAX_LENGTH = 100;

// Normalize a pasted address before geocoding. ABR resolves the bare
// address ("静岡県伊東市東松原町16-4") but not the same address with a
// postal code in front ("〒414-0022 静岡県伊東市東松原町１６−４"
// failed in production, 2026-12-29), and kanji-numeral banchi
// ("十六番四号") only match at town level. So: NFKC (fullwidth digits
// and hyphens), drop a leading/trailing postal code when an address
// follows it, unify dash variants between digits, remove spaces
// around Japanese text, and convert kanji numerals in a trailing
// 番/号 (town names like 一番町 are untouched: they do not end in
// 番号/番地). A lone postal code is kept as-is so Nominatim can
// still resolve it.
const KANJI_DIGITS = {
  一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9,
};
function kanjiNumber(text) {
  let total = 0, current = 0;
  for (const ch of text) {
    if (ch in KANJI_DIGITS) current = KANJI_DIGITS[ch];
    else if (ch === "十") { total += (current || 1) * 10; current = 0; }
    else if (ch === "百") { total += (current || 1) * 100; current = 0; }
    else return null;
  }
  return total + current;
}
const KANJI_NUM = "[一二三四五六七八九十百]+";
export function normalizeAddressInput(raw) {
  let q = String(raw ?? "").normalize("NFKC").trim();
  // Dash variants (minus sign, en/em dash, choonpu, ...) between digits.
  q = q.replace(/(\d)[‐‑‒–—―−ー](\d)/g, "$1-$2");
  // Postal code prefix/suffix, only when an address remains. A bare
  // code needs a separator so a trailing banchi like 町123-4567 is
  // not mistaken for one; with 〒 the separator may be omitted.
  const stripped = q
    .replace(/^(?:〒|郵便番号)\s*\d{3}-?\d{4}[\s、,]*/, "")
    .replace(/^\d{3}-\d{4}(?:[\s、,]+|(?=[぀-ヿ㐀-鿿]))/, "")
    .replace(/^\d{7}(?:[\s、,]+|(?=[぀-ヿ㐀-鿿]))/, "")
    .replace(/[\s、,]*(?:〒|郵便番号)\s*\d{3}-?\d{4}$/, "")
    .replace(/[\s、,]+\d{3}-\d{4}$/, "")
    .trim();
  if (stripped && /[^\d\s-]/.test(stripped)) q = stripped;
  // Spaces inside Japanese addresses ("静岡県 伊東市 東松原町 16-4").
  q = q.replace(/(?<=[^\x00-\x7F])\s+|\s+(?=[^\x00-\x7F])/g, "");
  // Kanji-numeral banchi at the end: 十六番四号 / 十六番地 / 十六の四 / 十六-四.
  q = q.replace(
    new RegExp(`(${KANJI_NUM})番(${KANJI_NUM})号$`),
    (m, a, b) => `${kanjiNumber(a)}番${kanjiNumber(b)}号`
  );
  q = q.replace(
    new RegExp(`(${KANJI_NUM})(番地|番|号)$`),
    (m, a, unit) => `${kanjiNumber(a)}${unit}`
  );
  q = q.replace(
    new RegExp(`(${KANJI_NUM})の(${KANJI_NUM})$`),
    (m, a, b) => `${kanjiNumber(a)}-${kanjiNumber(b)}`
  );
  q = q.replace(
    new RegExp(`(${KANJI_NUM})-(${KANJI_NUM})$`),
    (m, a, b) => `${kanjiNumber(a)}-${kanjiNumber(b)}`
  );
  return q;
}

export async function abrGeocode(searchParams, env) {
  const raw = searchParams.get("address");
  const address = raw === null ? "" : normalizeAddressInput(raw);
  if (
    !address ||
    [...address].length > ABR_ADDRESS_MAX_LENGTH ||
    /[\u0000-\u001f\u007f]/.test(address)
  ) {
    return jsonError(
      `address is required (1-${ABR_ADDRESS_MAX_LENGTH} characters)`,
      400
    );
  }
  return proxyAbr("/geocode", { address }, env);
}

export async function abrReverse(searchParams, env) {
  const lat = parseCoordinate(searchParams.get("lat"), 90);
  const lon = parseCoordinate(searchParams.get("lon"), 180);
  if (lat === null || lon === null) {
    return jsonError("valid lat and lon are required", 400);
  }
  return proxyAbr("/reverse", { lat: String(lat), lon: String(lon) }, env);
}

// Strict coordinate parse: missing/empty must not become 0, and hex or
// other Number() oddities are rejected.
function parseCoordinate(raw, limit) {
  if (raw === null) return null;
  const text = raw.trim();
  if (!/^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(text)) return null;
  const value = Number(text);
  return Number.isFinite(value) && Math.abs(value) <= limit ? value : null;
}

async function proxyAbr(path, params, env) {
  const base = String(env?.ABR_BASE_URL || DEFAULT_ABR_BASE).replace(
    /\/+$/,
    ""
  );
  let upstreamUrl;
  try {
    upstreamUrl = new URL(base + path);
    if (upstreamUrl.protocol !== "https:" && upstreamUrl.protocol !== "http:") {
      throw new Error("unsupported protocol");
    }
  } catch {
    return jsonError("ABR geocoder is not configured", 502);
  }
  for (const [key, value] of Object.entries(params)) {
    upstreamUrl.searchParams.set(key, value);
  }

  let upstream;
  try {
    upstream = await fetch(upstreamUrl, {
      headers: { Accept: "application/geo+json, application/json" },
      signal: AbortSignal.timeout(ABR_TIMEOUT_MS),
    });
  } catch (error) {
    const timedOut =
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError");
    return jsonError(
      timedOut ? "ABR geocoder timed out" : "ABR geocoder unavailable",
      502
    );
  }
  if (!upstream.ok) {
    return jsonError("ABR geocoder unavailable", 502, {
      upstream_status: upstream.status,
    });
  }

  let data;
  try {
    data = await upstream.json();
  } catch {
    return jsonError("ABR geocoder returned invalid JSON", 502);
  }
  const isFeatureCollection =
    data !== null &&
    typeof data === "object" &&
    data.type === "FeatureCollection" &&
    Array.isArray(data.features);
  const isFeature =
    data !== null && typeof data === "object" && data.type === "Feature";
  if (!isFeatureCollection && !isFeature) {
    return jsonError("ABR geocoder returned unexpected data", 502);
  }

  return new Response(JSON.stringify(data), {
    status: 200,
    headers: {
      "Content-Type": "application/geo+json; charset=utf-8",
      // Address/coordinate -> ABR match is stable between data
      // releases; a day of caching keeps repeat searches off VM102.
      "Cache-Control": "public, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function jsonError(message, status, extra = {}) {
  return new Response(JSON.stringify({ error: message, ...extra }), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
