// Google Maps URL resolver for the mapcode-grid search box.
//
// A pasted maps.app.goo.gl / goo.gl/maps short link carries no
// coordinates at all -- it is just a random ID -- so the browser cannot
// decode it locally (and CORS blocks following the redirect there).
// This endpoint follows the redirect chain server-side and extracts
// the point from the final URL:
//
//   pin coordinates   data=!...!3d<lat>!4d<lon>   (preferred)
//   query coordinates ?q=<lat>,<lon> / ll / center / destination
//   view centre       @<lat>,<lon>,<zoom>
//   facility name     /maps/place/<name>/ or /maps/search/<name>/
//   IDs               place_id / query_place_id / ftid / cid /
//                     !1s0x...:0x... (ftid) / !19s<place id>
//
// SSRF guard: only Google Maps hosts may be fetched, at every hop.
// Redirects are followed manually (max 5) with a short timeout, and
// the response body is only read (capped) when the final URL has an
// ID/name but no coordinates. Nothing is guessed: when no point can
// be extracted the caller gets an explicit error, never a fallback
// location.

import { OpenLocationCode } from "open-location-code";

const MAX_URL_LENGTH = 2048;
const MAX_REDIRECTS = 5;
const FETCH_TIMEOUT_MS = 5000;
const MAX_BODY_BYTES = 1024 * 1024;
const USER_AGENT =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/131.0 Safari/537.36";

// maps.app.goo.gl, goo.gl, google.com / www.google.co.jp /
// maps.google.com / consent.google.com ... i.e. a google.* host with
// at most one subdomain label. Deliberately not "any *.google.*":
// googleusercontent.com etc. must not become fetch targets.
const GOOGLE_HOST =
  /^(?:[a-z0-9-]+\.)?google\.[a-z]{2,3}(?:\.[a-z]{2})?$/;

export function isAllowedGoogleMapsUrl(url) {
  if (url.protocol !== "https:" && url.protocol !== "http:") return false;
  const host = url.hostname.toLowerCase();
  if (host === "maps.app.goo.gl") return true;
  if (host === "goo.gl") return url.pathname.startsWith("/maps");
  return GOOGLE_HOST.test(host);
}

// Extract whatever a single Google Maps URL carries. Returns
// { lat, lon, source, name, placeId, ftid, cid, plusCode } with nulls
// for the parts that are absent. Pure; no fetching.
export function parseGoogleMapsUrl(url) {
  const out = {
    lat: null,
    lon: null,
    source: null,
    name: null,
    placeId: null,
    ftid: null,
    cid: null,
    plusCode: null,
  };
  let text = url.href;
  try {
    text = decodeURIComponent(text);
  } catch {
    // Keep the raw href; the numeric patterns still match.
  }

  const pin = text.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
  if (pin) setPoint(out, pin[1], pin[2], "pin");

  const params = url.searchParams;
  for (const key of ["q", "query", "ll", "center", "destination", "daddr"]) {
    const value = params.get(key);
    if (!value) continue;
    const coords = value.match(/^(-?\d+(?:\.\d+)?)[,+ ](-?\d+(?:\.\d+)?)$/);
    if (coords && out.source !== "pin") {
      setPoint(out, coords[1], coords[2], "query");
    }
    const placeId = value.match(/^place_id:([A-Za-z0-9_-]+)$/);
    if (placeId && !out.placeId) out.placeId = placeId[1];
  }

  if (out.lat === null) {
    const centre = text.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)(?:,|\/)/);
    if (centre) setPoint(out, centre[1], centre[2], "center");
  }

  // /maps/search/<lat>,+<lon> and /maps/place/<lat>,+<lon>: a dropped
  // pin shared through search carries its coordinates in the path.
  if (out.lat === null) {
    const pathCoords = url.pathname.match(
      /\/(?:place|search)\/(-?\d+(?:\.\d+)?),\+?(-?\d+(?:\.\d+)?)(?:\/|$)/
    );
    if (pathCoords) setPoint(out, pathCoords[1], pathCoords[2], "query");
  }

  // Bot-check interstitial: google.com/sorry/index?continue=<maps URL>
  // &q=<token>. The real destination (with coordinates) is in
  // "continue"; the q token is NOT a place name.
  const continueRaw = params.get("continue");
  if (continueRaw) {
    try {
      const inner = new URL(continueRaw);
      if (isAllowedGoogleMapsUrl(inner)) {
        const innerParsed = parseGoogleMapsUrl(inner);
        if (out.lat === null && innerParsed.lat !== null) {
          out.lat = innerParsed.lat;
          out.lon = innerParsed.lon;
          out.source = innerParsed.source;
        }
        for (const key of ["name", "placeId", "ftid", "cid", "plusCode"]) {
          if (!out[key] && innerParsed[key]) out[key] = innerParsed[key];
        }
      }
    } catch {
      // ignore a malformed continue
    }
  }

  // Facility / search name from the path. A dropped pin puts DMS
  // coordinates there instead of a name; that is not a name.
  const nameMatch = url.pathname.match(/\/(?:place|search)\/([^/@]+)/);
  if (nameMatch) {
    let name = nameMatch[1];
    try {
      name = decodeURIComponent(name);
    } catch {
      // keep raw
    }
    name = name.replace(/\+/g, " ").trim();
    if (
      name &&
      !/[°'"]/.test(name) &&
      !/^[\d.,\s+-]+$/.test(name) &&
      !/^[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,}$/i.test(name)
    ) {
      out.name = name;
    }
  }
  if (!out.name && url.pathname.startsWith("/maps")) {
    const q = params.get("q") || params.get("query");
    if (
      q &&
      // A long spaceless token is an interstitial/session token,
      // not a facility name.
      !(q.length > 40 && !/\s/.test(q)) &&
      !/^place_id:/.test(q) &&
      !/^-?\d+(?:\.\d+)?[,+ ]-?\d+(?:\.\d+)?$/.test(q) &&
      !/^[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,}$/i.test(q.trim())
    ) {
      out.name = q.trim();
    }
  }

  out.placeId =
    out.placeId ||
    params.get("query_place_id") ||
    params.get("place_id") ||
    text.match(/!19s([A-Za-z0-9_-]{10,})/)?.[1] ||
    null;
  out.ftid =
    params.get("ftid") ||
    text.match(/!1s(0x[0-9a-fA-F]+:0x[0-9a-fA-F]+)/)?.[1] ||
    null;
  out.cid = params.get("cid") || null;

  const plus = text.match(
    /\b([23456789CFGHJMPQRVWX]{8}\+[23456789CFGHJMPQRVWX]{2,})\b/i
  );
  if (plus) out.plusCode = plus[1].toUpperCase();

  return out;
}

function setPoint(out, latRaw, lonRaw, source) {
  const lat = Number(latRaw);
  const lon = Number(lonRaw);
  if (
    Number.isFinite(lat) && lat >= -90 && lat <= 90 &&
    Number.isFinite(lon) && lon >= -180 && lon <= 180 &&
    !(lat === 0 && lon === 0)
  ) {
    out.lat = lat;
    out.lon = lon;
    out.source = source;
  }
}

// Merge a later hop's extraction into the best-so-far: pin beats
// query beats centre; name/IDs fill in when missing.
const SOURCE_RANK = { pin: 3, query: 2, center: 1 };
function mergeParsed(best, next) {
  if (
    next.lat !== null &&
    (best.lat === null ||
      SOURCE_RANK[next.source] > SOURCE_RANK[best.source])
  ) {
    best.lat = next.lat;
    best.lon = next.lon;
    best.source = next.source;
  }
  for (const key of ["name", "placeId", "ftid", "cid", "plusCode"]) {
    if (!best[key] && next[key]) best[key] = next[key];
  }
  return best;
}

export async function resolveGoogleMapsUrl(searchParams, fetchImpl = fetch) {
  const raw = (searchParams.get("url") || "").trim();
  if (!raw || raw.length > MAX_URL_LENGTH) {
    return jsonError("url is required", 400);
  }
  let current;
  try {
    current = new URL(raw);
  } catch {
    return jsonError("url is not a valid URL", 400);
  }
  if (!isAllowedGoogleMapsUrl(current)) {
    return jsonError("only Google Maps URLs can be resolved", 400);
  }

  let best = parseGoogleMapsUrl(current);
  let finalUrl = current;
  let finalResponse = null;

  // A full URL that already carries the pin needs no fetch at all.
  for (let hop = 0; best.source !== "pin" && hop <= MAX_REDIRECTS; hop++) {
    let response;
    try {
      response = await fetchImpl(current.href, {
        redirect: "manual",
        headers: {
          "User-Agent": USER_AGENT,
          "Accept-Language": "ja,en;q=0.8",
        },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });
    } catch (error) {
      const timedOut =
        error instanceof Error &&
        (error.name === "TimeoutError" || error.name === "AbortError");
      return jsonError(
        timedOut
          ? "GoogleマップURLの取得がタイムアウトしました"
          : "GoogleマップURLを取得できませんでした",
        502
      );
    }

    const location = response.headers.get("location");
    if (
      [301, 302, 303, 307, 308].includes(response.status) &&
      location
    ) {
      await cancelBody(response);
      let next;
      try {
        next = new URL(location, current);
      } catch {
        return jsonError("GoogleマップURLのリダイレクト先が不正です", 502);
      }
      if (!isAllowedGoogleMapsUrl(next)) {
        return jsonError(
          "GoogleマップURLのリダイレクト先が許可ホスト外です",
          502
        );
      }
      if (hop === MAX_REDIRECTS) {
        return jsonError("GoogleマップURLのリダイレクトが多すぎます", 502);
      }
      current = next;
      finalUrl = next;
      mergeParsed(best, parseGoogleMapsUrl(next));
      continue;
    }

    finalResponse = response;
    // If the runtime followed redirects despite "manual", response.url
    // is the final URL; only trust it when it stays on an allowed host.
    if (response.url && response.url !== current.href) {
      try {
        const followed = new URL(response.url);
        if (isAllowedGoogleMapsUrl(followed)) {
          finalUrl = followed;
          mergeParsed(best, parseGoogleMapsUrl(followed));
        }
      } catch {
        // ignore; keep what the hops gave us
      }
    }
    break;
  }

  // ID/name but no coordinates in any URL: the final page HTML usually
  // embeds the pin (!3d!4d) or at least the viewport centre. Read a
  // capped prefix only in this case.
  if (
    best.lat === null &&
    finalResponse &&
    finalResponse.ok &&
    (best.placeId || best.ftid || best.cid || best.name)
  ) {
    const html = await readBodyCapped(finalResponse, MAX_BODY_BYTES);
    if (html) {
      const pin = html.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
      const centre =
        pin ||
        html.match(/center=(-?\d+(?:\.\d+)?)%2C(-?\d+(?:\.\d+)?)/) ||
        html.match(/\[null,null,(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)\]/);
      if (centre) {
        const fromBody = { lat: null, lon: null, source: null };
        setPoint(fromBody, centre[1], centre[2], pin ? "pin" : "center");
        if (fromBody.lat !== null) {
          best.lat = fromBody.lat;
          best.lon = fromBody.lon;
          best.source = fromBody.source;
        }
      }
    }
  } else if (finalResponse) {
    await cancelBody(finalResponse);
  }

  if (best.lat === null && best.plusCode) {
    try {
      const decoded = new OpenLocationCode().decode(best.plusCode);
      best.lat = decoded.latitudeCenter;
      best.lon = decoded.longitudeCenter;
      best.source = "pluscode";
    } catch {
      // leave unresolved; reported below
    }
  }

  const result = {
    lat: best.lat,
    lon: best.lon,
    source: best.source,
    name: best.name,
    placeId: best.placeId,
    ftid: best.ftid,
    cid: best.cid,
    plusCode: best.plusCode,
    resolvedUrl: stripTracking(finalUrl),
  };

  if (best.lat === null && !best.name) {
    return new Response(
      JSON.stringify({
        error: "URLから座標を抽出できませんでした",
        ...result,
      }),
      {
        status: 422,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
        },
      }
    );
  }

  return new Response(JSON.stringify(result), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      // A share link points at the same place; a day of caching keeps
      // repeat pastes off Google.
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function stripTracking(url) {
  const clean = new URL(url.href);
  for (const key of ["entry", "g_ep", "g_st", "shorturl", "hl", "skid"]) {
    clean.searchParams.delete(key);
  }
  return clean.href;
}

async function cancelBody(response) {
  try {
    await response.body?.cancel();
  } catch {
    // already consumed/closed
  }
}

async function readBodyCapped(response, cap) {
  if (!response.body) return "";
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  let bytes = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      text += decoder.decode(value, { stream: true });
      if (bytes >= cap) break;
    }
  } catch {
    // partial text is still usable
  } finally {
    try {
      await reader.cancel();
    } catch {
      // ignore
    }
  }
  return text;
}

function jsonError(message, status) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
