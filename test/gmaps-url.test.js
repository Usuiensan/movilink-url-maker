import assert from "node:assert/strict";
import test from "node:test";
import {
  isAllowedGoogleMapsUrl,
  parseGoogleMapsUrl,
  resolveGoogleMapsUrl,
} from "../src/gmaps-url.js";

const SHORT = "https://maps.app.goo.gl/wznHgFHn3pioxUWE7";
const FINAL =
  "https://www.google.com/maps/place/35%C2%B043'54.3%22N+139%C2%B042'25.6%22E" +
  "/@35.731749,139.707111,984m/data=!3m2!1e3!4b1!4m4!3m3!8m2!3d35.731749!4d139.707111" +
  "?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D";

function params(url) {
  return new URLSearchParams({ url });
}

test("allowlist covers Google Maps hosts only", () => {
  for (const ok of [
    SHORT,
    "https://goo.gl/maps/abc123",
    "https://www.google.com/maps/place/x",
    "https://www.google.co.jp/maps",
    "https://maps.google.com/maps?q=x",
  ]) {
    assert.equal(isAllowedGoogleMapsUrl(new URL(ok)), true, ok);
  }
  for (const ng of [
    "https://example.com/maps",
    "https://www.google.com.evil.example/maps",
    "https://evilgoogle.com/maps",
    "https://goo.gl/forms/abc",
    "https://storage.googleapis.com/x",
    "file:///etc/passwd",
  ]) {
    assert.equal(isAllowedGoogleMapsUrl(new URL(ng)), false, ng);
  }
});

test("parse extracts pin coordinates, not the view centre", () => {
  const url = new URL(
    "https://www.google.com/maps/place/%E7%BE%BD%E7%94%B0%E7%A9%BA%E6%B8%AF" +
      "/@35.54,139.77,15z/data=!4m6!3m5!1s0x601861f6c0c9a6a1:0x1234abcd" +
      "!8m2!3d35.5494!4d139.7798!19sChIJ1234567890abcd"
  );
  const parsed = parseGoogleMapsUrl(url);
  assert.equal(parsed.lat, 35.5494);
  assert.equal(parsed.lon, 139.7798);
  assert.equal(parsed.source, "pin");
  assert.equal(parsed.name, "羽田空港");
  assert.equal(parsed.ftid, "0x601861f6c0c9a6a1:0x1234abcd");
  assert.equal(parsed.placeId, "ChIJ1234567890abcd");
});

test("parse handles q coordinates, place_id and DMS pin names", () => {
  const q = parseGoogleMapsUrl(
    new URL("https://www.google.com/maps/search/?api=1&query=35.1,139.7")
  );
  assert.equal(q.lat, 35.1);
  assert.equal(q.source, "query");

  const pid = parseGoogleMapsUrl(
    new URL(
      "https://www.google.com/maps/search/?api=1&query=%E7%BE%BD%E7%94%B0%E7%A9%BA%E6%B8%AF&query_place_id=ChIJxyz"
    )
  );
  assert.equal(pid.lat, null);
  assert.equal(pid.name, "羽田空港");
  assert.equal(pid.placeId, "ChIJxyz");

  const pin = parseGoogleMapsUrl(new URL(FINAL));
  assert.equal(pin.lat, 35.731749);
  assert.equal(pin.lon, 139.707111);
  assert.equal(pin.name, null); // DMS text is not a facility name
});

test("parse unwraps the /sorry/ interstitial continue URL", () => {
  // Observed in production: fetching a short link from the Worker is
  // redirected to google.com/sorry/index?continue=<maps search URL>
  // &q=<token>. Coordinates live in continue; q is not a name.
  const sorry = new URL(
    "https://www.google.com/sorry/index?continue=" +
      encodeURIComponent(
        "https://www.google.com/maps/search/35.731749,+139.707111?entry=tts"
      ) +
      "&q=EgSsRPXQGJrCs9kGIjBf8NDC_lvdb3gifdQxmv9P7HdWudQbSus91R7k3bOLNKGN_8gsp9DL0krrs9nW1HIyAnJSWgFDYOiZlIq_jeb0-AE"
  );
  const parsed = parseGoogleMapsUrl(sorry);
  assert.equal(parsed.lat, 35.731749);
  assert.equal(parsed.lon, 139.707111);
  assert.equal(parsed.name, null);
});

test("resolve follows the short URL redirect to the pin", async () => {
  const calls = [];
  const fetchImpl = async (href) => {
    calls.push(href);
    return new Response(null, {
      status: 302,
      headers: { location: FINAL },
    });
  };
  const response = await resolveGoogleMapsUrl(params(SHORT), fetchImpl);
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.lat, 35.731749);
  assert.equal(data.lon, 139.707111);
  assert.equal(data.source, "pin");
  assert.equal(data.name, null);
  assert.doesNotMatch(data.resolvedUrl, /g_ep|entry=/);
  assert.deepEqual(calls, [SHORT]); // pin in redirect target: no 2nd fetch
});

test("resolve rejects non-Google URLs without fetching", async () => {
  let called = false;
  const response = await resolveGoogleMapsUrl(
    params("https://example.com/maps"),
    async () => {
      called = true;
      return new Response(null, { status: 200 });
    }
  );
  assert.equal(response.status, 400);
  assert.equal(called, false);
});

test("resolve refuses a redirect off Google hosts", async () => {
  const fetchImpl = async () =>
    new Response(null, {
      status: 302,
      headers: { location: "https://evil.example/steal" },
    });
  const response = await resolveGoogleMapsUrl(params(SHORT), fetchImpl);
  assert.equal(response.status, 502);
});

test("resolve reads the page body when only an ID is in the URL", async () => {
  const fetchImpl = async (href) => {
    if (href === SHORT) {
      return new Response(null, {
        status: 302,
        headers: {
          location:
            "https://www.google.com/maps/place/?q=place_id:ChIJxyz",
        },
      });
    }
    return new Response(
      "<html>...data=!8m2!3d35.7006!4d139.7726...</html>",
      { status: 200, headers: { "content-type": "text/html" } }
    );
  };
  const response = await resolveGoogleMapsUrl(params(SHORT), fetchImpl);
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.lat, 35.7006);
  assert.equal(data.lon, 139.7726);
  assert.equal(data.placeId, "ChIJxyz");
});

test("resolve reports failure explicitly instead of guessing", async () => {
  const fetchImpl = async (href) => {
    if (href === SHORT) {
      return new Response(null, {
        status: 302,
        headers: { location: "https://www.google.com/maps?cid=12345" },
      });
    }
    return new Response("<html>no coordinates here</html>", { status: 200 });
  };
  const response = await resolveGoogleMapsUrl(params(SHORT), fetchImpl);
  assert.equal(response.status, 422);
  const data = await response.json();
  assert.equal(data.lat, null);
  assert.equal(data.cid, "12345");
  assert.match(data.error, /抽出できませんでした/);
});

test("resolve needs no fetch when the pasted URL already has the pin", async () => {
  let called = false;
  const response = await resolveGoogleMapsUrl(params(FINAL), async () => {
    called = true;
    return new Response(null, { status: 200 });
  });
  assert.equal(response.status, 200);
  assert.equal(called, false);
  const data = await response.json();
  assert.equal(data.lat, 35.731749);
});
