import assert from "node:assert/strict";
import test from "node:test";
import worker from "../src/index.js";
import { parseRubyParts } from "../src/ruby.js";
import { MAPCODE_GRID_HTML } from "../src/mapcode-grid.js";

// Stub upstreams only: the real ruby-lookup service and ABR geocoder
// run on VM102; no ABR data is fetched or processed on this machine.
async function withFetchStub(handler, run) {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push(String(url));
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
    headers: { "content-type": "application/json" },
  });

const PARTS = [["静岡県", "しずおかけん"], ["伊東市", "いとうし"],
               ["東松原町", "ひがしまつばらちょう"]];

test("GET /api/ruby?lat&lon resolves ABR ids then town kana", async () => {
  await withFetchStub((url) => {
    if (url.includes("/reverse")) {
      return jsonUpstream({
        type: "FeatureCollection",
        features: [{
          type: "Feature",
          properties: { ids: { lg_code: "222089", machiaza_id: "0031000" } },
        }],
      });
    }
    if (url.includes("/ruby")) {
      assert.match(url, /lg_code=222089/);
      assert.match(url, /machiaza_id=0031000/);
      return jsonUpstream({ parts: PARTS });
    }
    throw new Error(`unexpected fetch ${url}`);
  }, async () => {
    const res = await worker.fetch(
      new Request("https://go.usuiensan.dev/api/ruby?lat=34.972019&lon=139.096939"),
      {}, {});
    assert.equal(res.status, 200);
    assert.deepEqual((await res.json()).parts, PARTS);
  });
});

test("GET /api/ruby?lg&town passes through, ambiguous stays null", async () => {
  await withFetchStub((url) => {
    assert.match(url, /\/ruby\?/);
    return jsonUpstream({ parts: null });
  }, async () => {
    const res = await worker.fetch(
      new Request("https://go.usuiensan.dev/api/ruby?lg=22208&town=" +
        encodeURIComponent("東松原町")),
      {}, {});
    assert.equal(res.status, 200);
    assert.equal((await res.json()).parts, null);
  });
});

test("GET /api/ruby rejects invalid input and survives upstream failure", async () => {
  const bad = await worker.fetch(
    new Request("https://go.usuiensan.dev/api/ruby?lat=999&lon=0"), {}, {});
  assert.equal(bad.status, 400);
  const badTown = await worker.fetch(
    new Request("https://go.usuiensan.dev/api/ruby?lg=abc&town=x"), {}, {});
  assert.equal(badTown.status, 400);
  await withFetchStub(() => { throw new Error("down"); }, async () => {
    const res = await worker.fetch(
      new Request("https://go.usuiensan.dev/api/ruby?lg=22208&town=x"),
      {}, {});
    assert.equal(res.status, 200);
    assert.equal((await res.json()).parts, null);
  });
});

test("parseRubyParts rejects malformed upstream payloads", () => {
  assert.deepEqual(parseRubyParts({ parts: PARTS }), PARTS);
  assert.equal(parseRubyParts({ parts: null }), null);
  assert.equal(parseRubyParts({ parts: [] }), null);
  assert.equal(parseRubyParts({ parts: [["伊東市"]] }), null);
  assert.equal(parseRubyParts({ parts: [[42, "いとうし"]] }), null);
  assert.equal(parseRubyParts(null), null);
});

test("grid page renders place-name ruby in readout", () => {
  assert.match(MAPCODE_GRID_HTML, /\/api\/ruby\?lat=/);
  assert.match(MAPCODE_GRID_HTML, /createElement\("ruby"\)/);
  assert.match(MAPCODE_GRID_HTML, /ruby rt/);
});
