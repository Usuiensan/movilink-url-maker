import QRCode from "qrcode-svg";
import { OpenLocationCode } from "open-location-code";
import { decodeDensoMapcode, densoMapcode, densoMapcodeCompact } from "./mapcode.js";
import { MAPCODE_GRID_HTML } from "./mapcode-grid.js";
import { fetchLeftApproachVias } from "./left-approach.js";
import { abrGeocode, abrReverse, normalizeAddressInput } from "./abr.js";
import { rubyLookup } from "./ruby.js";
import { lookupJusho } from "./jusho.js";
import { lookupChiban } from "./chiban.js";
import { resolveGoogleMapsUrl } from "./gmaps-url.js";
import { LINK_PAGE_HTML } from "./link-page.js";
import { PWA_HEAD, pwaAssetResponse } from "./pwa.js";
import {
  fetchTownTile,
  TOWN_TILE_MIN_Z,
  TOWN_TILE_MAX_Z,
} from "./town-tile.js";
import {
  fetchParkingTile,
  PARKING_TILE_MIN_Z,
  PARKING_TILE_MAX_Z,
} from "./parking-tile.js";
import {
  fetchBaseTile,
  BASE_TILE_CACHE_CONTROL,
} from "./base-tile.js";
import {
  fetchIntersectionTile,
  INTERSECTION_TILE_MIN_Z,
  INTERSECTION_TILE_MAX_Z,
} from "./intersection-tile.js";

const MOVILINK_BASE =
  "https://d1vi1on7fqof1y.cloudfront.net/?";
const PUBLIC_URL = "https://go.usuiensan.dev/route";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    try {
      if (request.method === "GET" || request.method === "HEAD") {
        const pwa = pwaAssetResponse(url, request.method === "HEAD");
        if (pwa) return pwa;
      }

      // mapcode.usuiensan.dev serves only the mapcode choice pages.
      if (
        url.hostname === "mapcode.usuiensan.dev" &&
        (request.method === "GET" || request.method === "HEAD")
      ) {
        return await mapcodeChoiceResponse(url, request.method === "HEAD");
      }

      if (url.pathname === "/api/movilink" && request.method === "POST") {
        const body = await request.json();
        const route = parseBodyRoute(body);
        route.leftApproach = body.leftApproach === true;
        if (route.leftApproach) await applyLeftApproach(route);
        return jsonResponse({
          url: makePublicUrl(route),
          links: makeAppLinks(route),
        });
      }

      if (
        url.pathname === "/mapcode-grid" &&
        (request.method === "GET" || request.method === "HEAD")
      ) {
        return mapcodeGridResponse(request.method === "HEAD");
      }

      // Top page: link generator (elements in; route display, destination
      // Google Maps and Street View links out, grid link auxiliary).
      if (
        (url.pathname === "/" || url.pathname === "/link") &&
        (request.method === "GET" || request.method === "HEAD")
      ) {
        return linkPageResponse(request.method === "HEAD");
      }

      // Point resolution for the link generator: place name / address,
      // coordinates, mapcode, Plus Code or a Google Maps URL -> lat/lon.
      if (url.pathname === "/api/point" && request.method === "GET") {
        return resolvePointInput(url.searchParams.get("q"), env);
      }

      if (url.pathname === "/api/reverse" && request.method === "GET") {
        const lat = Number(url.searchParams.get("lat"));
        const lon = Number(url.searchParams.get("lon"));
        if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
          return jsonResponse({ error: "lat and lon are required" }, 400);
        }
        return jsonResponse(await reverseInfo(lat, lon), 200,
          { "Cache-Control": "public, max-age=86400" });
      }

      // ABR geocoder (VM102, via abr.usuiensan.dev tunnel): validated
      // proxy only, see src/abr.js. Errors are JSON 400/502 there.
      if (url.pathname === "/api/abr-geocode" && request.method === "GET") {
        return abrGeocode(url.searchParams, env);
      }

      if (url.pathname === "/api/abr-reverse" && request.method === "GET") {
        return abrReverse(url.searchParams, env);
      }

      // Place-name ruby (furigana) from ABR town master kana, via the
      // VM102 ruby-lookup service. See src/ruby.js.
      if (url.pathname === "/api/ruby" && request.method === "GET") {
        return rubyLookup(url.searchParams, env);
      }

      // Google Maps share/short URL resolution for the grid search box:
      // follows the redirect chain on Google hosts only and extracts
      // the pin coordinates / facility name. See src/gmaps-url.js.
      if (url.pathname === "/api/gmaps-url" && request.method === "GET") {
        return resolveGoogleMapsUrl(url.searchParams);
      }

      if (url.pathname === "/api/jusho" && request.method === "GET") {
        const lat = Number(url.searchParams.get("lat"));
        const lon = Number(url.searchParams.get("lon"));
        if (
          !Number.isFinite(lat) || lat < -90 || lat > 90 ||
          !Number.isFinite(lon) || lon < -180 || lon > 180
        ) {
          return jsonResponse({ error: "valid lat and lon are required" }, 400);
        }
        return jsonResponse(await lookupJusho(lat, lon), 200,
          { "Cache-Control": "public, max-age=3600" });
      }

      if (url.pathname === "/api/chiban" && request.method === "GET") {
        const lat = Number(url.searchParams.get("lat"));
        const lon = Number(url.searchParams.get("lon"));
        if (
          !Number.isFinite(lat) || lat < -90 || lat > 90 ||
          !Number.isFinite(lon) || lon < -180 || lon > 180
        ) {
          return jsonResponse({ error: "valid lat and lon are required" }, 400);
        }
        return jsonResponse(await lookupChiban(lat, lon));
      }

      // 丁目境界タイル（国勢調査町丁・字等境界2020の中継・変換）。
      // 境界はほぼ不変なので長期キャッシュさせる。
      const townTileMatch = url.pathname.match(
        /^\/api\/town-tile\/(\d+)\/(\d+)\/(\d+)\.pbf$/
      );
      if (townTileMatch && request.method === "GET") {
        const z = Number(townTileMatch[1]);
        const x = Number(townTileMatch[2]);
        const y = Number(townTileMatch[3]);
        if (
          z < TOWN_TILE_MIN_Z || z > TOWN_TILE_MAX_Z ||
          x >= 2 ** z || y >= 2 ** z
        ) {
          return new Response("Not Found", { status: 404 });
        }
        const tile = await fetchTownTile(z, x, y);
        if (tile === null) {
          return new Response("Not Found", {
            status: 404,
            headers: { "Cache-Control": "public, max-age=3600" },
          });
        }
        return new Response(tile, {
          status: 200,
          headers: {
            "Content-Type": "application/vnd.mapbox-vector-tile",
            "Cache-Control": "public, max-age=604800",
          },
        });
      }

      // 駐車規制タイル（JARTIC交通規制情報、VM102で生成・配信）。
      // 月次更新なのでキャッシュは1週間まで。
      const parkingTileMatch = url.pathname.match(
        /^\/api\/parking-tile\/(\d+)\/(\d+)\/(\d+)\.pbf$/
      );
      if (parkingTileMatch && request.method === "GET") {
        const z = Number(parkingTileMatch[1]);
        const x = Number(parkingTileMatch[2]);
        const y = Number(parkingTileMatch[3]);
        if (
          z < PARKING_TILE_MIN_Z || z > PARKING_TILE_MAX_Z ||
          x >= 2 ** z || y >= 2 ** z
        ) {
          return new Response("Not Found", { status: 404 });
        }
        const tile = await fetchParkingTile(z, x, y, env);
        if (tile === null) {
          return new Response("Not Found", {
            status: 404,
            headers: { "Cache-Control": "public, max-age=3600" },
          });
        }
        return new Response(tile, {
          status: 200,
          headers: {
            "Content-Type": "application/vnd.mapbox-vector-tile",
            "Cache-Control": "public, max-age=604800",
          },
        });
      }

      // 交差点名タイル（OpenStreetMap、VM102で生成・配信）。
      // 月次程度の更新なのでキャッシュは1週間まで。
      const intersectionTileMatch = url.pathname.match(
        /^\/api\/intersection-tile\/(\d+)\/(\d+)\/(\d+)\.pbf$/
      );
      if (intersectionTileMatch && request.method === "GET") {
        const z = Number(intersectionTileMatch[1]);
        const x = Number(intersectionTileMatch[2]);
        const y = Number(intersectionTileMatch[3]);
        if (
          z < INTERSECTION_TILE_MIN_Z || z > INTERSECTION_TILE_MAX_Z ||
          x >= 2 ** z || y >= 2 ** z
        ) {
          return new Response("Not Found", { status: 404 });
        }
        const tile = await fetchIntersectionTile(z, x, y, env);
        if (tile === null) {
          return new Response("Not Found", {
            status: 404,
            headers: { "Cache-Control": "public, max-age=3600" },
          });
        }
        return new Response(tile, {
          status: 200,
          headers: {
            "Content-Type": "application/vnd.mapbox-vector-tile",
            "Cache-Control": "public, max-age=604800",
          },
        });
      }

      // 住居表示タイル（GSI experimental_jhj、z18のみ）。データなし区域は
      // 上流が404を返す正常な欠落だが、ブラウザのコンソールに大量の
      // 404エラーが出るため、空のFeatureCollection（200）に変換して返す。
      const jushoTileMatch = url.pathname.match(
        /^\/api\/jusho-tile\/18\/(\d+)\/(\d+)\.geojson$/
      );
      if (jushoTileMatch && request.method === "GET") {
        const x = Number(jushoTileMatch[1]);
        const y = Number(jushoTileMatch[2]);
        if (x >= 2 ** 18 || y >= 2 ** 18) {
          return new Response("Not Found", { status: 404 });
        }
        try {
          const upstream = await fetch(
            `https://cyberjapandata.gsi.go.jp/xyz/experimental_jhj/18/${x}/${y}.geojson`,
            {
              headers: {
                "User-Agent": "go.usuiensan.dev mapcode-grid (jusho tile proxy)",
              },
              signal: AbortSignal.timeout(10000),
              cf: { cacheTtl: 86400, cacheEverything: true },
            }
          );
          if (upstream.status === 404) {
            return new Response(
              JSON.stringify({ type: "FeatureCollection", features: [] }),
              {
                status: 200,
                headers: {
                  "Content-Type": "application/geo+json",
                  "Cache-Control":
                    "public, max-age=86400, stale-while-revalidate=86400",
                },
              }
            );
          }
          if (!upstream.ok || !upstream.body) throw new Error("upstream");
          return new Response(upstream.body, {
            status: 200,
            headers: {
              "Content-Type": "application/geo+json",
              "Cache-Control":
                "public, max-age=86400, stale-while-revalidate=86400",
            },
          });
        } catch {
          return new Response("Bad Gateway", {
            status: 502,
            headers: { "Cache-Control": "no-store" },
          });
        }
      }

      // 背景地図タイル（OSM系）のキャッシュプロキシ。openstreetmap.deは
      // 1枚約1.2秒かかるためエッジ＋ブラウザキャッシュを効かせる。
      const baseTileMatch = url.pathname.match(
        /^\/api\/base-tile\/(osm|osmja)\/(\d+)\/(\d+)\/(\d+)(?:@2x)?\.(?:png|jpg)$/
      );
      if (baseTileMatch && request.method === "GET") {
        const tile = await fetchBaseTile(
          baseTileMatch[1],
          Number(baseTileMatch[2]),
          Number(baseTileMatch[3]),
          Number(baseTileMatch[4])
        );
        if (tile === null) {
          return new Response("Not Found", {
            status: 404,
            headers: { "Cache-Control": "no-store" },
          });
        }
        const headers = {
          "Content-Type": tile.contentType,
          "Cache-Control": BASE_TILE_CACHE_CONTROL,
        };
        if (tile.contentLength) headers["Content-Length"] = tile.contentLength;
        return new Response(tile.body, { status: 200, headers });
      }

      // mapcode.usuiensan.dev/<マップコード> (e.g. /790875*55): choice
      // page for opening that point as a map, as a route, as a moviLink
      // destination, in Street View, etc. The same path form also works
      // on go.usuiensan.dev. Spaced / zoned forms are accepted, with
      // spaces percent-encoded or written as "/" separators.
      if (request.method === "GET" || request.method === "HEAD") {
        const mapcodePage = await mapcodeChoiceResponse(url, request.method === "HEAD");
        if (mapcodePage) return mapcodePage;
      }

      if (
        (url.pathname !== "/movilink" && url.pathname !== "/route") ||
        (request.method !== "GET" && request.method !== "HEAD")
      ) {
        return new Response("Not Found", { status: 404 });
      }

      const route = parseQueryRoute(url.searchParams);
      route.leftApproach = ["1", "true"].includes(url.searchParams.get("left"));
      if (route.leftApproach) await applyLeftApproach(route);
      await resolvePlaceholderNames(route);
      return launchPageResponse(route, request.method === "HEAD");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Invalid route";

      if (url.pathname === "/api/movilink") {
        return jsonResponse({ error: message }, 400);
      }

      return new Response(`Invalid route: ${message}`, { status: 400 });
    }
  },
};

function mapcodeGridResponse(headOnly = false) {
  const headers = {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-cache",
    "Content-Security-Policy":
      "default-src 'self'; script-src 'unsafe-inline' https://static.cloudflareinsights.com; style-src 'unsafe-inline'; img-src https: data:; connect-src https:; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Content-Type-Options": "nosniff",
  };

  return new Response(headOnly ? null : MAPCODE_GRID_HTML, {
    status: 200,
    headers,
  });
}

function linkPageResponse(headOnly = false) {
  return new Response(headOnly ? null : LINK_PAGE_HTML, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-cache",
      "Content-Security-Policy":
        "default-src 'self'; script-src 'unsafe-inline' https://static.cloudflareinsights.com; style-src 'unsafe-inline'; connect-src 'self' https://cloudflareinsights.com; manifest-src 'self'; worker-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

// Resolve a free-form point input to {lat, lon, name, source}.
// Order: Google Maps URL, coordinates, Plus Code, mapcode, then
// address (ABR, machiaza-or-better only, same rule as the grid search)
// and finally Nominatim for facility names. Anything unresolved is an
// explicit error - never a guessed point.
async function resolvePointInput(raw, env) {
  // NFKC so fullwidth coordinates / Plus Code / mapcode also parse.
  const q = String(raw ?? "").normalize("NFKC").trim();
  if (!q || q.length > 500) {
    return jsonResponse({ error: "地点を入力してください" }, 400);
  }

  if (/^https?:\/\//i.test(q)) {
    const res = await resolveGoogleMapsUrl(new URLSearchParams({ url: q }));
    const data = await res.json().catch(() => null);
    if (res.ok && data && Number.isFinite(data.lat) && Number.isFinite(data.lon)) {
      return jsonResponse({
        lat: data.lat, lon: data.lon,
        name: data.name || null, source: "google-maps-url",
      });
    }
    return jsonResponse(
      { error: (data && data.error) || "GoogleマップURLを解読できませんでした" },
      res.status === 400 ? 400 : 502
    );
  }

  const coord = q.match(/^(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)$/);
  if (coord) {
    const lat = Number(coord[1]), lon = Number(coord[2]);
    if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
      return jsonResponse({ lat, lon, name: null, source: "coordinates" });
    }
    return jsonResponse({ error: "座標の範囲が不正です" }, 400);
  }

  const olc = new OpenLocationCode();
  const plusToken = q.split(/\s+/)[0];
  if (plusToken.includes("+") && olc.isValid(plusToken)) {
    if (olc.isFull(plusToken)) {
      const area = olc.decode(plusToken);
      return jsonResponse({
        lat: round6(area.latitudeCenter), lon: round6(area.longitudeCenter),
        name: null, source: "plus-code",
      });
    }
    // Short Plus Code: recover against the locality text after it
    // (e.g. "PPJ4+MRX 豊島区、東京都"), geocoded via ABR/Nominatim.
    const locality = q.slice(plusToken.length).trim();
    const ref = locality ? await geocodeText(locality, env) : null;
    if (ref) {
      const area = olc.decode(olc.recoverNearest(plusToken, ref.lat, ref.lon));
      return jsonResponse({
        lat: round6(area.latitudeCenter), lon: round6(area.longitudeCenter),
        name: locality, source: "plus-code-short",
      });
    }
    return jsonResponse(
      { error: "短縮Plus Codeは後ろに市区町村名が必要です（例: PPJ4+MRX 豊島区）" },
      400
    );
  }

  const mapcode = decodeDensoMapcode(q);
  if (mapcode) {
    return jsonResponse({
      lat: round6(mapcode.lat), lon: round6(mapcode.lon),
      name: mapcode.code, source: "mapcode",
    });
  }

  const found = await geocodeText(q, env);
  if (found) return jsonResponse(found);
  return jsonResponse({ error: `地点を解決できませんでした: ${q}` }, 404);
}

function round6(value) {
  return Math.round(value * 1e6) / 1e6;
}

const ABR_LEVEL_RANK = {
  unknown: 0, pref: 1, prefecture: 1, city: 2, oaza: 3, oaza_cho: 3,
  machiaza: 4, machiaza_detail: 4, blk: 5, block: 5, rsdtdsp_blk: 5,
  rsdt: 6, residential: 6, rsdtdsp_rsdt: 6, prc: 7, parcel: 7,
};

async function geocodeText(rawQ, env) {
  // Pasted addresses often carry a postal code / fullwidth digits /
  // kanji banchi that ABR cannot match; normalize before both ABR
  // and Nominatim (see normalizeAddressInput in abr.js).
  const q = normalizeAddressInput(rawQ);
  try {
    const res = await abrGeocode(new URLSearchParams({ address: q }), env);
    if (res.ok) {
      const data = await res.json().catch(() => null);
      const features = data?.type === "FeatureCollection" && Array.isArray(data.features)
        ? data.features
        : data?.type === "Feature" ? [data] : [];
      for (const f of features) {
        const p = f?.properties || {};
        const rank = ABR_LEVEL_RANK[String(p.match_level).toLowerCase()] ?? -1;
        if (rank < ABR_LEVEL_RANK.machiaza) continue;
        const c = f.geometry?.coordinates;
        if (!Array.isArray(c)) continue;
        const lon = Number(c[0]), lat = Number(c[1]);
        if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
        const sa = p.structured_address || {};
        const name = (typeof p.matched_address === "string" && p.matched_address.trim()) ||
          [sa.pref, sa.city, sa.oaza_cho, sa.chome].filter(Boolean).join("") || q;
        return { lat: round6(lat), lon: round6(lon), name, source: "abr" };
      }
    }
  } catch { /* fall through to Nominatim */ }

  try {
    const url = "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1" +
      `&accept-language=ja&q=${encodeURIComponent(q)}`;
    const res = await fetch(url, {
      headers: { "User-Agent": "go.usuiensan.dev link generator (personal)" },
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) {
      const data = await res.json().catch(() => null);
      const hit = Array.isArray(data) ? data[0] : null;
      if (hit) {
        const lat = Number(hit.lat), lon = Number(hit.lon);
        if (Number.isFinite(lat) && Number.isFinite(lon)) {
          return {
            lat: round6(lat), lon: round6(lon),
            name: typeof hit.display_name === "string" ? hit.display_name : q,
            source: "nominatim",
          };
        }
      }
    }
  } catch { /* unresolved */ }
  return null;
}

function parseQueryRoute(searchParams) {
  const fromRaw = searchParams.get("from");
  const viaRaw = searchParams.getAll("via");
  const toRaw = searchParams.get("to");

  if (!toRaw) {
    throw new Error('Missing "to" parameter');
  }

  const from = fromRaw ? parseRoutePoint(fromRaw) : null;
  const vias = viaRaw.map(parseRoutePoint);
  const to = parseRoutePoint(toRaw);
  const points = [...vias, to];

  if (points.length > 10) {
    throw new Error("Too many destinations. Maximum is 10.");
  }

  const routeName = cleanName(searchParams.get("name") || to.name);
  return { name: routeName, from, points };
}

function parseBodyRoute(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new Error("Request body must be an object");
  }

  if (body.via !== undefined && !Array.isArray(body.via)) {
    throw new Error('"via" must be an array');
  }

  if (body.to === undefined || body.to === null) {
    throw new Error("Missing destination");
  }

  const nameValue = body.name === undefined || body.name === null
    ? "ChatGPT Route"
    : body.name;

  if (typeof nameValue !== "string") {
    throw new Error('"name" must be a string');
  }

  const name = cleanName(nameValue);

  if (!name) {
    throw new Error("Route name is empty");
  }
  const from = body.from === undefined || body.from === null
    ? null
    : parsePointObject(body.from);
  const vias = (body.via || []).map(parsePointObject);
  const to = parsePointObject(body.to);
  const points = [...vias, to];

  if (points.length > 10) {
    throw new Error("Too many destinations. Maximum is 10.");
  }

  return { name, from, points };
}

// Short public form, e.g.
//   https://go.usuiensan.dev/route?name=ロピア小田原高田店&to=57413872_65,ロピア小田原高田店
// Points inside a mapcode zone are written as the compact mapcode
// ("*" becomes "_", spaces dropped); other points keep lat,lon.
// Names are left unencoded so the URL stays readable when copied;
// only characters that would break the query are fullwidth-ified by
// cleanName, and spaces become "+".
function makePublicUrl(route) {
  const { name, from, points } = route;
  const vias = points.slice(0, -1);
  const to = points[points.length - 1];
  const parts = [`name=${urlName(name)}`];

  if (from) {
    parts.push(`from=${pointParam(from)}`);
  }
  for (const point of vias) {
    parts.push(`via=${pointParam(point)}`);
  }
  parts.push(`to=${pointParam(to)}`);
  if (route.leftApproach) parts.push("left=1");

  return `${PUBLIC_URL}?${parts.join("&")}`;
}

function urlName(name) {
  return cleanName(name).replaceAll(" ", "+");
}

function pointParam(point) {
  const compact = densoMapcodeCompact(Number(point.lat), Number(point.lon));
  const head = compact ?? `${point.lat},${point.lon}`;
  return `${head},${urlName(point.name)}`;
}

function makeMovilinkUrl({ name, from, points }) {
  const parts = [`rpn=${name}`];

  if (from) {
    parts.push(`dep_lat=${from.lat}`);
    parts.push(`dep_lon=${from.lon}`);
    parts.push(`dep_pn=${from.name}`);
  }

  points.forEach((point, i) => {
    parts.push(`dest[${i}]_lat=${point.lat}`);
    parts.push(`dest[${i}]_lon=${point.lon}`);
    parts.push(`dest[${i}]_pn=${point.name}`);
  });

  const base64 = utf8ToBase64(parts.join("&"));
  return MOVILINK_BASE + base64;
}

// External navigation apps. A link is null when the app cannot represent
// the route (too many via points), so callers never get a silently
// truncated route.
function makeAppLinks(route) {
  return {
    grid: makeGridCheckUrl(route.points[route.points.length - 1]),
    movilink: makeMovilinkUrl(route),
    googleMaps: makeGoogleMapsUrl(route),
    appleMaps: makeAppleMapsUrl(route),
    yahooCarnavi: makeYahooCarnaviUrl(route),
    carnavitime: makeCarnavitimeUrl(route),
  };
}

// Destination check mode: open the point itself on the grid map
// (住居表示 + 時間制限駐車区間 on) instead of a navigation app, so the
// exact spot can be inspected before setting off.
function makeGridCheckUrl(point) {
  const params = new URLSearchParams({
    lat: point.lat,
    lon: point.lon,
    z: "17",
    mode: "none",
    jusho: "1",
    parking: "72",
  });
  return `https://go.usuiensan.dev/mapcode-grid?${params.toString()}`;
}

function splitRoute({ from, points }) {
  return { from, vias: points.slice(0, -1), to: points[points.length - 1] };
}

function coordPair(point) {
  return `${point.lat},${point.lon}`;
}

function makeGoogleMapsUrl(route) {
  const { from, vias, to } = splitRoute(route);
  const url = new URL("https://www.google.com/maps/dir/");
  url.searchParams.set("api", "1");
  url.searchParams.set("travelmode", "driving");
  if (from) {
    url.searchParams.set("origin", coordPair(from));
  }
  if (vias.length > 0) {
    url.searchParams.set("waypoints", vias.map(coordPair).join("|"));
  }
  url.searchParams.set("destination", coordPair(to));
  return url.toString();
}

function makeAppleMapsUrl(route) {
  const { from, vias, to } = splitRoute(route);
  const url = new URL("https://maps.apple.com/directions");
  url.searchParams.set("mode", "driving");
  if (from) {
    url.searchParams.set("source", coordPair(from));
  }
  for (const via of vias) {
    url.searchParams.append("waypoint", coordPair(via));
  }
  url.searchParams.set("destination", coordPair(to));
  return url.toString();
}

// Yahoo!カーナビ official URL scheme:
// yjcarnavi://navi/select?point=current&point=lat,lon,name&...
// Points are origin, up to 3 vias, destination (5 points maximum).
function makeYahooCarnaviUrl(route) {
  const { from, vias, to } = splitRoute(route);
  if (vias.length > 3) {
    return null;
  }
  const point = (p) => `${p.lat},${p.lon},${encodeURIComponent(p.name)}`;
  const parts = [from ? point(from) : "current", ...vias.map(point), point(to)];
  return `yjcarnavi://navi/select?${parts.map((p) => `point=${p}`).join("&")}`;
}

// カーナビタイム (undocumented scheme, verified on iOS 2026-12-15):
// carnavitime://route?datum=wgs84&g_name=..&g_lat=..&g_lon=..
// Coordinates are milliarcseconds (degrees * 3600000); datum=wgs84 makes
// the app convert from WGS84 to its internal Tokyo datum. Origin is
// s_*, vias are via1_* .. via8_*, destination is g_*.
function makeCarnavitimeUrl(route) {
  const { from, vias, to } = splitRoute(route);
  if (vias.length > 8) {
    return null;
  }
  const mas = (value) => Math.round(Number(value) * 3600000);
  const params = new URLSearchParams({ datum: "wgs84" });
  const addPoint = (prefix, point) => {
    params.set(`${prefix}_name`, point.name);
    params.set(`${prefix}_lat`, String(mas(point.lat)));
    params.set(`${prefix}_lon`, String(mas(point.lon)));
  };
  if (from) {
    addPoint("s", from);
  }
  vias.forEach((via, i) => addPoint(`via${i + 1}`, via));
  addPoint("g", to);
  return `carnavitime://route?${params.toString()}`;
}

// Left-approach mode: prepend generated via points that make the
// destination arrive on the left, turning at signalised intersections
// as a rule. Existing user via points are kept after the generated
// ones; generation failure leaves the route unchanged and is reported
// on the page instead of silently pretending.
async function applyLeftApproach(route) {
  const dest = route.points[route.points.length - 1];
  try {
    const found = await fetchLeftApproachVias(
      { lat: Number(dest.lat), lon: Number(dest.lon) },
      850,
      route.from
        ? { lat: Number(route.from.lat), lon: Number(route.from.lon) }
        : null
    );
    if (!found || found.vias.length === 0) {
      route.leftApproachNote = "左寄せ経由地を生成できませんでした";
      return;
    }
    const generated = found.vias.map((v) =>
      validatePoint(v.lat.toFixed(6), v.lon.toFixed(6), "通過"));
    const room = 9 - (route.points.length - 1);
    route.points = [...generated.slice(-Math.max(room, 0)), ...route.points];
    route.leftApproachTurns = found.turns.slice(-3);
  } catch {
    route.leftApproachNote = "左寄せ経由地の生成に失敗しました（道路データ取得不可）";
  }
}

function launchPageResponse(route, headOnly = false) {
  const links = makeAppLinks(route);
  const target = links.movilink;
  const qrDataUri = makeQrDataUri(target);
  const appButtons = [
    ["moviLinkで開く", links.movilink, null],
    ["Googleマップで開く", links.googleMaps, null],
    ["Appleマップで開く", links.appleMaps, null],
    [
      "Yahoo!カーナビで開く",
      links.yahooCarnavi,
      "Yahoo!カーナビは経由地3か所まで",
    ],
    [
      "カーナビタイムで開く",
      links.carnavitime,
      "カーナビタイムは経由地8か所まで",
    ],
  ]
    .map(([label, href, limitNote]) =>
      href
        ? `<a class="open" href="${escapeHtml(href)}">${label}</a>`
        : `<p class="note">${label}（${limitNote}のため、このルートでは開けません）</p>`
    )
    .join("\n    ");
  const routeName = escapeHtml(route.name);
  const departure = route.from
    ? escapeHtml(route.from.name)
    : "現在地";
  const pointItems = route.points
    .map((point, index) => {
      const label = index === route.points.length - 1 ? "目的地" : `経由地 ${index + 1}`;
      const codes = getLocationCodes(point);
      return `<li><span>${label}</span><strong>${escapeHtml(point.name)}</strong><small>Plus Code: ${escapeHtml(codes.plusCode)}<br>MAPCODE: ${escapeHtml(codes.mapcode)}<br><a href="${escapeHtml(makeGridCheckUrl(point))}">グリッドマップで確認</a></small></li>`;
    })
    .join("");

  const html = `<!doctype html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">${PWA_HEAD}
  <meta name="robots" content="noindex,nofollow">
  <title>ルートを開く</title>
  <style>
    :root { color-scheme: light dark; font-family: system-ui, sans-serif; }
    body { margin: 0; padding: 24px; background: Canvas; color: CanvasText; }
    main { max-width: 560px; margin: 0 auto; }
    h1 { font-size: 1.4rem; margin: 0 0 8px; }
    .route-name { margin: 0 0 20px; opacity: .8; }
    .route { margin: 0 0 24px; padding: 0; list-style: none; }
    .route li { display: grid; grid-template-columns: 5.5rem 1fr; gap: 8px; padding: 10px 0; border-bottom: 1px solid color-mix(in srgb, CanvasText 18%, transparent); }
    .route span { opacity: .65; }
    .route small { grid-column: 2; white-space: nowrap; opacity: .8; }
    .qr { display: block; box-sizing: border-box; width: min(272px, 100%); height: auto; margin: 32px auto; padding: 16px; background: white; }
    .open { display: block; margin: 12px 0; padding: 14px 18px; border-radius: 10px; text-align: center; text-decoration: none; font-weight: 700; background: ButtonFace; color: ButtonText; border: 1px solid color-mix(in srgb, CanvasText 30%, transparent); }
    .note { margin-top: 16px; font-size: .9rem; opacity: .7; line-height: 1.5; }
  </style>
</head>
<body>
  <main>
    <h1>ルートを開く</h1>
    <p class="route-name">${routeName}</p>
    <ul class="route">
      <li><span>出発地</span><strong>${departure}</strong></li>
      ${pointItems}
    </ul>
    ${route.leftApproach ? `<p class="note">目的地左寄せモード${route.leftApproachNote ? `（${escapeHtml(route.leftApproachNote)}）` : ""}</p><a class="open" href="?${escapeHtml(new URLSearchParams({ name: route.name, ...(route.from ? { from: pointParam(route.from) } : {}), to: pointParam(route.points[route.points.length - 1]) }).toString())}">左寄せモードを解除</a>` : `<button class="open" id="left-mode" type="button">目的地左寄せモードで開く</button><script>document.getElementById("left-mode").addEventListener("click",function(){var base=${JSON.stringify("?name=")};var go=function(from){location.href="?name="+encodeURIComponent(${JSON.stringify(route.name)})+"&to="+encodeURIComponent(${JSON.stringify(pointParam(route.points[route.points.length - 1]))})+"&left=1"+(from?"&from="+from:"")};var existing=${JSON.stringify(route.from ? pointParam(route.from) : null)};if(existing){go(encodeURIComponent(existing))}else if(navigator.geolocation){navigator.geolocation.getCurrentPosition(function(p){go(p.coords.latitude.toFixed(6)+","+p.coords.longitude.toFixed(6)+","+encodeURIComponent("現在地"))},function(){go(null)},{timeout:5000})}else{go(null)}});</script>`}
    <a class="open" href="${escapeHtml(links.grid)}">目的地をグリッドマップで確認</a>
    <p class="note">moviLink・Yahoo!カーナビ・カーナビタイムは、スマホにアプリが入っている場合のみ起動します（入っていない端末やパソコンでは開けません）。</p>
    ${appButtons}
    <img class="qr" src="${qrDataUri}" alt="moviLink URIのQRコード" width="240" height="240">
    <p class="note">QRコードをスマホで読み取ると、moviLinkでこのルートを開けます（moviLinkアプリが入っている場合のみ起動します）。</p>
  </main>
</body>
</html>`;

  const headers = {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
    "Content-Security-Policy": "default-src 'none'; img-src 'self' data:; manifest-src 'self'; worker-src 'self'; connect-src 'self' https://cloudflareinsights.com; style-src 'unsafe-inline'; script-src 'unsafe-inline' https://static.cloudflareinsights.com; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
  };

  return new Response(headOnly ? null : html, { status: 200, headers });
}

// Returns a Response for mapcode-host requests and for mapcode-shaped
// paths on any host, or null when the path is not mapcode-shaped (so the
// normal routing / 404 handling applies). On the mapcode host every
// non-root path is treated as a mapcode attempt and invalid codes are
// rejected explicitly instead of a bare 404.
async function mapcodeChoiceResponse(url, headOnly = false) {
  const isMapcodeHost = url.hostname === "mapcode.usuiensan.dev";
  let raw;
  try {
    raw = decodeURIComponent(url.pathname).replace(/^\/+|\/+$/g, "");
  } catch {
    raw = url.pathname.replace(/^\/+|\/+$/g, "");
  }
  if (!raw) {
    return isMapcodeHost ? mapcodeInputPageResponse(headOnly) : null;
  }
  // "57/413/872*65" style separators count as spaces.
  const candidate = raw.replaceAll("/", " ").trim();
  const looksLikeMapcode = /^[\d\s]+([*_]\d{1,2})?$/.test(candidate);
  if (!isMapcodeHost && !looksLikeMapcode) return null;

  const decoded = decodeDensoMapcode(candidate);
  if (!decoded) {
    return mapcodeInvalidPageResponse(raw, headOnly);
  }
  const nameParam = url.searchParams.get("name");
  const point = validatePoint(
    decoded.lat.toFixed(6),
    decoded.lon.toFixed(6),
    nameParam && nameParam.trim() ? nameParam : decoded.code
  );
  const route = { name: point.name, from: null, points: [point] };
  await resolvePlaceholderNames(route);
  return mapcodeChoicePageResponse(route, decoded, headOnly);
}

function mapcodePageHeaders() {
  return {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
    "Content-Security-Policy": "default-src 'none'; img-src 'self' data:; manifest-src 'self'; worker-src 'self'; connect-src 'self' https://cloudflareinsights.com; style-src 'unsafe-inline'; script-src 'unsafe-inline' https://static.cloudflareinsights.com; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
  };
}

const MAPCODE_PAGE_STYLE = `
    :root { color-scheme: light dark; font-family: system-ui, sans-serif; }
    body { margin: 0; padding: 24px; background: Canvas; color: CanvasText; }
    main { max-width: 560px; margin: 0 auto; }
    h1 { font-size: 1.4rem; margin: 0 0 8px; overflow-wrap: anywhere; }
    h2 { font-size: 1.05rem; margin: 28px 0 4px; }
    .lead { margin: 0 0 16px; line-height: 1.7; overflow-wrap: anywhere; }
    .sub { margin: 0 0 20px; opacity: .8; line-height: 1.6; overflow-wrap: anywhere; }
    .info { margin: 0 0 8px; padding: 4px 16px; border-radius: 10px; border: 1px solid color-mix(in srgb, CanvasText 18%, transparent); }
    .info div { display: grid; grid-template-columns: 8.5rem 1fr; gap: 8px; padding: 8px 0; }
    .info div + div { border-top: 1px solid color-mix(in srgb, CanvasText 12%, transparent); }
    .info dt { opacity: .65; }
    .info dd { margin: 0; overflow-wrap: anywhere; }
    .info dd small { display: block; opacity: .65; margin-top: 2px; }
    @media (max-width: 480px) { .info div { grid-template-columns: 6.8rem 1fr; } }
    .group-desc { margin: 0 0 4px; font-size: .9rem; opacity: .7; line-height: 1.5; }
    .open { display: block; margin: 12px 0; padding: 14px 18px; border-radius: 10px; text-align: center; text-decoration: none; font-weight: 700; background: ButtonFace; color: ButtonText; border: 1px solid color-mix(in srgb, CanvasText 30%, transparent); }
    a.open { text-align: left; }
    .btn-title { display: block; }
    .btn-desc { display: block; margin-top: 4px; font-weight: 400; font-size: .88rem; line-height: 1.5; opacity: .75; }
    .note { margin-top: 16px; font-size: .9rem; opacity: .7; line-height: 1.5; }
    .qr { display: block; box-sizing: border-box; width: min(272px, 100%); height: auto; margin: 32px auto; padding: 16px; background: white; }
    input { box-sizing: border-box; width: 100%; padding: 14px; font-size: 1.1rem; border-radius: 10px; border: 1px solid color-mix(in srgb, CanvasText 30%, transparent); background: Canvas; color: CanvasText; }
    button.open { width: 100%; cursor: pointer; font-size: 1rem; }`;

function mapcodeChoicePageResponse(route, decoded, headOnly = false) {
  const point = route.points[0];
  const links = makeAppLinks(route);
  const coord = coordPair(point);
  const codes = getLocationCodes(point);
  const googleMap = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(coord)}`;
  const streetView = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${encodeURIComponent(coord)}`;
  const appleMap = `https://maps.apple.com/?ll=${encodeURIComponent(coord)}&q=${encodeURIComponent(point.name)}`;
  const routePage = makePublicUrl(route);
  const leftRoutePage = `${routePage}&left=1`;
  // Grouped by what the visitor wants to do, with a plain-language
  // description under each button so first-time visitors can tell
  // "just look at the place" apart from "navigate there".
  const groups = [
    ["場所を見る", "地図や写真で、この場所がどこかを確認します。", [
      ["Googleマップで場所を見る", googleMap,
        "地図上にピンを表示します。周辺を確認したいときに。"],
      ["ストリートビューで現地を見る", streetView,
        "道路から撮影した写真で、現地の様子を確認できます。"],
      ["Appleマップで場所を見る", appleMap,
        "iPhone・Macのマップでピンを表示します。"],
    ]],
    ["ここへ行く", "現在地からこの場所までの経路案内・カーナビを開始します。moviLink・Yahoo!カーナビ・カーナビタイムは、スマホにアプリが入っている場合のみ起動します（入っていない端末やパソコンでは開けません）。", [
      ["Googleマップで経路案内", links.googleMaps,
        "現在地からこの場所までの道順を表示します。"],
      ["moviLinkを目的地に設定", links.movilink,
        "カーナビアプリ「moviLink」で、この場所を目的地にします。※スマホにアプリが入っている場合のみ起動します。"],
      ["Appleマップで経路案内", links.appleMaps,
        "現在地からこの場所までの道順を表示します。"],
      ["Yahoo!カーナビで案内", links.yahooCarnavi,
        "カーナビアプリ「Yahoo!カーナビ」で案内を開始します。※スマホにアプリが入っている場合のみ起動します。"],
      ["カーナビタイムで案内", links.carnavitime,
        "カーナビアプリ「カーナビタイム」で案内を開始します。※スマホにアプリが入っている場合のみ起動します。"],
    ]],
    ["詳しく確認・その他の開き方", "出発地の指定や、周辺情報の重ね表示など。", [
      ["ルート選択画面を開く", routePage,
        "出発地・経由地を指定して、使うナビアプリを選べる画面です。"],
      ["目的地が左側に来るルートで開く（左寄せ）", leftRoutePage,
        "到着時に目的地が道路の左側になるよう回り込む経由地を足します。車の乗り降りに便利です。"],
      ["グリッドマップで詳しく確認", links.grid,
        "住居表示・駐車規制などを地図に重ねて確認できる画面です。"],
    ]],
  ]
    .map(([title, desc, items]) => {
      const buttons = items
        .filter(([, href]) => href)
        .map(([label, href, note]) =>
          `<a class="open" href="${escapeHtml(href)}"><span class="btn-title">${label}</span><span class="btn-desc">${note}</span></a>`)
        .join("\n    ");
      return buttons
        ? `<h2>${title}</h2>\n    <p class="group-desc">${desc}</p>\n    ${buttons}`
        : "";
    })
    .filter(Boolean)
    .join("\n    ");
  const html = `<!doctype html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">${PWA_HEAD}
  <meta name="robots" content="noindex,nofollow">
  <title>MAPCODE ${escapeHtml(decoded.code)} の場所を開く</title>
  <style>${MAPCODE_PAGE_STYLE}</style>
</head>
<body>
  <main>
    <h1>この場所を開く</h1>
    <p class="lead">マップコード「${escapeHtml(decoded.code)}」が示す場所を、各種の地図・ナビアプリで開くページです。<br>見たいだけなら「場所を見る」、向かうなら「ここへ行く」から選んでください。</p>
    <dl class="info">
      <div><dt>場所の名前・目安</dt><dd>${escapeHtml(point.name)}<small>リンクに付けられた名前、または最寄りの住所です。</small></dd></div>
      <div><dt>マップコード</dt><dd>${escapeHtml(decoded.code)}<small>カーナビで多く用いられる、場所を示すコードです。</small></dd></div>
      <div><dt>緯度・経度</dt><dd>${escapeHtml(coord)}</dd></div>
      <div><dt>Plus Code</dt><dd>${escapeHtml(codes.plusCode)}<small>Googleマップ等で使える、もう一つの位置コードです。</small></dd></div>
    </dl>
    ${groups}
    <img class="qr" src="${makeQrDataUri(links.movilink)}" alt="moviLinkでこの場所を目的地に開くQRコード" width="240" height="240">
    <p class="note">QRコードをスマホで読み取ると、カーナビアプリ「moviLink」でこの場所を目的地に開けます（moviLinkアプリが入っている場合のみ起動します）。</p>
  </main>
</body>
</html>`;
  return new Response(headOnly ? null : html, {
    status: 200,
    headers: mapcodePageHeaders(),
  });
}

function mapcodeInputPageResponse(headOnly = false) {
  const html = `<!doctype html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">${PWA_HEAD}
  <meta name="robots" content="noindex,nofollow">
  <title>マップコードで開く</title>
  <style>${MAPCODE_PAGE_STYLE}</style>
</head>
<body>
  <main>
    <h1>マップコードで開く</h1>
    <p class="sub">マップコード（カーナビで多く用いられる、場所を示すコード）を入力すると、その場所をGoogleマップ・ストリートビュー・カーナビアプリ等で開く選択画面を表示します。<br>URL形式: mapcode.usuiensan.dev/790875*55</p>
    <input id="code" inputmode="numeric" autocomplete="off" placeholder="例: 790875*55 / 57 413 872*65">
    <button class="open" id="go" type="button">開く</button>
    <script>
      var go = function () {
        var v = document.getElementById("code").value.trim();
        if (v) location.href = "/" + encodeURIComponent(v);
      };
      document.getElementById("go").addEventListener("click", go);
      document.getElementById("code").addEventListener("keydown", function (e) {
        if (e.key === "Enter") go();
      });
    </script>
  </main>
</body>
</html>`;
  return new Response(headOnly ? null : html, {
    status: 200,
    headers: mapcodePageHeaders(),
  });
}

function mapcodeInvalidPageResponse(raw, headOnly = false) {
  const html = `<!doctype html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">${PWA_HEAD}
  <meta name="robots" content="noindex,nofollow">
  <title>マップコードが無効です</title>
  <style>${MAPCODE_PAGE_STYLE}</style>
</head>
<body>
  <main>
    <h1>マップコードが無効です</h1>
    <p class="sub">「${escapeHtml(raw)}」はマップコードとして解読できませんでした。<br>形式の例: 790875*55 / 790 875*55 / 57 413 872*65（ゾーン付き）</p>
    <a class="open" href="https://mapcode.usuiensan.dev/">マップコードを入力し直す</a>
  </main>
</body>
</html>`;
  return new Response(headOnly ? null : html, {
    status: 400,
    headers: mapcodePageHeaders(),
  });
}

function makeQrDataUri(value) {
  const svg = new QRCode({
    content: value,
    padding: 4,
    width: 240,
    height: 240,
    color: "#000000",
    background: "#ffffff",
  }).svg();

  return `data:image/svg+xml;base64,${utf8ToBase64(svg)}`;
}

function getLocationCodes(point) {
  try {
    return {
      plusCode: new OpenLocationCode().encode(
        Number(point.lat),
        Number(point.lon)
      ),
      mapcode:
        densoMapcode(Number(point.lat), Number(point.lon)) ??
        "算出できません",
    };
  } catch {
    return { plusCode: "算出できません", mapcode: "算出できません" };
  }
}

// A route point in a query parameter, in any of these forms:
//   57413872_65,ロピア小田原高田店   compact mapcode ("_" for "*")
//   57 413 872*65,ロピア小田原高田店 spaced mapcode
//   647313_83,東京駅                 zone 0 omitted
//   35.287719,139.188988,ロピア小田原高田店  coordinates
// The name may be omitted, in which case the mapcode (or "目的地")
// is used. Names may contain commas.
function parseRoutePoint(value) {
  const trimmed = String(value).trim();

  const coord = trimmed.match(
    /^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)(?:\s*,\s*([\s\S]*))?$/
  );
  if (coord) {
    return validatePoint(coord[1], coord[2], coord[3]?.trim() || "目的地");
  }

  const comma = trimmed.indexOf(",");
  const codePart = comma < 0 ? trimmed : trimmed.slice(0, comma).trim();
  const namePart = comma < 0 ? "" : trimmed.slice(comma + 1).trim();
  const decoded = decodeDensoMapcode(codePart);
  if (decoded) {
    return validatePoint(
      decoded.lat.toFixed(6),
      decoded.lon.toFixed(6),
      namePart || decoded.code
    );
  }

  throw new Error(
    `Point must be mapcode,name or latitude,longitude,name: ${value}`
  );
}

function parsePointObject(point) {
  if (!point || typeof point !== "object" || Array.isArray(point)) {
    throw new Error("Invalid point");
  }

  if (point.lat === undefined || point.lon === undefined) {
    throw new Error("Point must include lat and lon");
  }

  return validatePoint(point.lat, point.lon, point.name);
}

function validatePoint(latValue, lonValue, nameValue) {
  const lat = Number(latValue);
  const lon = Number(lonValue);

  if (typeof nameValue !== "string" || !nameValue.trim()) {
    throw new Error("Point name is empty");
  }

  const name = cleanName(nameValue);

  if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
    throw new Error(`Invalid latitude: ${lat}`);
  }

  if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
    throw new Error(`Invalid longitude: ${lon}`);
  }

  return { lat: String(lat), lon: String(lon), name };
}


// Default point names ("目的地" or a bare mapcode) are replaced with
// the nearest address, taxi-meter style: municipality + town/chome
// (+ house number when known), falling back to a road name.
// Source is OpenStreetMap Nominatim (no API key; the taxi app's ORS
// key cannot be embedded in this Worker). Results are cached per
// ~100m cell, and any failure keeps the placeholder name.
const reverseNameCache = new Map();
const reverseInflight = new Map();

function isPlaceholderName(name) {
  return name === "目的地" || /^[0-9]+( [0-9]{3}){0,2}\*[0-9]{2}$/.test(name);
}

async function resolvePlaceholderNames(route) {
  const points = [...(route.from ? [route.from] : []), ...route.points];
  await Promise.all(points.map(async (point) => {
    if (!isPlaceholderName(point.name)) return;
    const name = await reverseName(Number(point.lat), Number(point.lon));
    if (name) {
      if (route.name === point.name) route.name = name;
      point.name = name;
    }
  }));
}

async function reverseName(lat, lon) {
  return (await reverseInfo(lat, lon)).name;
}

// {name, address, road}: name is the composed destination name, address is
// municipality + town/chome (+ house number), road is the street name
// (通り名) when OSM has one. The grid page shows address/road on hover.
async function reverseInfo(lat, lon) {
  // ~11m cell: the grid page hovers cell by cell, so every layer of cache
  // (browser, edge Cache API, in-isolate, Nominatim cf cache) must key on
  // the cell, not the raw coordinates, or each mousemove is a cold fetch.
  const clat = lat.toFixed(4), clon = lon.toFixed(4);
  const key = `${clat},${clon}`;
  if (reverseNameCache.has(key)) return reverseNameCache.get(key);
  if (reverseInflight.has(key)) return reverseInflight.get(key);
  const promise = (async () => {
    const cacheKey = new Request(
      `https://go.usuiensan.dev/api/reverse?lat=${clat}&lon=${clon}`);
    try {
      const hit = await caches.default.match(cacheKey);
      if (hit) return await hit.json();
    } catch { /* Cache API unavailable (tests); fall through */ }
    let info = { name: null, address: null, road: null };
    try {
      const url = "https://nominatim.openstreetmap.org/reverse?format=jsonv2" +
        `&lat=${clat}&lon=${clon}&zoom=18&accept-language=ja`;
      const response = await fetch(url, {
        headers: { "User-Agent": "go.usuiensan.dev route naming (personal)" },
        signal: AbortSignal.timeout(5000),
        cf: { cacheTtl: 86400, cacheEverything: true },
      });
      if (response.ok) {
        const data = await response.json();
        info = composeAddressInfo(data.address || {});
      }
    } catch {
      info = { name: null, address: null, road: null };
    }
    if (info.name) {
      reverseNameCache.set(key, info);
      if (reverseNameCache.size > 2000) {
        reverseNameCache.delete(reverseNameCache.keys().next().value);
      }
      try {
        await caches.default.put(cacheKey, new Response(JSON.stringify(info), {
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "public, max-age=86400",
          },
        }));
      } catch { /* best effort */ }
    }
    return info;
  })();
  reverseInflight.set(key, promise);
  promise.finally(() => {
    if (reverseInflight.get(key) === promise) reverseInflight.delete(key);
  });
  return promise;
}

function composeAddressInfo(address) {
  const jp = (v) => (typeof v === "string" && /[\u3040-\u30ff\u3400-\u9fff]/.test(v) ? v.trim() : null);
  const city = jp(address.city) || jp(address.town) || jp(address.village) || jp(address.county);
  const ward = jp(address.suburb);
  const neighbourhood = jp(address.neighbourhood);
  const quarter = jp(address.quarter);
  const town = neighbourhood || quarter;
  const road = jp(address.road);
  const roadName = road && /(通り|街道|国道|県道|府道|都道|環七|バイパス)$/.test(road) ? road : null;
  const house = typeof address.house_number === "string" ? address.house_number.trim() : null;

  const parts = [];
  if (city) parts.push(city);
  if (ward && ward !== city && !(city && city.includes(ward))) parts.push(ward);
  if (town && !parts.some((p) => p.includes(town))) parts.push(town);
  let addressText = parts.join("");
  if (addressText && house && town && /丁目$/.test(town)) addressText += house;
  let name = addressText;
  if (!name && roadName) name = roadName;
  else if (name && !town && roadName) name += roadName;
  // 通り名 for display: any named Japanese road, not only 通り/街道 suffixes.
  const roadText = roadName || (road && !/丁目$|;|階/.test(road) ? road : null);
  return { name: name || null, address: addressText || null, road: roadText };
}

function cleanName(value) {
  return String(value)
    .trim()
    .replaceAll("&", "＆")
    .replaceAll("=", "＝")
    .replaceAll("#", "＃")
    .replaceAll("?", "？")
    .replaceAll("+", "＋")
    .replaceAll("%", "％");
}

function utf8ToBase64(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...extraHeaders },
  });
}
