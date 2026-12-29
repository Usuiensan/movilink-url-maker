import assert from "node:assert/strict";
import test from "node:test";
import worker from "../src/index.js";
import { normalizeAddressInput } from "../src/abr.js";
import { MAPCODE_GRID_HTML } from "../src/mapcode-grid.js";

// Stub ABR responses only (code confirmation; no ABR data is fetched or
// processed on this machine — the real server runs on VM102).
const stubFeature = (overrides = {}) => ({
  type: "Feature",
  geometry: { type: "Point", coordinates: [139.7671, 35.6812] },
  properties: {
    matched_address: "東京都千代田区丸の内一丁目1番1号",
    unmatched_address: null,
    score: 1,
    match_level: "rsdtdsp_rsdt",
    coordinates_level: "rsdtdsp_rsdt",
    ids: {
      lg_code: "131016",
      machiaza_id: "0001000",
      rsdt_addr_flg: "1",
      blk_id: "001",
      rsdt_id: "001",
      prc_id: null,
    },
    structured_address: {
      pref: "東京都",
      city: "千代田区",
      oaza_cho: "丸の内",
      chome: "一丁目",
      blk_num: "1",
      rsdt_num: "1",
    },
    ...overrides,
  },
});
const stubCollection = (features) => ({
  type: "FeatureCollection",
  features,
});

async function withFetchStub(handler, run) {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url: String(url), options });
    return handler(String(url), options);
  };
  try {
    return await run(calls);
  } finally {
    globalThis.fetch = originalFetch;
  }
}

const jsonUpstream = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/geo+json" },
  });

test("GET /api/abr-geocode proxies to abr.usuiensan.dev/geocode", async () => {
  await withFetchStub(
    () => jsonUpstream(stubCollection([stubFeature()])),
    async (calls) => {
      const response = await worker.fetch(
        new Request(
          "https://go.usuiensan.dev/api/abr-geocode?address=" +
            encodeURIComponent("東京都千代田区丸の内1-1")
        )
      );
      assert.equal(response.status, 200);
      assert.match(
        response.headers.get("content-type"),
        /^application\/geo\+json/
      );
      assert.equal(
        response.headers.get("cache-control"),
        "public, max-age=86400"
      );
      const body = await response.json();
      assert.equal(body.type, "FeatureCollection");
      assert.equal(
        body.features[0].properties.matched_address,
        "東京都千代田区丸の内一丁目1番1号"
      );
      assert.equal(calls.length, 1);
      const upstream = new URL(calls[0].url);
      assert.equal(upstream.origin + upstream.pathname,
        "https://abr.usuiensan.dev/geocode");
      assert.equal(
        upstream.searchParams.get("address"),
        "東京都千代田区丸の内1-1"
      );
      assert.ok(calls[0].options.signal, "upstream fetch has a timeout");
    }
  );
});

test("GET /api/abr-geocode validates address before proxying", async () => {
  await withFetchStub(
    () => {
      throw new Error("upstream must not be called");
    },
    async (calls) => {
      for (const query of [
        "",
        "?address=",
        "?address=%20%20",
        `?address=${"あ".repeat(101)}`,
        "?address=a%0Ab",
      ]) {
        const response = await worker.fetch(
          new Request(`https://go.usuiensan.dev/api/abr-geocode${query}`)
        );
        assert.equal(response.status, 400, query);
        assert.match((await response.json()).error, /address is required/);
      }
      // Exactly 100 characters is accepted (upstream stub throws, so
      // this surfaces as 502 rather than 400).
      const ok = await worker.fetch(
        new Request(
          `https://go.usuiensan.dev/api/abr-geocode?address=${"あ".repeat(100)}`
        )
      );
      assert.equal(ok.status, 502);
      assert.equal(calls.length, 1);
    }
  );
});

test("GET /api/abr-reverse proxies to abr.usuiensan.dev/reverse", async () => {
  await withFetchStub(
    () => jsonUpstream(stubCollection([stubFeature()])),
    async (calls) => {
      const response = await worker.fetch(
        new Request(
          "https://go.usuiensan.dev/api/abr-reverse?lat=35.6812&lon=139.7671"
        )
      );
      assert.equal(response.status, 200);
      assert.equal(
        response.headers.get("cache-control"),
        "public, max-age=86400"
      );
      const upstream = new URL(calls[0].url);
      assert.equal(upstream.origin + upstream.pathname,
        "https://abr.usuiensan.dev/reverse");
      assert.equal(upstream.searchParams.get("lat"), "35.6812");
      assert.equal(upstream.searchParams.get("lon"), "139.7671");
    }
  );
});

test("GET /api/abr-reverse validates coordinates before proxying", async () => {
  await withFetchStub(
    () => {
      throw new Error("upstream must not be called");
    },
    async (calls) => {
      for (const query of [
        "",
        "?lat=35.6812",
        "?lon=139.7671",
        "?lat=&lon=139.7671",
        "?lat=91&lon=139.7671",
        "?lat=35.6812&lon=-181",
        "?lat=abc&lon=139.7671",
        "?lat=0x10&lon=139.7671",
      ]) {
        const response = await worker.fetch(
          new Request(`https://go.usuiensan.dev/api/abr-reverse${query}`)
        );
        assert.equal(response.status, 400, query);
        assert.match(
          (await response.json()).error,
          /valid lat and lon are required/
        );
      }
      assert.equal(calls.length, 0);
    }
  );
});

test("ABR proxy maps upstream failures to 502 JSON", async () => {
  const failures = [
    () => jsonUpstream({ error: "down" }, 503),
    () => {
      throw new Error("connection refused");
    },
    () => new Response("<html>tunnel error</html>", { status: 200 }),
    () => jsonUpstream({ error: "no match" }),
    () => jsonUpstream({ type: "FeatureCollection" }),
  ];
  for (const handler of failures) {
    await withFetchStub(handler, async () => {
      const response = await worker.fetch(
        new Request(
          "https://go.usuiensan.dev/api/abr-geocode?address=" +
            encodeURIComponent("東京都千代田区丸の内1-1")
        )
      );
      assert.equal(response.status, 502);
      assert.equal(response.headers.get("cache-control"), "no-store");
      assert.match((await response.json()).error, /ABR geocoder/);
    });
  }
});

test("ABR proxy honours the ABR_BASE_URL variable", async () => {
  await withFetchStub(
    () => jsonUpstream(stubCollection([])),
    async (calls) => {
      const response = await worker.fetch(
        new Request(
          "https://go.usuiensan.dev/api/abr-reverse?lat=35.6812&lon=139.7671"
        ),
        { ABR_BASE_URL: "https://abr.example.test/" }
      );
      assert.equal(response.status, 200);
      assert.match(calls[0].url, /^https:\/\/abr\.example\.test\/reverse\?/);
    }
  );
});

// --- Grid page: exercise the shipped geocode functions against stubs ---

function loadGridGeocoders(fetchJson) {
  const start = MAPCODE_GRID_HTML.indexOf("async function geocodeGSI");
  const end = MAPCODE_GRID_HTML.indexOf("// mapcode cell");
  assert.ok(start >= 0 && end > start, "geocode section found in grid page");
  const code = MAPCODE_GRID_HTML.slice(start, end);
  return new Function(
    "fetchJson",
    `${code}\nreturn { geocodeABR, geocodePlace };`
  )(fetchJson);
}

const gsiHit = [{
  geometry: { coordinates: [139.78, 35.55] },
  properties: { title: "羽田空港" },
}];
const nominatimHit = [{
  display_name: "羽田空港, 大田区, 東京都",
  lat: "35.5494",
  lon: "139.7798",
}];

function stubFetchJson({ abr, gsi = [], nominatim = [] }, calls) {
  return async (url) => {
    calls.push(url);
    if (url.startsWith("/api/abr-geocode")) {
      if (abr instanceof Error) throw abr;
      return abr;
    }
    if (url.includes("msearch.gsi.go.jp")) return gsi;
    if (url.includes("nominatim.openstreetmap.org")) return nominatim;
    throw new Error(`unexpected fetchJson url: ${url}`);
  };
}

test("grid search adopts an ABR rsdt match with ID notes, before GSI", async () => {
  const calls = [];
  const { geocodePlace } = loadGridGeocoders(stubFetchJson({
    abr: stubCollection([stubFeature()]),
    gsi: gsiHit,
  }, calls));
  const list = await geocodePlace("東京都千代田区丸の内1-1");
  assert.equal(list.length, 1);
  assert.equal(list[0].lat, 35.6812);
  assert.equal(list[0].lon, 139.7671);
  assert.equal(list[0].zoom, 18);
  assert.match(list[0].title, /^東京都千代田区丸の内一丁目1番1号（ABR rsdtdsp_rsdt／/);
  assert.match(list[0].title, /町字ID 0001000/);
  assert.match(list[0].title, /住居表示実施/);
  assert.equal(calls.length, 1, "GSI not consulted on an ABR hit");
  assert.match(calls[0], /^\/api\/abr-geocode\?address=/);
});

test("grid search rejects low-level ABR matches and falls back to GSI", async () => {
  const calls = [];
  const lowLevel = stubCollection([
    stubFeature({ match_level: "unknown", coordinates_level: "unknown" }),
    stubFeature({ match_level: "city", coordinates_level: "city" }),
    // machiaza match but only city-precision coordinates
    stubFeature({ match_level: "machiaza", coordinates_level: "city" }),
    // no geometry at all
    { ...stubFeature(), geometry: null },
  ]);
  const { geocodePlace } = loadGridGeocoders(stubFetchJson({
    abr: lowLevel,
    gsi: gsiHit,
    nominatim: nominatimHit,
  }, calls));
  const list = await geocodePlace("羽田空港");
  assert.deepEqual(list, [{ title: "羽田空港", lon: 139.78, lat: 35.55 }]);
  assert.equal(calls.length, 2, "ABR then GSI, Nominatim not needed");
});

test("grid search falls back through GSI to Nominatim when ABR fails", async () => {
  const calls = [];
  const { geocodePlace } = loadGridGeocoders(stubFetchJson({
    abr: new Error("HTTP 502"),
    gsi: [],
    nominatim: nominatimHit,
  }, calls));
  const list = await geocodePlace("羽田空港");
  assert.equal(list.length, 1);
  assert.match(list[0].title, /羽田空港/);
  assert.equal(calls.length, 3, "ABR, GSI, Nominatim in order");
});

test("grid ABR candidate notes unmatched text and 未実施 flag", async () => {
  const calls = [];
  const feature = stubFeature({
    matched_address: "神奈川県横浜市西区高島二丁目",
    unmatched_address: ["14-2"],
    match_level: "machiaza",
    coordinates_level: "machiaza",
    ids: { lg_code: "141038", machiaza_id: "0014000", rsdt_addr_flg: "0" },
  });
  const { geocodeABR } = loadGridGeocoders(stubFetchJson({
    abr: stubCollection([feature]),
  }, calls));
  const list = await geocodeABR("横浜市西区高島2-14-2");
  assert.equal(list.length, 1);
  assert.equal(list[0].zoom, 15);
  assert.match(list[0].title, /住居表示未実施/);
  assert.match(list[0].title, /未一致: 14-2/);
});

test("normalizeAddressInput strips postal codes and unifies notation", () => {
  const addr = "静岡県伊東市東松原町16-4";
  for (const q of [
    "〒414-0022 静岡県伊東市東松原町１６−４", // production failure 2026-12-29
    "〒414-0022静岡県伊東市東松原町16-4",
    "〒4140022 静岡県伊東市東松原町16-4",
    "〒４１４−００２２ 静岡県伊東市東松原町１６−４",
    "414-0022 静岡県伊東市東松原町16-4",
    "4140022 静岡県伊東市東松原町16-4",
    "静岡県 伊東市 東松原町 16-4",
    "静岡県伊東市東松原町16ー4",
    "静岡県伊東市東松原町16–4",
  ]) {
    assert.equal(normalizeAddressInput(q), addr, q);
  }
  assert.equal(
    normalizeAddressInput("静岡県伊東市東松原町十六番四号"),
    "静岡県伊東市東松原町16番4号"
  );
  assert.equal(
    normalizeAddressInput("静岡県伊東市東松原町十六の四"),
    "静岡県伊東市東松原町16-4"
  );
  // Lone postal code is kept (Nominatim resolves it); town names and
  // trailing banchi that look like postal codes are untouched.
  assert.equal(normalizeAddressInput("〒414-0022"), "〒414-0022");
  assert.equal(normalizeAddressInput("東京都千代田区一番町"), "東京都千代田区一番町");
  assert.equal(normalizeAddressInput("東京都千代田区丸の内1-1"), "東京都千代田区丸の内1-1");
  assert.equal(normalizeAddressInput("羽田空港"), "羽田空港");
});

test("GET /api/point resolves a pasted postal-code address via ABR", async () => {
  await withFetchStub(
    () => jsonUpstream(stubCollection([{
      ...stubFeature({ matched_address: "静岡県伊東市東松原町16-4" }),
      geometry: { type: "Point", coordinates: [139.096939, 34.972019] },
    }])),
    async (calls) => {
      const res = await worker.fetch(new Request(
        "https://go.usuiensan.dev/api/point?q=" +
          encodeURIComponent("〒414-0022 静岡県伊東市東松原町１６−４")
      ));
      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.lat, 34.972019);
      assert.equal(data.lon, 139.096939);
      assert.equal(data.source, "abr");
      const upstream = new URL(calls[0].url);
      assert.equal(
        upstream.searchParams.get("address"),
        "静岡県伊東市東松原町16-4"
      );
    }
  );
});

test("GET /api/point accepts fullwidth coordinates and mapcode", async () => {
  for (const [q, source] of [
    ["３５．４６４８４９，１３９．６２３０７６", "coordinates"],
    ["８ ７６５ ３３４＊３７", "mapcode"],
  ]) {
    const res = await worker.fetch(new Request(
      "https://go.usuiensan.dev/api/point?q=" + encodeURIComponent(q)
    ));
    assert.equal(res.status, 200, q);
    assert.equal((await res.json()).source, source, q);
  }
});
