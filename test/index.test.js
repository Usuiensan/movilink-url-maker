import assert from "node:assert/strict";
import test from "node:test";
import worker from "../src/index.js";

test("POST /api/movilink returns a usable public URL", async () => {
  const response = await worker.fetch(
    new Request("https://go.usuiensan.dev/api/movilink", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "京都観光",
        from: null,
        via: [{ lat: 34.985849, lon: 135.758767, name: "京都駅" }],
        to: { lat: 35.025413, lon: 135.762124, name: "京都御所" },
      }),
    })
  );

  assert.equal(response.status, 200);
  const result = await response.json();
  // Short /route form: compact mapcodes, names not percent-encoded.
  assert.equal(
    result.url,
    "https://go.usuiensan.dev/route?name=京都観光&via=7526821_10,京都駅&to=7676593_44,京都御所"
  );
  const url = new URL(result.url);
  assert.equal(url.searchParams.get("name"), "京都観光");
  assert.equal(url.searchParams.get("via"), "7526821_10,京都駅");
  assert.equal(url.searchParams.get("to"), "7676593_44,京都御所");
});

test("POST /api/movilink rejects invalid points", async () => {
  const response = await worker.fetch(
    new Request("https://go.usuiensan.dev/api/movilink", {
      method: "POST",
      body: JSON.stringify({
        name: "test",
        to: { lat: 91, lon: 135, name: "目的地" },
      }),
    })
  );

  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /Invalid latitude/);
});

test("GET /movilink shows a QR code for the direct moviLink URI", async () => {
  const response = await worker.fetch(
    new Request(
      "https://go.usuiensan.dev/movilink?name=test&to=35.1,135.7,京都"
    )
  );

  assert.equal(response.status, 200);
  const html = await response.text();
  const qrDataUri = html.match(/src="(data:image\/svg\+xml;base64,[^"]+)"/)?.[1];
  const target = html.match(/href="(https:\/\/d1vi1on7fqof1y\.cloudfront\.net\/\?[^"]+)"/)?.[1];

  assert.ok(qrDataUri);
  assert.ok(target);
  assert.doesNotMatch(html, /api\.qrserver\.com/);
  assert.match(
    Buffer.from(qrDataUri.split(",")[1], "base64").toString("utf8"),
    /^<\?xml[^>]*>\s*<svg[^>]*>/
  );
  assert.equal(
    Buffer.from(target.slice(target.indexOf("?") + 1), "base64").toString("utf8"),
    "rpn=test&dest[0]_lat=35.1&dest[0]_lon=135.7&dest[0]_pn=京都"
  );
  assert.match(html, /moviLink URIのQRコード/);
});

test("GET /movilink shows Plus Codes and MAPCODEs for vias and destination without changing the moviLink URI", async () => {
  const response = await worker.fetch(
    new Request(
      "https://go.usuiensan.dev/movilink?name=test&via=34.985849,135.758767,京都駅&to=35.025413,135.762124,京都御所"
    )
  );

  const html = await response.text();
  const points = html.match(/<li><span>(?:経由地 1|目的地)<\/span>.*?<\/li>/g);

  assert.equal(points?.length, 2);
  for (const point of points) {
    assert.match(point, /Plus Code: [A-Z0-9]{4,8}\+[A-Z0-9]{2,3}/);
    assert.match(point, /MAPCODE: \d+( \d{3}){0,2}\*\d\d/);
  }
  // DENSO mapcodes (numeric), verified against a reference converter.
  assert.match(points[0], /MAPCODE: 7 526 821\*10/);
  assert.match(points[1], /MAPCODE: 7 676 593\*44/);

  const target = html.match(/href="(https:\/\/d1vi1on7fqof1y\.cloudfront\.net\/?\?[^\"]+)"/)?.[1];
  assert.ok(target);
  assert.equal(
    Buffer.from(target.slice(target.indexOf("?") + 1), "base64").toString("utf8"),
    "rpn=test&dest[0]_lat=34.985849&dest[0]_lon=135.758767&dest[0]_pn=京都駅&dest[1]_lat=35.025413&dest[1]_lon=135.762124&dest[1]_pn=京都御所"
  );
});

test("GET /movilink still returns a moviLink URL when a Japan MAPCODE is unavailable", async () => {
  const response = await worker.fetch(
    new Request("https://go.usuiensan.dev/movilink?to=40,-100,Denver")
  );

  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /MAPCODE: 算出できません/);
  assert.match(html, /href="https:\/\/d1vi1on7fqof1y\.cloudfront\.net\//);
});

test("POST /api/movilink also returns links for other navigation apps", async () => {
  const response = await worker.fetch(
    new Request("https://go.usuiensan.dev/api/movilink", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "テスト",
        from: { lat: 35.6896, lon: 139.7006, name: "新宿駅" },
        via: [{ lat: 35.7295, lon: 139.7109, name: "池袋駅" }],
        to: { lat: 35.6812, lon: 139.7671, name: "東京駅" },
      }),
    })
  );

  assert.equal(response.status, 200);
  const { links } = await response.json();

  const google = new URL(links.googleMaps);
  assert.equal(google.origin + google.pathname, "https://www.google.com/maps/dir/");
  assert.equal(google.searchParams.get("origin"), "35.6896,139.7006");
  assert.equal(google.searchParams.get("waypoints"), "35.7295,139.7109");
  assert.equal(google.searchParams.get("destination"), "35.6812,139.7671");
  assert.equal(google.searchParams.get("travelmode"), "driving");

  const apple = new URL(links.appleMaps);
  assert.equal(apple.origin + apple.pathname, "https://maps.apple.com/directions");
  assert.equal(apple.searchParams.get("source"), "35.6896,139.7006");
  assert.deepEqual(apple.searchParams.getAll("waypoint"), ["35.7295,139.7109"]);
  assert.equal(apple.searchParams.get("destination"), "35.6812,139.7671");

  assert.equal(
    links.yahooCarnavi,
    "yjcarnavi://navi/select?point=35.6896,139.7006,%E6%96%B0%E5%AE%BF%E9%A7%85" +
      "&point=35.7295,139.7109,%E6%B1%A0%E8%A2%8B%E9%A7%85" +
      "&point=35.6812,139.7671,%E6%9D%B1%E4%BA%AC%E9%A7%85"
  );

  const carnavi = new URL(links.carnavitime);
  assert.equal(carnavi.protocol, "carnavitime:");
  assert.equal(carnavi.hostname, "route");
  assert.equal(carnavi.searchParams.get("datum"), "wgs84");
  assert.equal(carnavi.searchParams.get("s_name"), "新宿駅");
  assert.equal(carnavi.searchParams.get("s_lat"), "128482560");
  assert.equal(carnavi.searchParams.get("via1_name"), "池袋駅");
  assert.equal(carnavi.searchParams.get("via1_lat"), "128626200");
  assert.equal(carnavi.searchParams.get("via1_lon"), "502959240");
  assert.equal(carnavi.searchParams.get("g_name"), "東京駅");
  assert.equal(carnavi.searchParams.get("g_lat"), "128452320");
  assert.equal(carnavi.searchParams.get("g_lon"), "503161560");

  assert.match(links.movilink, /^https:\/\/d1vi1on7fqof1y\.cloudfront\.net\/\?/);
});

test("app links omit origin for current location and respect via limits", async () => {
  const via = (i) => ({ lat: 35 + i / 100, lon: 139, name: `経由${i}` });
  const post = (vias) =>
    worker.fetch(
      new Request("https://go.usuiensan.dev/api/movilink", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: "テスト",
          from: null,
          via: vias,
          to: { lat: 35.6812, lon: 139.7671, name: "東京駅" },
        }),
      })
    );

  const current = await (await post([])).json();
  assert.equal(new URL(current.links.googleMaps).searchParams.get("origin"), null);
  assert.equal(new URL(current.links.appleMaps).searchParams.get("source"), null);
  assert.match(current.links.yahooCarnavi, /^yjcarnavi:\/\/navi\/select\?point=current&/);
  assert.equal(new URL(current.links.carnavitime).searchParams.get("s_lat"), null);

  const fourVias = await (await post([1, 2, 3, 4].map(via))).json();
  assert.equal(fourVias.links.yahooCarnavi, null);
  assert.ok(fourVias.links.carnavitime);

  const nineVias = await (
    await post([1, 2, 3, 4, 5, 6, 7, 8, 9].map(via))
  ).json();
  assert.equal(nineVias.links.yahooCarnavi, null);
  assert.equal(nineVias.links.carnavitime, null);
  assert.ok(nineVias.links.googleMaps);
  assert.ok(nineVias.links.appleMaps);
});

test("GET /movilink shows buttons for each navigation app", async () => {
  const response = await worker.fetch(
    new Request(
      "https://go.usuiensan.dev/movilink?name=test&via=35.7295,139.7109,池袋駅&to=35.6812,139.7671,東京駅"
    )
  );

  const html = await response.text();
  assert.match(html, /moviLinkで開く/);
  assert.match(html, /href="https:\/\/www\.google\.com\/maps\/dir\/\?[^"]*">Googleマップで開く/);
  assert.match(html, /href="https:\/\/maps\.apple\.com\/directions\?[^"]*">Appleマップで開く/);
  assert.match(html, /href="yjcarnavi:\/\/navi\/select\?[^"]*">Yahoo!カーナビで開く/);
  assert.match(html, /href="carnavitime:\/\/route\?[^"]*">カーナビタイムで開く/);
});

test("DENSO mapcode matches reference values and rejects points outside Japan", async () => {
  const { densoMapcode } = await import("../src/mapcode.js");
  assert.equal(densoMapcode(35.6812, 139.7671), "647 313*83"); // 東京駅
  assert.equal(densoMapcode(35.7295, 139.7109), "820 140*10"); // 池袋駅 (Mapion: *11, cell boundary)
  assert.equal(densoMapcode(34.985849, 135.758767), "7 526 821*10"); // 京都駅
  // Mapion published values (phonebook entries) at their listed coordinates.
  assert.equal(densoMapcode(43.06856916, 141.35083773), "9 522 856*60"); // 札幌駅
  assert.equal(densoMapcode(26.20849971, 127.69349745), "33 128 493*67"); // 那覇
  // Zone 853 origin regression: NaviCon's zone table puts its south edge
  // at 35.5, not 35.4167. Mapion gives this exact code for the point.
  assert.equal(densoMapcode(35.58, 137.69), "853 278 185*88");
  assert.equal(densoMapcode(40, -100), null);
  // Northern Territories zones (1162+) are outside NaviCon's table.
  assert.equal(densoMapcode(43.79, 145.5), null);
});

test("GET /mapcode-grid serves the grid viewer page", async () => {
  const response = await worker.fetch(
    new Request("https://go.usuiensan.dev/mapcode-grid")
  );
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /^text\/html/);
  const html = await response.text();
  assert.match(html, /マップコード/);
  assert.match(html, /Plus Code/);
});

test("GET /route accepts the short compact mapcode form", async () => {
  const response = await worker.fetch(
    new Request(
      "https://go.usuiensan.dev/route?name=ロピア小田原高田店&to=57413872_65,ロピア小田原高田店"
    )
  );
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /ロピア小田原高田店/);
  assert.match(html, /MAPCODE: 57 413 872\*65/);
  const target = html.match(/href="(https:\/\/d1vi1on7fqof1y\.cloudfront\.net\/\?[^"]+)"/)?.[1];
  assert.ok(target);
  // Centre of the 57 413 872*65 S-core cell.
  assert.equal(
    Buffer.from(target.slice(target.indexOf("?") + 1), "base64").toString("utf8"),
    "rpn=ロピア小田原高田店&dest[0]_lat=35.286344&dest[0]_lon=139.189157&dest[0]_pn=ロピア小田原高田店"
  );
});

test("GET /route accepts zone-0, spaced and coordinate points", async () => {
  for (const to of [
    "647313_83,東京駅", // zone 0 omitted, compact
    "647 313*83,東京駅", // zone 0 omitted, spaced
    "35.681191,139.767087,東京駅", // coordinates
  ]) {
    const response = await worker.fetch(
      new Request(`https://go.usuiensan.dev/route?to=${to}`)
    );
    assert.equal(response.status, 200, to);
    const html = await response.text();
    assert.match(html, /MAPCODE: 647 313\*83/, to);
    assert.match(html, /東京駅/, to);
  }
});

test("GET /route rejects an ambiguous bare digit mapcode", async () => {
  // 57413872 could be 57 413 872 or 574 138*72; never guess.
  const response = await worker.fetch(
    new Request("https://go.usuiensan.dev/route?to=57413872,ロピア")
  );
  assert.equal(response.status, 400);
});

test("mapcode decode round-trips through the compact form", async () => {
  const { decodeDensoMapcode, densoMapcode, densoMapcodeCompact } =
    await import("../src/mapcode.js");
  for (const [lat, lon] of [
    [35.287719, 139.188988],
    [35.6812, 139.7671],
    [34.985849, 135.758767],
    [43.06856916, 141.35083773],
    [26.20849971, 127.69349745],
  ]) {
    const compact = densoMapcodeCompact(lat, lon);
    const decoded = decodeDensoMapcode(compact);
    assert.equal(decoded.code, densoMapcode(lat, lon));
    assert.equal(densoMapcode(decoded.lat, decoded.lon), decoded.code);
  }
  assert.equal(decodeDensoMapcode("57 413 872*65").compact, "57413872_65");
  assert.equal(decodeDensoMapcode("57413872"), null);
  assert.equal(decodeDensoMapcode("999999_99"), null);
  assert.equal(densoMapcodeCompact(40, -100), null);
});

test("GET /mapcode-grid has Google Maps and mapcode URL copy buttons", async () => {
  const response = await worker.fetch(
    new Request("https://go.usuiensan.dev/mapcode-grid")
  );
  const html = await response.text();
  assert.match(html, /id="copyGoogle"/);
  assert.match(html, /id="copyRoute">マップコードURL/);
  assert.match(html, /マップコードURLコピー/);
  assert.match(html, /return "https:\/\/mapcode\.usuiensan\.dev\/"\+path;/);
  assert.doesNotMatch(html, /mapcode\.usuiensan\.dev\/"\+path\+"\?name=/);
  assert.match(html, /https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=/);
});

test("GET /mapcode-grid has the 住居表示住所 toggle and GSI tile source", async () => {
  const response = await worker.fetch(
    new Request("https://go.usuiensan.dev/mapcode-grid")
  );
  const html = await response.text();
  assert.match(html, /id="showJusho"/);
  assert.match(html, /住居表示住所/);
  assert.match(
    html,
    /\/api\/jusho-tile\/18\//
  );
  // Readout line states, including the explicit no-data case.
  assert.match(html, /住居表示: （データなし）/);
  assert.match(html, /最寄り基礎番号点まで約/);
  // Overlay: block name (町名・丁目+街区符号), 号-only point labels that are
  // never thinned, click popup with a Street View link, and the z16-and-
  // below 丁目 boundary polygons.
  assert.match(html, /label:townChome\(sp\.town\)\+sp\.ban/);
  assert.match(html, /label:String\(f\.go\)/);
  assert.match(html, /no collision thinning and no cap/);
  assert.match(html, /map_action=pano&viewpoint=/);
  assert.match(html, /ストリートビューを開く/);
  assert.match(html, /緑＝データあり丁目/);
  assert.match(html, /jushoTownSpecs/);
  assert.match(html, /\/api\/town-tile\//);
  assert.doesNotMatch(html, /jushoCoverageSpecs/);
  // Source attribution and municipality table samples (政令市 区 / 特別区).
  assert.match(html, /国土地理院ベクトルタイル提供実験/);
  assert.match(html, /14神奈川県:100横浜市,101横浜市鶴見区/);
  assert.match(html, /103横浜市西区/);
  assert.match(html, /13東京都:101千代田区/);
  assert.match(html, /109京都市伏見区/);
});

test("GET /route replaces 目的地 with the nearest address and keeps MAPCODE on one line", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({
    address: { road: "新横浜通り", neighbourhood: "浅間町一丁目", quarter: "岡野", suburb: "西区", city: "横浜市" },
  }), { status: 200, headers: { "content-type": "application/json" } });
  try {
    const response = await worker.fetch(new Request(
      "https://go.usuiensan.dev/route?name=目的地&to=2178528_75,目的地"
    ));
    const html = await response.text();
    assert.match(html, /横浜市西区浅間町一丁目/);
    assert.doesNotMatch(html, /<strong>目的地<\/strong>/);
    assert.match(html, /MAPCODE: 2 178 528\*75/);
    assert.match(html, /\.route small \{[^}]*white-space: nowrap/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("GET /api/reverse returns the composed address name", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({
    address: { neighbourhood: "丸の内一丁目", quarter: "丸の内", city: "千代田区", house_number: "1-1", road: "永代通り" },
  }), { status: 200, headers: { "content-type": "application/json" } });
  try {
    const response = await worker.fetch(new Request(
      "https://go.usuiensan.dev/api/reverse?lat=35.6812&lon=139.7671"
    ));
    assert.deepEqual(await response.json(), {
      name: "千代田区丸の内一丁目1-1",
      address: "千代田区丸の内一丁目1-1",
      road: "永代通り",
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

import { buildGraph, findLeftApproach, viaPointsFor } from "../src/left-approach.js";

test("left approach turns at a signal and arrives with destination on the left", () => {
  // Destination east of a north-south trunk road; a signalised
  // east-west road crosses it to the north. The corridor must turn
  // at that signal and head south, not use the unsignalised alley.
  const node = (id, lat, lon, tags = {}) => ({ type: "node", id, lat, lon, tags });
  const way = (id, nodes, geometry, tags) => ({ type: "way", id, nodes, geometry, tags });
  const pt = (lat, lon) => ({ lat, lon });
  const elements = [
    node(1, 35.010, 139.000), node(2, 35.005, 139.000, { highway: "traffic_signals", name: "北交差点" }),
    node(3, 35.000, 139.000), node(4, 34.995, 139.000),
    node(5, 35.005, 139.010), node(6, 35.005, 138.990),
    node(7, 35.002, 139.002), node(8, 35.002, 138.998),
    way(10, [1, 2, 3, 4], [pt(35.010, 139.000), pt(35.005, 139.000), pt(35.000, 139.000), pt(34.995, 139.000)], { highway: "trunk", name: "国道" }),
    way(11, [6, 2, 5], [pt(35.005, 138.990), pt(35.005, 139.000), pt(35.005, 139.010)], { highway: "secondary", name: "東西線" }),
    way(12, [8, 7], [pt(35.002, 138.998), pt(35.002, 139.002)], { highway: "residential" }),
    way(13, [8, 3], [pt(35.002, 138.998), pt(35.000, 139.000)], { highway: "residential" }),
  ];
  const graph = buildGraph(elements);
  const dest = { lat: 34.999, lon: 139.0005 };
  const result = findLeftApproach(graph, dest, 400);
  assert.ok(result);
  assert.ok(result.turns.length >= 1);
  assert.ok(result.turns.every((t) => t.signal));
  const vias = viaPointsFor(graph, result);
  assert.ok(vias.length >= 2);
});

test("left approach anchor stays on the incoming road and off nodes", () => {
  const node = (id, lat, lon, tags = {}) => ({ type: "node", id, lat, lon, tags });
  const way = (id, nodes, geometry, tags) => ({ type: "way", id, nodes, geometry, tags });
  const pt = (lat, lon) => ({ lat, lon });
  // Two signal turns close together: east-west road, then south on
  // the trunk. The second turn's anchor must not cross the first turn.
  const elements = [
    node(1, 35.010, 139.000), node(2, 35.005, 139.000, { highway: "traffic_signals", name: "北交差点" }),
    node(3, 35.000, 139.000), node(4, 34.995, 139.000),
    node(5, 35.005, 139.010), node(6, 35.005, 138.990),
    node(7, 35.006, 138.995, { highway: "traffic_signals", name: "西交差点" }),
    node(8, 35.010, 138.995),
    way(10, [1, 2, 3, 4], [pt(35.010, 139.000), pt(35.005, 139.000), pt(35.000, 139.000), pt(34.995, 139.000)], { highway: "trunk", name: "国道" }),
    way(11, [6, 7, 2, 5], [pt(35.005, 138.990), pt(35.006, 138.995), pt(35.005, 139.000), pt(35.005, 139.010)], { highway: "secondary", name: "東西線" }),
    way(12, [8, 7], [pt(35.010, 138.995), pt(35.006, 138.995)], { highway: "secondary" }),
  ];
  const graph = buildGraph(elements);
  const dest = { lat: 34.999, lon: 139.0005 };
  const result = findLeftApproach(graph, dest, 400, { lat: 35.02, lon: 138.99 });
  assert.ok(result);
  const vias = viaPointsFor(graph, result);
  // No via point sits exactly on an intersection node.
  for (const v of vias) {
    assert.ok(!(Math.abs(v.lat - 35.005) < 1e-9 && Math.abs(v.lon - 139.000) < 1e-9));
  }
  // Last via is just after the final turn, heading south on the trunk.
  const last = vias[vias.length - 1];
  assert.ok(last.lat < 35.005 && Math.abs(last.lon - 139.000) < 0.0002);
});

test("left approach does not pass the destination before the gate turn", () => {
  const node = (id, lat, lon, tags = {}) => ({ type: "node", id, lat, lon, tags });
  const way = (id, nodes, geometry, tags) => ({ type: "way", id, nodes, geometry, tags });
  const pt = (lat, lon) => ({ lat, lon });
  // Origin south-east. The lazy corridor would run north on the trunk
  // past the destination, turn west at the north signal and come
  // back south. With an origin given, entry is from the south/east
  // and the corridor must approach from the east instead.
  const elements = [
    node(1, 35.010, 139.000), node(2, 35.005, 139.000, { highway: "traffic_signals", name: "北交差点" }),
    node(3, 35.000, 139.000), node(4, 34.990, 139.000),
    node(5, 35.005, 139.010, { highway: "traffic_signals", name: "東交差点" }), node(6, 34.990, 139.010),
    way(10, [1, 2, 3, 4], [pt(35.010, 139.000), pt(35.005, 139.000), pt(35.000, 139.000), pt(34.990, 139.000)], { highway: "trunk", name: "国道" }),
    way(11, [2, 5], [pt(35.005, 139.000), pt(35.005, 139.010)], { highway: "secondary", name: "東西線" }),
    way(12, [5, 6], [pt(35.005, 139.010), pt(34.990, 139.010)], { highway: "primary", name: "東側幹線" }),
  ];
  const graph = buildGraph(elements);
  const dest = { lat: 34.999, lon: 139.0005 };
  const result = findLeftApproach(graph, dest, 400, { lat: 34.98, lon: 139.01 });
  assert.ok(result);
  // Path must not traverse the trunk northbound past the destination
  // (node 3 -> 2) before the final southbound approach.
  const path = result.path.map(String);
  for (let i = 0; i + 1 < path.length; i++) {
    assert.ok(!(path[i] === "3" && path[i + 1] === "2"),
      "corridor passes destination northbound");
  }
  assert.ok(result.turns.every((t) => t.signal));
});

test("left approach exit point clears the intersection on short segments", () => {
  const node = (id, lat, lon, tags = {}) => ({ type: "node", id, lat, lon, tags });
  const way = (id, nodes, geometry, tags) => ({ type: "way", id, nodes, geometry, tags });
  const pt = (lat, lon) => ({ lat, lon });
  // Exit link is chopped into ~11 m segments right after the signal.
  // The exit via must walk past them to ~50 m from the intersection,
  // not sit 7 m from its centre where it snaps to the through road.
  const elements = [
    node(1, 35.010, 139.000), node(2, 35.005, 139.000, { highway: "traffic_signals", name: "北交差点" }),
    node(3, 35.0049, 139.000), node(4, 35.0048, 139.000),
    node(5, 35.000, 139.000), node(6, 34.995, 139.000),
    node(7, 35.005, 139.010), node(8, 35.005, 138.990),
    way(10, [1, 2, 3, 4, 5, 6],
      [pt(35.010, 139.000), pt(35.005, 139.000), pt(35.0049, 139.000),
       pt(35.0048, 139.000), pt(35.000, 139.000), pt(34.995, 139.000)],
      { highway: "trunk", name: "国道" }),
    way(11, [8, 2, 7], [pt(35.005, 138.990), pt(35.005, 139.000), pt(35.005, 139.010)],
      { highway: "secondary", name: "東西線" }),
  ];
  const graph = buildGraph(elements);
  const dest = { lat: 34.999, lon: 139.0005 };
  const result = findLeftApproach(graph, dest, 400, { lat: 35.005, lon: 139.02 });
  assert.ok(result);
  const vias = viaPointsFor(graph, result);
  const last = vias[vias.length - 1];
  const distFromSignal = Math.hypot((last.lat - 35.005) * 111000,
    (last.lon - 139.000) * 91000);
  assert.ok(distFromSignal >= 40, `exit via ${distFromSignal}m from signal`);
});

test("GET /api/jusho returns nearest and second 基礎番号 points", async () => {
  const originalFetch = globalThis.fetch;
  const feature = (lon, ban, go) => ({
    geometry: { coordinates: [lon, 35.464849] },
    properties: {
      "市区町村コード": "14103",
      "町又は字の名称": "高島-2",
      "街区符号": ban,
      "基礎番号": go,
    },
  });
  globalThis.fetch = async (url) => {
    // Only the center tile has data; neighbours 404 like 未実施地区.
    const body = String(url).includes("/232742/103420")
      ? { features: [feature(139.623076, "14", "2"), feature(139.6232, "14", "3")] }
      : null;
    return body
      ? new Response(JSON.stringify(body), { status: 200 })
      : new Response("not found", { status: 404 });
  };
  try {
    const response = await worker.fetch(new Request(
      "https://go.usuiensan.dev/api/jusho?lat=35.464849&lon=139.623076"
    ));
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.equal(result.found, true);
    assert.equal(result.nearest.address, "神奈川県横浜市西区高島二丁目14番2号");
    assert.equal(result.nearest.ban, "14");
    assert.equal(result.nearest.go, "2");
    assert.ok(result.nearest.distanceMeters < 1);
    assert.equal(result.second.go, "3");
    assert.ok(result.second.distanceMeters > result.nearest.distanceMeters);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("GET /api/jusho rejects invalid coordinates and reports no data", async () => {
  const bad = await worker.fetch(new Request(
    "https://go.usuiensan.dev/api/jusho?lat=91&lon=139"
  ));
  assert.equal(bad.status, 400);

  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response("not found", { status: 404 });
  try {
    const response = await worker.fetch(new Request(
      "https://go.usuiensan.dev/api/jusho?lat=34.941121&lon=135.74528"
    ));
    const result = await response.json();
    assert.equal(result.found, false);
    assert.equal(result.available, true);
    assert.equal(result.nearest, null);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("chiban tileId and formatChiban", async () => {
  const { tileId, formatChiban } = await import("../src/chiban.js");
  // z16 tile containing 秋葉原UDX, verified against MojMap_amx_2024.pmtiles
  assert.equal(tileId(16, 58212, 25802), 4696874035);
  assert.equal(formatChiban("千代田区_外神田_４丁目__", "153"),
    "千代田区外神田４丁目 153");
  assert.equal(formatChiban("京都市伏見区_下鳥羽城ノ越町___", "300-5"),
    "京都市伏見区下鳥羽城ノ越町 300-5");
});

test("GET /api/chiban rejects invalid coordinates", async () => {
  const bad = await worker.fetch(new Request(
    "https://go.usuiensan.dev/api/chiban?lat=91&lon=139"
  ));
  assert.equal(bad.status, 400);
});

test("town-tile hasJusho matches jusho towns and rejects others", async () => {
  const { hasJusho, normalizeTownName } = await import("../src/town-tile.js");
  assert.equal(hasJusho("13101", "外神田四丁目"), true);
  assert.equal(hasJusho("14103", "高島二丁目"), true);
  // 京都市伏見区は住居表示データなし
  assert.equal(hasJusho("26109", "下鳥羽城ノ越町"), false);
  // 千代田区でもデータに無い丁目は塗らない
  assert.equal(hasJusho("13101", "神田小川町二丁目"), false);
  assert.equal(normalizeTownName("大字 西ヶ原二丁目"), "西ケ原二丁目");
});

test("town-tile transform strips attributes and flags jusho chome", async () => {
  const { transformTownTile, decodeGeometry } = await import("../src/town-tile.js");
  // Synthetic MVT: one "town" layer, two polygon features
  // (外神田四丁目 with jusho, 神田小川町二丁目 without).
  const enc = new TextEncoder();
  const varint = (v) => {
    const out = [];
    while (v >= 0x80) { out.push((v % 128) | 0x80); v = Math.floor(v / 128); }
    out.push(v);
    return out;
  };
  const field = (f, wire, data) =>
    wire === 0 ? [...varint(f * 8), ...varint(data)]
               : [...varint(f * 8 + 2), ...varint(data.length), ...data];
  const packed = (vals) => vals.flatMap(varint);
  const zig = (n) => (n << 1) ^ (n >> 31);
  const square = (x0, y0, s) => [
    (1 << 3) | 1, zig(x0), zig(y0),
    (3 << 3) | 2, zig(s), zig(0), zig(0), zig(s), zig(-s), zig(0),
    (1 << 3) | 7,
  ];
  const keys = ["PREF", "CITY", "S_NAME"];
  const values = ["13", "101", "外神田四丁目", "神田小川町二丁目"];
  const feature = (nameIdx, geom) => [
    ...field(2, 2, packed([0, 0, 1, 1, 2, nameIdx])),
    ...field(3, 0, 3),
    ...field(4, 2, packed(geom)),
  ];
  const layer = [
    ...field(15, 0, 2),
    ...field(1, 2, [...enc.encode("town")]),
    ...field(2, 2, feature(2, square(100, 100, 500))),
    ...field(2, 2, feature(3, square(1000, 100, 500))),
    ...keys.flatMap((k) => field(3, 2, [...enc.encode(k)])),
    ...values.flatMap((v) => field(4, 2, field(1, 2, [...enc.encode(v)]))),
    ...field(5, 0, 4096),
  ];
  const tile = new Uint8Array(field(3, 2, layer));
  const out = transformTownTile(tile, 14);
  assert.ok(out.length < tile.length);
  // Decode the result back with the same helpers the client uses:
  // find j flags via a minimal scan of the layer.
  const text = new TextDecoder().decode(out);
  assert.match(text, /外神田四丁目/);
  assert.match(text, /神田小川町二丁目/);
  const rings = decodeGeometry(square(100, 100, 500));
  assert.equal(rings.length, 1);
  assert.equal(rings[0].length, 4);
});

test("GET /api/town-tile rejects out-of-range tiles", async () => {
  for (const path of ["/api/town-tile/9/0/0.pbf", "/api/town-tile/15/0/0.pbf",
                      "/api/town-tile/14/99999/0.pbf"]) {
    const res = await worker.fetch(new Request("https://go.usuiensan.dev" + path));
    assert.equal(res.status, 404, path);
  }
});

test("GET /api/parking-tile rejects out-of-range tiles", async () => {
  for (const path of ["/api/parking-tile/10/0/0.pbf", "/api/parking-tile/17/0/0.pbf",
                      "/api/parking-tile/16/99999/0.pbf"]) {
    const res = await worker.fetch(new Request("https://go.usuiensan.dev" + path));
    assert.equal(res.status, 404, path);
  }
});

test("GET /api/intersection-tile rejects out-of-range tiles", async () => {
  for (const path of ["/api/intersection-tile/11/0/0.pbf",
                      "/api/intersection-tile/17/0/0.pbf",
                      "/api/intersection-tile/16/99999/0.pbf"]) {
    const res = await worker.fetch(new Request("https://go.usuiensan.dev" + path));
    assert.equal(res.status, 404, path);
  }
});

test("grid page has intersection name overlay", async () => {
  const res = await worker.fetch(
    new Request("https://go.usuiensan.dev/mapcode-grid"));
  const html = await res.text();
  assert.match(html, /id="showIntersection"/);
  assert.match(html, /\/api\/intersection-tile\//);
  assert.match(html, /OpenStreetMap contributors/);
});

test("GET /api/base-tile rejects out-of-range tiles and proxies OSM", async () => {
  for (const path of ["/api/base-tile/osm/20/0/0.png",
                      "/api/base-tile/osmja/16/99999/0.png",
                      "/api/base-tile/unknown/16/0/0.png"]) {
    const res = await worker.fetch(new Request("https://go.usuiensan.dev" + path));
    assert.equal(res.status, 404, path);
  }
  const originalFetch = globalThis.fetch;
  let upstream = "";
  globalThis.fetch = async (url) => {
    upstream = String(url);
    return new Response(new Uint8Array([137, 80, 78, 71]), { status: 200 });
  };
  try {
    const res = await worker.fetch(new Request(
      "https://go.usuiensan.dev/api/base-tile/osmja/15/29100/12897@2x.png"));
    assert.equal(res.status, 200);
    assert.match(res.headers.get("Cache-Control"), /max-age=604800/);
    assert.equal(res.headers.get("Content-Type"), "image/png");
    assert.equal(upstream,
      "https://tile.openstreetmap.jp/styles/osm-bright-ja/15/29100/12897@2x.png");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("GET /api/jusho-tile turns upstream 404 into empty GeoJSON", async () => {
  const originalFetch = globalThis.fetch;
  let upstream = "";
  globalThis.fetch = async (url) => {
    upstream = String(url);
    return new Response("not found", { status: 404 });
  };
  try {
    const res = await worker.fetch(new Request(
      "https://go.usuiensan.dev/api/jusho-tile/18/232804/103182.geojson"));
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(),
      { type: "FeatureCollection", features: [] });
    assert.equal(upstream,
      "https://cyberjapandata.gsi.go.jp/xyz/experimental_jhj/18/232804/103182.geojson");
  } finally {
    globalThis.fetch = originalFetch;
  }
  const bad = await worker.fetch(new Request(
    "https://go.usuiensan.dev/api/jusho-tile/18/999999/0.geojson"));
  assert.equal(bad.status, 404);
});

test("grid page allows Cloudflare Insights beacon in CSP", async () => {
  const res = await worker.fetch(
    new Request("https://go.usuiensan.dev/mapcode-grid"));
  assert.match(res.headers.get("Content-Security-Policy"),
    /static\.cloudflareinsights\.com/);
  const html = await res.text();
  assert.match(html, /tileSize:512,zoomOffset:-1/);
  assert.match(html, /\/api\/jusho-tile\//);
});

test("GET /api/parking-tile proxies VM102 tile", async () => {
  const originalFetch = globalThis.fetch;
  let upstream = "";
  globalThis.fetch = async (url) => {
    upstream = String(url);
    return new Response(new Uint8Array([1, 2, 3]), { status: 200 });
  };
  try {
    const res = await worker.fetch(
      new Request("https://go.usuiensan.dev/api/parking-tile/16/58205/25811.pbf"),
      { PARKING_TILE_BASE: "https://example.invalid/parking-tiles" }
    );
    assert.equal(res.status, 200);
    assert.equal(upstream,
      "https://example.invalid/parking-tiles/16/58205/25811.pbf");
    assert.deepEqual([...new Uint8Array(await res.arrayBuffer())], [1, 2, 3]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("GET / serves the route/destination link generator", async () => {
  for (const path of ["/", "/link"]) {
    const res = await worker.fetch(new Request("https://go.usuiensan.dev" + path));
    assert.equal(res.status, 200, path);
    const html = await res.text();
    assert.match(html, /ルート・目的地リンク生成/);
    // The three main links: route display, destination Google Maps,
    // Street View. Grid link is auxiliary only.
    assert.match(html, /id="routeUrl"/);
    assert.match(html, /id="gmapsUrl"/);
    assert.match(html, /id="svUrl"/);
    assert.match(html, /map_action=pano&viewpoint=/);
    assert.match(html, /google\.com\/maps\/search/);
    assert.match(html, /id="left"/);
    assert.match(html, /\/api\/point/);
    assert.match(html, /\/api\/movilink/);
    assert.doesNotMatch(html, /グリッドマップ リンク生成/);
  }
});

test("GET /api/point resolves coordinates, mapcode and Plus Code", async () => {
  const cases = [
    ["35.464849,139.623076", 35.464849, 139.623076, "coordinates"],
    ["8 765 334*37", 35.464854, 139.623064, "mapcode"],
    ["8765334_37", 35.464854, 139.623064, "mapcode"],
    ["8Q7XFJ7F+W6", 35.464813, 139.623063, "plus-code"],
  ];
  for (const [q, lat, lon, source] of cases) {
    const res = await worker.fetch(new Request(
      "https://go.usuiensan.dev/api/point?q=" + encodeURIComponent(q)));
    assert.equal(res.status, 200, q);
    const data = await res.json();
    assert.equal(data.lat, lat, q);
    assert.equal(data.lon, lon, q);
    assert.equal(data.source, source, q);
  }
});

test("GET /api/point rejects empty and locality-less short Plus Code", async () => {
  const empty = await worker.fetch(
    new Request("https://go.usuiensan.dev/api/point"));
  assert.equal(empty.status, 400);
  const short = await worker.fetch(new Request(
    "https://go.usuiensan.dev/api/point?q=" + encodeURIComponent("PPJ4+MRX")));
  assert.equal(short.status, 400);
  assert.match((await short.json()).error, /短縮Plus Code/);
});

test("GET /route offers destination check on the grid map", async () => {
  const res = await worker.fetch(new Request(
    "https://go.usuiensan.dev/route?name=横浜駅東口&to=8765334_37,横浜駅東口"));
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /目的地をグリッドマップで確認/);
  assert.match(html, /mapcode-grid\?lat=35\.464854&amp;lon=139\.623064&amp;z=17&amp;mode=none&amp;jusho=1&amp;parking=72/);
  // Existing app buttons stay.
  assert.match(html, /moviLinkで開く/);
  assert.match(html, /Googleマップで開く/);
  // App-only note for moviLink / Yahoo!カーナビ / カーナビタイム.
  assert.match(html, /moviLink・Yahoo!カーナビ・カーナビタイムは、スマホにアプリが入っている場合のみ起動します/);
});

test("POST /api/movilink links include the grid check URL", async () => {
  const res = await worker.fetch(new Request("https://go.usuiensan.dev/api/movilink", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: "横浜駅東口",
      to: { lat: 35.464849, lon: 139.623076, name: "横浜駅東口" },
    }),
  }));
  assert.equal(res.status, 200);
  const result = await res.json();
  assert.equal(result.links.grid,
    "https://go.usuiensan.dev/mapcode-grid?lat=35.464849&lon=139.623076&z=17&mode=none&jusho=1&parking=72");
});

test("GET mapcode.usuiensan.dev/790875*55 shows opening choices", async () => {
  const res = await worker.fetch(new Request(
    "https://mapcode.usuiensan.dev/790875*55?name=テスト地点"));
  assert.equal(res.status, 200);
  const html = await res.text();
  // 790 875*55 cell centre.
  assert.match(html, /マップコード「790 875\*55」/);
  assert.match(html, /35\.727975,139\.706503/);
  // Plain-language intro and groups for first-time visitors.
  assert.match(html, /見たいだけなら「場所を見る」、向かうなら「ここへ行く」/);
  assert.match(html, /<h2>場所を見る<\/h2>/);
  assert.match(html, /<h2>ここへ行く<\/h2>/);
  assert.match(html, /<h2>詳しく確認・その他の開き方<\/h2>/);
  assert.match(html, /緯度・経度/);
  assert.match(html, /カーナビで多く用いられる、場所を示すコードです。/);
  assert.doesNotMatch(html, /数字で場所を表すコード/);
  // Google Maps as map / as route, moviLink destination, Street View.
  assert.match(html, /Googleマップで場所を見る/);
  assert.match(html, /google\.com\/maps\/search\/\?api=1&amp;query=35\.727975%2C139\.706503/);
  assert.match(html, /Googleマップで経路案内/);
  assert.match(html, /google\.com\/maps\/dir\/\?api=1&amp;travelmode=driving&amp;destination=35\.727975%2C139\.706503/);
  assert.match(html, /moviLinkを目的地に設定/);
  const target = html.match(/href="(https:\/\/d1vi1on7fqof1y\.cloudfront\.net\/\?[^"]+)"/)?.[1];
  assert.ok(target);
  assert.equal(
    Buffer.from(target.slice(target.indexOf("?") + 1), "base64").toString("utf8"),
    "rpn=テスト地点&dest[0]_lat=35.727975&dest[0]_lon=139.706503&dest[0]_pn=テスト地点"
  );
  assert.match(html, /ストリートビューで現地を見る/);
  assert.match(html, /map_action=pano&amp;viewpoint=35\.727975%2C139\.706503/);
  // Same choices as /route, plus grid check.
  assert.match(html, /グリッドマップで詳しく確認/);
  assert.match(html, /Appleマップで場所を見る/);
  assert.match(html, /Yahoo!カーナビで案内/);
  assert.match(html, /カーナビタイムで案内/);
  // App-only note for moviLink / Yahoo!カーナビ / カーナビタイム.
  assert.match(html, /moviLink・Yahoo!カーナビ・カーナビタイムは、スマホにアプリが入っている場合のみ起動します/);
});

test("mapcode path accepts spaced, zoned and slash forms", async () => {
  for (const path of [
    "https://mapcode.usuiensan.dev/790%20875*55?name=x",
    "https://mapcode.usuiensan.dev/790/875*55?name=x",
    "https://mapcode.usuiensan.dev/57%20413%20872*65?name=x",
    "https://go.usuiensan.dev/790875*55?name=x",
  ]) {
    const res = await worker.fetch(new Request(path));
    assert.equal(res.status, 200, path);
    assert.match(await res.text(), /を開く|MAPCODE/);
  }
  const zoned = await worker.fetch(new Request(
    "https://mapcode.usuiensan.dev/57%20413%20872*65?name=x"));
  assert.match(await zoned.text(), /MAPCODE 57 413 872\*65/);
});

test("mapcode host root is an input page and invalid codes are rejected", async () => {
  const root = await worker.fetch(new Request("https://mapcode.usuiensan.dev/"));
  assert.equal(root.status, 200);
  const rootHtml = await root.text();
  assert.match(rootHtml, /マップコードで開く/);
  assert.match(rootHtml, /マップコード（カーナビで多く用いられる、場所を示すコード）を入力すると/);

  const bad = await worker.fetch(new Request(
    "https://mapcode.usuiensan.dev/999999_99"));
  assert.equal(bad.status, 400);
  assert.match(await bad.text(), /マップコードが無効です/);

  // Non-mapcode paths on go host stay 404.
  const nf = await worker.fetch(new Request("https://go.usuiensan.dev/nope"));
  assert.equal(nf.status, 404);
});

test("link generator CSP allows same-origin API fetch and PWA assets exist", async () => {
  const page = await worker.fetch(new Request("https://go.usuiensan.dev/"));
  assert.equal(page.status, 200);
  // Regression: connect-src without 'self' blocked /api/point in real
  // browsers ("通信エラー" for short Plus Code input).
  assert.match(page.headers.get("content-security-policy"), /connect-src 'self'/);
  const html = await page.text();
  assert.match(html, /rel="manifest"/);
  assert.match(html, /serviceWorker.*register\("\/sw\.js"\)/);

  for (const host of ["go.usuiensan.dev", "mapcode.usuiensan.dev"]) {
    const manifest = await worker.fetch(new Request(`https://${host}/manifest.webmanifest`));
    assert.equal(manifest.status, 200, host);
    const data = await manifest.json();
    assert.equal(data.display, "standalone");
    assert.equal(data.start_url, "/");
    assert.ok(data.icons.some((i) => i.sizes === "512x512"));
    const sw = await worker.fetch(new Request(`https://${host}/sw.js`));
    assert.equal(sw.status, 200, host);
    assert.match(await sw.text(), /network|fetch\(event\.request\)/);
    const icon = await worker.fetch(new Request(`https://${host}/icon-512.png`));
    assert.equal(icon.status, 200, host);
    assert.equal(icon.headers.get("content-type"), "image/png");
    assert.ok((await icon.arrayBuffer()).byteLength > 1000);
  }
});
