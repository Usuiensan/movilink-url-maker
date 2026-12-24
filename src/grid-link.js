// Link generator page served at "/" (and "/link"): fill in the elements
// (point, zoom, grid mode, base map, overlays) and get a shareable
// /mapcode-grid URL to copy or open. The point field accepts a place
// name / address, coordinates, a mapcode, a Plus Code or a Google Maps
// URL; resolution goes through GET /api/point (see src/index.js), which
// only proxies/validates - no data processing happens here.
//
// Parameter coverage mirrors what the grid page reads:
// lat/lon/z, mode=mapcode|plus|none, base=std|pale|aerial|osm,
// jusho=1, ban=0|1, parking=<codes>, traffic=<codes>, point=hover|click.
// Defaults (z=16, mode=mapcode, base=std, point=hover) are omitted so
// generated URLs stay short.

const PARKING_CHECKS = [
  ["72", "時間制限駐車区間", "#2563eb"],
  ["70,116", "駐車可", "#16a34a"],
  ["71", "停車可", "#65a30d"],
  ["100", "高齢運転者等標章・駐車可", "#ea580c"],
  ["101", "高齢運転者等標章・駐停車可", "#ea580c"],
  ["102", "高齢運転者等専用駐車可", "#ea580c"],
  ["65", "駐停車禁止", "#9333ea"],
  ["115", "駐車禁止", "#dc2626"],
];

const TRAFFIC_CHECKS = [
  ["11", "一方通行", "#0891b2"],
  ["12", "指定方向外進行禁止", "#b45309"],
  ["50", "車両横断禁止", "#be185d"],
  ["51", "Uターン禁止", "#7c2d12"],
];

function regChecks(group, items) {
  return items
    .map(
      ([codes, label, color]) =>
        `<label><input type="checkbox" class="reg-check" data-group="${group}" data-codes="${codes}"><span class="swatch" style="background:${color}"></span>${label}</label>`
    )
    .join("\n        ");
}

export const GRID_LINK_HTML = `<!doctype html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>グリッドマップ リンク生成</title>
  <style>
    :root { color-scheme: light dark; font-family: system-ui, sans-serif; }
    body { margin: 0; padding: 24px; background: Canvas; color: CanvasText; }
    main { max-width: 640px; margin: 0 auto; }
    h1 { font-size: 1.4rem; margin: 0 0 8px; }
    .lead { margin: 0 0 20px; opacity: .8; line-height: 1.5; }
    fieldset { border: 1px solid color-mix(in srgb, CanvasText 25%, transparent); border-radius: 10px; margin: 0 0 16px; padding: 12px 16px 16px; }
    legend { padding: 0 6px; font-weight: 700; }
    label { display: inline-flex; align-items: center; gap: 5px; margin: 4px 14px 4px 0; }
    .swatch { display: inline-block; width: 18px; height: 4px; border-radius: 2px; }
    .row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    input[type="text"], input[type="number"] { font: inherit; padding: 9px 10px; border-radius: 8px; border: 1px solid color-mix(in srgb, CanvasText 35%, transparent); background: Canvas; color: CanvasText; box-sizing: border-box; }
    #q { flex: 1 1 260px; }
    #lat, #lon { width: 11em; }
    #z { width: 5em; }
    button, .open { font: inherit; font-weight: 700; padding: 10px 16px; border-radius: 10px; text-align: center; text-decoration: none; background: ButtonFace; color: ButtonText; border: 1px solid color-mix(in srgb, CanvasText 30%, transparent); cursor: pointer; }
    .note { font-size: .9rem; opacity: .7; line-height: 1.5; margin: 8px 0 0; }
    #status { min-height: 1.4em; margin: 8px 0 0; font-size: .95rem; }
    #result { width: 100%; word-break: break-all; }
    .result-row { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
    .result-row .open { flex: 1 1 160px; }
  </style>
</head>
<body>
  <main>
    <h1>グリッドマップ リンク生成</h1>
    <p class="lead">要素を入力すると、<a href="/mapcode-grid">マップコード／Plus Code グリッド</a>へのリンクを生成します。</p>

    <fieldset>
      <legend>地点</legend>
      <div class="row">
        <input type="text" id="q" placeholder="地名・住所／座標／マップコード／Plus Code／GoogleマップURL" autocomplete="off">
        <button type="button" id="resolve">地点を解決</button>
      </div>
      <p class="note">例: 横浜駅東口、35.464849,139.623076、8 765 334*37、8Q7XFJ7F+W6、https://maps.app.goo.gl/…</p>
      <p id="status" role="status"></p>
      <div class="row">
        <label>緯度 <input type="text" id="lat" inputmode="decimal" placeholder="35.464849"></label>
        <label>経度 <input type="text" id="lon" inputmode="decimal" placeholder="139.623076"></label>
        <label>ズーム <input type="number" id="z" min="3" max="20" step="1" value="16"></label>
      </div>
      <p class="note">緯度・経度を空にすると、グリッドの初期地点（横浜駅東口）で開きます。</p>
    </fieldset>

    <fieldset>
      <legend>グリッド・背景地図</legend>
      <div>
        <label><input type="radio" name="mode" value="mapcode" checked>マップコード</label>
        <label><input type="radio" name="mode" value="plus">Plus Code</label>
        <label><input type="radio" name="mode" value="none">グリッドなし</label>
      </div>
      <div>
        <label><input type="radio" name="base" value="std" checked>地理院・標準</label>
        <label><input type="radio" name="base" value="pale">地理院・淡色</label>
        <label><input type="radio" name="base" value="aerial">地理院・航空写真</label>
        <label><input type="radio" name="base" value="osm">OSM</label>
      </div>
      <div>
        <span>地点表示:</span>
        <label><input type="radio" name="point" value="hover" checked>ホバーで更新</label>
        <label><input type="radio" name="point" value="click">クリックのみ</label>
      </div>
    </fieldset>

    <fieldset>
      <legend>住居表示</legend>
      <label><input type="checkbox" id="jusho">住居表示（号）</label>
      <label><input type="checkbox" id="ban" checked>番ラベル</label>
    </fieldset>

    <fieldset>
      <legend>駐車規制</legend>
        ${regChecks("parking", PARKING_CHECKS)}
    </fieldset>

    <fieldset>
      <legend>交通規制</legend>
        ${regChecks("traffic", TRAFFIC_CHECKS)}
    </fieldset>

    <fieldset>
      <legend>生成リンク</legend>
      <input type="text" id="result" readonly>
      <div class="result-row">
        <button type="button" id="copy">リンクをコピー</button>
        <a class="open" id="open" href="/mapcode-grid" target="_blank" rel="noopener">このリンクを開く</a>
      </div>
      <p class="note" id="copyStatus" role="status"></p>
    </fieldset>
  </main>
  <script>
    const $ = (id) => document.getElementById(id);
    const radio = (name) => document.querySelector("input[name=" + name + "]:checked").value;

    function buildUrl() {
      const params = new URLSearchParams();
      const lat = $("lat").value.trim(), lon = $("lon").value.trim();
      if (lat !== "" && lon !== "") { params.set("lat", lat); params.set("lon", lon); }
      const z = $("z").value.trim();
      if (z !== "" && z !== "16") params.set("z", z);
      if (radio("mode") !== "mapcode") params.set("mode", radio("mode"));
      if (radio("base") !== "std") params.set("base", radio("base"));
      if ($("jusho").checked) params.set("jusho", "1");
      // Grid defaults: jusho=1 turns 号+番 on, ban label on otherwise,
      // so only ban=0 ever needs emitting.
      if (!$("ban").checked) params.set("ban", "0");
      for (const group of ["parking", "traffic"]) {
        const codes = [...document.querySelectorAll(".reg-check[data-group=" + group + "]:checked")]
          .flatMap((el) => el.dataset.codes.split(","));
        if (codes.length) params.set(group, codes.join(","));
      }
      if (radio("point") !== "hover") params.set("point", radio("point"));
      const qs = params.toString();
      return location.origin + "/mapcode-grid" + (qs ? "?" + qs : "");
    }

    function refresh() {
      const url = buildUrl();
      $("result").value = url;
      $("open").href = url;
    }
    document.querySelectorAll("input").forEach((el) =>
      el.addEventListener("input", refresh));
    refresh();

    async function resolve() {
      const q = $("q").value.trim();
      if (!q) { $("status").textContent = "地点を入力してください"; return; }
      $("status").textContent = "解決中…";
      try {
        const res = await fetch("/api/point?q=" + encodeURIComponent(q));
        const data = await res.json().catch(() => null);
        if (!res.ok || !data || !Number.isFinite(data.lat)) {
          $("status").textContent = (data && data.error) || "地点を解決できませんでした";
          return;
        }
        $("lat").value = data.lat;
        $("lon").value = data.lon;
        $("status").textContent = (data.name ? data.name + "（" : "") +
          data.lat + ", " + data.lon + (data.name ? "）" : "");
        refresh();
      } catch {
        $("status").textContent = "地点を解決できませんでした（通信エラー）";
      }
    }
    $("resolve").addEventListener("click", resolve);
    $("q").addEventListener("keydown", (e) => { if (e.key === "Enter") resolve(); });

    $("copy").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText($("result").value);
        $("copyStatus").textContent = "コピーしました";
      } catch {
        $("result").select();
        $("copyStatus").textContent = "コピーできませんでした。選択したので手動でコピーしてください";
      }
    });
  </script>
</body>
</html>
`;
