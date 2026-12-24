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

export async function abrGeocode(searchParams, env) {
  const raw = searchParams.get("address");
  const address = raw === null ? "" : raw.trim();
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
