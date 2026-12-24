// Link generator page served at "/" (and "/link").
//
// The point of this page (owner correction 2026-12-24): enter the
// elements (destination, optional origin / via points, left-approach
// option) and get the three links that matter -
//   1. route display link  (go.usuiensan.dev/route short form)
//   2. destination on Google Maps
//   3. Street View at the destination
// each copyable and openable in place. The grid-map link is kept only
// as an auxiliary at the bottom.
//
// Point fields accept a place name / address, coordinates, a mapcode,
// a Plus Code or a Google Maps URL; resolution goes through
// GET /api/point. The route URL itself is built by POST /api/movilink
// so the short form (compact mapcode, readable name) is exactly the
// server's format, never a client-side re-implementation. The
// left-approach option is appended as left=1; generation happens when
// the route page is opened, same as existing shared links.

import { PWA_HEAD } from "./pwa.js";

export const LINK_PAGE_HTML = `<!doctype html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">${PWA_HEAD}
  <meta name="robots" content="noindex,nofollow">
  <title>ルート・目的地リンク生成</title>
  <style>
    :root { color-scheme: light dark; font-family: system-ui, sans-serif; }
    body { margin: 0; padding: 24px; background: Canvas; color: CanvasText; }
    main { max-width: 640px; margin: 0 auto; }
    h1 { font-size: 1.4rem; margin: 0 0 8px; }
    .lead { margin: 0 0 20px; opacity: .8; line-height: 1.5; }
    fieldset { border: 1px solid color-mix(in srgb, CanvasText 25%, transparent); border-radius: 10px; margin: 0 0 16px; padding: 12px 16px 16px; }
    legend { padding: 0 6px; font-weight: 700; }
    label { display: inline-flex; align-items: center; gap: 5px; margin: 4px 14px 4px 0; }
    .row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    input[type="text"] { font: inherit; padding: 9px 10px; border-radius: 8px; border: 1px solid color-mix(in srgb, CanvasText 35%, transparent); background: Canvas; color: CanvasText; box-sizing: border-box; }
    .q { flex: 1 1 260px; }
    .pname { flex: 1 1 180px; }
    .lat, .lon { width: 11em; }
    button, .open { font: inherit; font-weight: 700; padding: 10px 16px; border-radius: 10px; text-align: center; text-decoration: none; background: ButtonFace; color: ButtonText; border: 1px solid color-mix(in srgb, CanvasText 30%, transparent); cursor: pointer; }
    .open.disabled { opacity: .45; pointer-events: none; }
    .note { font-size: .9rem; opacity: .7; line-height: 1.5; margin: 8px 0 0; }
    .status { min-height: 1.4em; margin: 8px 0 0; font-size: .95rem; }
    .link-block { margin: 0 0 18px; }
    .link-block:last-child { margin-bottom: 0; }
    .link-title { font-weight: 700; margin: 0 0 6px; }
    .link-url { width: 100%; word-break: break-all; }
    .link-row { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px; }
    .link-row .open { flex: 1 1 160px; }
    .via-head { display: flex; justify-content: space-between; align-items: center; }
    .remove-via { padding: 4px 10px; font-size: .9rem; }
    summary { cursor: pointer; opacity: .8; }
  </style>
</head>
<body>
  <main>
    <h1>ルート・目的地リンク生成</h1>
    <p class="lead">地点を入力すると、ルート表示・目的地のGoogleマップ表示・ストリートビュー表示のリンクを生成します。</p>

    <fieldset class="point" id="dest">
      <legend>目的地</legend>
      <div class="row">
        <input type="text" class="q" placeholder="地名・住所／座標／マップコード／Plus Code／GoogleマップURL" autocomplete="off">
        <button type="button" class="resolve">地点を解決</button>
      </div>
      <p class="note">例: 横浜駅東口、35.464849,139.623076、8 765 334*37、8Q7XFJ7F+W6、https://maps.app.goo.gl/…</p>
      <p class="status" role="status"></p>
      <div class="row">
        <label>名称 <input type="text" class="pname" placeholder="目的地名"></label>
      </div>
      <div class="row">
        <label>緯度 <input type="text" class="lat" inputmode="decimal" placeholder="35.464849"></label>
        <label>経度 <input type="text" class="lon" inputmode="decimal" placeholder="139.623076"></label>
      </div>
    </fieldset>

    <fieldset class="point" id="origin">
      <legend>出発地（任意）</legend>
      <div class="row">
        <input type="text" class="q" placeholder="空欄なら現在地から" autocomplete="off">
        <button type="button" class="resolve">地点を解決</button>
      </div>
      <p class="status" role="status"></p>
      <div class="row">
        <label>名称 <input type="text" class="pname" placeholder="出発地名"></label>
      </div>
      <div class="row">
        <label>緯度 <input type="text" class="lat" inputmode="decimal"></label>
        <label>経度 <input type="text" class="lon" inputmode="decimal"></label>
      </div>
    </fieldset>

    <div id="vias"></div>
    <p class="row"><button type="button" id="add-via">経由地を追加</button></p>

    <fieldset>
      <legend>オプション</legend>
      <label><input type="checkbox" id="left">目的地左寄せモード（left=1）</label>
      <p class="note">左寄せはルート表示リンクにだけ付きます。出発地が空欄の場合は、開いたときに現在地を取得して進入方向を決めます。</p>
    </fieldset>

    <fieldset>
      <legend>生成リンク</legend>
      <p class="status" id="genStatus" role="status">目的地を解決するとリンクを生成します</p>

      <div class="link-block">
        <p class="link-title">1. ルート表示</p>
        <input type="text" class="link-url" id="routeUrl" readonly>
        <div class="link-row">
          <button type="button" class="copy" data-target="routeUrl">コピー</button>
          <a class="open disabled" id="routeOpen" target="_blank" rel="noopener">開く</a>
        </div>
      </div>

      <div class="link-block">
        <p class="link-title">2. 目的地をGoogleマップで表示</p>
        <input type="text" class="link-url" id="gmapsUrl" readonly>
        <div class="link-row">
          <button type="button" class="copy" data-target="gmapsUrl">コピー</button>
          <a class="open disabled" id="gmapsOpen" target="_blank" rel="noopener">開く</a>
        </div>
      </div>

      <div class="link-block">
        <p class="link-title">3. 目的地のストリートビュー</p>
        <input type="text" class="link-url" id="svUrl" readonly>
        <div class="link-row">
          <button type="button" class="copy" data-target="svUrl">コピー</button>
          <a class="open disabled" id="svOpen" target="_blank" rel="noopener">開く</a>
        </div>
      </div>

      <p class="note" id="copyStatus" role="status"></p>

      <details>
        <summary>補助: グリッドマップで目的地を確認</summary>
        <div class="link-block" style="margin-top:12px">
          <input type="text" class="link-url" id="gridUrl" readonly>
          <div class="link-row">
            <button type="button" class="copy" data-target="gridUrl">コピー</button>
            <a class="open disabled" id="gridOpen" target="_blank" rel="noopener">開く</a>
          </div>
          <p class="note">住居表示＋時間制限駐車区間ON・z17で目的地そのものを確認するリンクです。要素を指定したグリッドリンクが要る場合は<a href="/mapcode-grid">グリッドマップ</a>側で調整してください。</p>
        </div>
      </details>
    </fieldset>
  </main>
  <script>
    const $ = (id) => document.getElementById(id);

    function pointData(fs) {
      const lat = fs.querySelector(".lat").value.trim();
      const lon = fs.querySelector(".lon").value.trim();
      const name = fs.querySelector(".pname").value.trim();
      const q = fs.querySelector(".q").value.trim();
      if (lat === "" && lon === "" && q === "") return { empty: true };
      const la = Number(lat), lo = Number(lon);
      if (lat === "" || lon === "" || !Number.isFinite(la) || !Number.isFinite(lo) ||
          Math.abs(la) > 90 || Math.abs(lo) > 180) {
        return { invalid: true };
      }
      return { lat: la, lon: lo, name: name || q || "目的地" };
    }

    let seq = 0;
    let timer = null;
    function schedule() {
      clearTimeout(timer);
      timer = setTimeout(generate, 250);
    }

    function setLink(inputId, openId, url) {
      $(inputId).value = url || "";
      const open = $(openId);
      if (url) { open.href = url; open.classList.remove("disabled"); }
      else { open.removeAttribute("href"); open.classList.add("disabled"); }
    }
    function clearLinks(message) {
      setLink("routeUrl", "routeOpen", "");
      setLink("gmapsUrl", "gmapsOpen", "");
      setLink("svUrl", "svOpen", "");
      setLink("gridUrl", "gridOpen", "");
      $("genStatus").textContent = message;
    }

    async function generate() {
      const dest = pointData($("dest"));
      if (dest.empty) { clearLinks("目的地を解決するとリンクを生成します"); return; }
      if (dest.invalid) { clearLinks("目的地の緯度・経度が未解決です。「地点を解決」を押してください"); return; }
      const origin = pointData($("origin"));
      if (origin.invalid) { clearLinks("出発地の緯度・経度が未解決です。「地点を解決」を押すか、空欄にしてください"); return; }
      const vias = [];
      for (const fs of document.querySelectorAll("#vias .point")) {
        const via = pointData(fs);
        if (via.empty) continue;
        if (via.invalid) { clearLinks("経由地の緯度・経度が未解決です。「地点を解決」を押すか、削除してください"); return; }
        vias.push(via);
      }

      // Google Maps / Street View / grid links are pure functions of
      // the destination coordinates; only the route URL needs the
      // server (short form with compact mapcode).
      const coord = dest.lat + "," + dest.lon;
      setLink("gmapsUrl", "gmapsOpen",
        "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(coord));
      setLink("svUrl", "svOpen",
        "https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=" + encodeURIComponent(coord));
      setLink("gridUrl", "gridOpen",
        location.origin + "/mapcode-grid?lat=" + dest.lat + "&lon=" + dest.lon +
        "&z=17&mode=none&jusho=1&parking=72");

      const mySeq = ++seq;
      $("genStatus").textContent = "ルート表示リンクを生成中…";
      try {
        const body = { name: dest.name, to: dest };
        if (!origin.empty) body.from = origin;
        if (vias.length) body.via = vias;
        const res = await fetch("/api/movilink", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = await res.json().catch(() => null);
        if (mySeq !== seq) return;
        if (!res.ok || !data || !data.url) {
          setLink("routeUrl", "routeOpen", "");
          $("genStatus").textContent = "ルート表示リンクを生成できませんでした" +
            (data && data.error ? ": " + data.error : "");
          return;
        }
        let url = data.url;
        if ($("left").checked && !/[?&]left=/.test(url)) url += "&left=1";
        setLink("routeUrl", "routeOpen", url);
        $("genStatus").textContent = dest.name + "（" + coord + "）のリンクを生成しました";
      } catch {
        if (mySeq !== seq) return;
        setLink("routeUrl", "routeOpen", "");
        $("genStatus").textContent = "ルート表示リンクを生成できませんでした（通信エラー）";
      }
    }

    async function resolvePoint(fs) {
      const q = fs.querySelector(".q").value.trim();
      const status = fs.querySelector(".status");
      if (!q) { status.textContent = "地点を入力してください"; return; }
      status.textContent = "解決中…";
      try {
        const res = await fetch("/api/point?q=" + encodeURIComponent(q));
        const data = await res.json().catch(() => null);
        if (!res.ok || !data || !Number.isFinite(data.lat)) {
          status.textContent = (data && data.error) || "地点を解決できませんでした";
          return;
        }
        fs.querySelector(".lat").value = data.lat;
        fs.querySelector(".lon").value = data.lon;
        const nameInput = fs.querySelector(".pname");
        // A mapcode input resolves to a code-like name; keep the typed
        // text only when it reads as a place name.
        if (data.name && data.source !== "mapcode") nameInput.value = data.name;
        else if (!nameInput.value.trim() && !/^[0-9.,+_ *-]+$/.test(q) && !/^https?:/i.test(q)) {
          nameInput.value = q;
        }
        status.textContent = (data.name ? data.name + "（" : "") +
          data.lat + ", " + data.lon + (data.name ? "）" : "");
        schedule();
      } catch {
        status.textContent = "地点を解決できませんでした（通信エラー）";
      }
    }

    function wirePoint(fs) {
      fs.querySelector(".resolve").addEventListener("click", () => resolvePoint(fs));
      fs.querySelector(".q").addEventListener("keydown", (e) => {
        if (e.key === "Enter") resolvePoint(fs);
      });
      fs.querySelectorAll("input").forEach((el) =>
        el.addEventListener("input", schedule));
    }
    wirePoint($("dest"));
    wirePoint($("origin"));
    $("left").addEventListener("change", schedule);

    $("add-via").addEventListener("click", () => {
      if (document.querySelectorAll("#vias .point").length >= 9) {
        $("genStatus").textContent = "経由地は9件までです";
        return;
      }
      const fs = document.createElement("fieldset");
      fs.className = "point";
      fs.innerHTML =
        '<div class="via-head"><legend>経由地</legend>' +
        '<button type="button" class="remove-via">削除</button></div>' +
        '<div class="row"><input type="text" class="q" placeholder="地名・住所／座標／マップコード／Plus Code／GoogleマップURL" autocomplete="off">' +
        '<button type="button" class="resolve">地点を解決</button></div>' +
        '<p class="status" role="status"></p>' +
        '<div class="row"><label>名称 <input type="text" class="pname" placeholder="経由地名"></label></div>' +
        '<div class="row"><label>緯度 <input type="text" class="lat" inputmode="decimal"></label>' +
        '<label>経度 <input type="text" class="lon" inputmode="decimal"></label></div>';
      $("vias").appendChild(fs);
      wirePoint(fs);
      fs.querySelector(".remove-via").addEventListener("click", () => {
        fs.remove();
        schedule();
      });
      fs.querySelector(".q").focus();
    });

    document.querySelectorAll(".copy").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const input = $(btn.dataset.target);
        if (!input.value) {
          $("copyStatus").textContent = "まだリンクが生成されていません";
          return;
        }
        try {
          await navigator.clipboard.writeText(input.value);
          $("copyStatus").textContent = "コピーしました: " + input.value;
        } catch {
          input.select();
          $("copyStatus").textContent = "コピーできませんでした。選択したので手動でコピーしてください";
        }
      });
    });

    generate();
  </script>
</body>
</html>
`;
