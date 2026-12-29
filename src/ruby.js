// Place-name ruby (furigana) for the mapcode grid readout.
//
// Readings come from the ABR town master kana fields, served by the
// ruby-lookup service on VM102 (~/work/ruby-lookup there, published as
// abr.usuiensan.dev/ruby through the same tunnel/nginx as the ABR
// geocoder). No reading is ever guessed here: when the town cannot be
// identified, or its reading is ambiguous within the municipality,
// parts is null and the grid shows the name without ruby.
//
// Two lookup forms:
//   ?lat=&lon=   ABR reverse -> lg_code + machiaza_id -> exact town
//   ?lg=&town=   municipality code (5 digits) + town/chome name, for
//                住居表示 lines whose town comes from GSI tiles
// Response: { parts: [[name, hiragana], ...] | null }

import { abrReverse } from "./abr.js";

const DEFAULT_RUBY_BASE = "https://abr.usuiensan.dev";
const RUBY_TIMEOUT_MS = 4000;

export function parseRubyParts(data) {
  const parts = data?.parts;
  if (!Array.isArray(parts) || parts.length === 0 || parts.length > 8) {
    return null;
  }
  const out = [];
  for (const part of parts) {
    if (!Array.isArray(part) || part.length !== 2) return null;
    const [name, kana] = part;
    if (typeof name !== "string" || typeof kana !== "string") return null;
    if (!name || name.length > 40 || kana.length > 60) return null;
    out.push([name, kana]);
  }
  return out;
}

async function fetchRuby(params, env) {
  const base = String(env?.ABR_BASE_URL || DEFAULT_RUBY_BASE).replace(/\/+$/, "");
  let url;
  try {
    url = new URL(base + "/ruby");
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  } catch {
    return null;
  }
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(RUBY_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    return parseRubyParts(await res.json().catch(() => null));
  } catch {
    return null;
  }
}

export async function rubyLookup(searchParams, env) {
  const lg = searchParams.get("lg");
  const town = searchParams.get("town");
  let parts = null;
  if (lg !== null || town !== null) {
    if (!/^\d{5,6}$/.test(lg || "") || !town || [...town].length > 40 ||
        /[\u0000-\u001f\u007f]/.test(town)) {
      return jsonResponse({ error: "valid lg and town are required" }, 400);
    }
    parts = await fetchRuby({ lg, town }, env);
  } else {
    const lat = Number(searchParams.get("lat"));
    const lon = Number(searchParams.get("lon"));
    if (!Number.isFinite(lat) || lat < -90 || lat > 90 ||
        !Number.isFinite(lon) || lon < -180 || lon > 180) {
      return jsonResponse({ error: "valid lat and lon are required" }, 400);
    }
    // ~11m cell, same keying as /api/reverse, so hover fetches cache.
    const res = await abrReverse(
      new URLSearchParams({ lat: lat.toFixed(4), lon: lon.toFixed(4) }), env);
    if (res.ok) {
      const data = await res.json().catch(() => null);
      const feature = data?.type === "FeatureCollection"
        ? data.features?.[0]
        : data?.type === "Feature" ? data : null;
      const ids = feature?.properties?.ids || {};
      if (/^\d+$/.test(ids.lg_code || "") &&
          /^\d+$/.test(ids.machiaza_id || "")) {
        parts = await fetchRuby(
          { lg_code: ids.lg_code, machiaza_id: ids.machiaza_id }, env);
      }
    }
  }
  return jsonResponse({ parts }, 200,
    { "Cache-Control": "public, max-age=86400" });
}

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders,
    },
  });
}
