# moviLink URL Maker

Cloudflare Worker for browser and GPT Action use.

- `GET /movilink`: human-facing relay page with buttons for moviLink, Google Maps, Apple Maps, Yahoo!カーナビ and カーナビタイム, plus a moviLink QR code.
- `GET /route`: same relay page, short form. Points (`from`, `via`, `to`) accept a compact mapcode (`57413872_65,ロピア小田原高田店` — `*` written as `_`, spaces dropped, zone 0 omitted as in `647313_83,東京駅`), a spaced mapcode (`57 413 872*65,...`), or coordinates (`35.287719,139.188988,...`). Names are not percent-encoded, e.g. `https://go.usuiensan.dev/route?name=ロピア小田原高田店&to=57413872_65,ロピア小田原高田店`.
- `GET /mapcode-grid`: mapcode / Plus Code grid viewer; the copy bar also copies a Google Maps directions URL and a short `/route` URL for the shown point. The readout also shows the nearest 住居表示住所 基礎番号 point (GSI experimental_jhj vector tiles, within 100m of the clicked point), and the 住居表示住所 toggle draws those points at z17+ (`?jusho=1` presets it on). The page source of truth is `~/workspace/your_files/mapcode-grid/mapcode-grid.html`; after editing it, run `npm run build:grid` to regenerate `src/mapcode-grid.js`. The embedded municipality-code table is regenerated with `scripts/gen-muni-table.py`.
- `POST /api/movilink`: accepts structured JSON and returns `{ "url": "...", "links": { ... } }`. `url` is the short `/route` form above. `links` holds a direct deep link per app (`movilink`, `googleMaps`, `appleMaps`, `yahooCarnavi`, `carnavitime`); an app that cannot represent the route (Yahoo!カーナビ: max 3 vias, カーナビタイム: max 8 vias) is `null` instead of a truncated route.

- `GET /api/abr-geocode?address=...` and `GET /api/abr-reverse?lat=...&lon=...`: validated proxy to the ABR (アドレス・ベース・レジストリ) geocoder on VM102 (`abr.usuiensan.dev/geocode`・`/reverse`, overridable with the `ABR_BASE_URL` Worker variable); returns its GeoJSON FeatureCollection, or a JSON 400/502. The grid page search tries ABR first (machiaza-or-better matches only) and falls back to GSI then Nominatim.

The GPT Action schema is in [`openapi.yaml`](./openapi.yaml).

Example:

```json
{
  "name": "京都観光",
  "from": null,
  "via": [{ "lat": 34.985849, "lon": 135.758767, "name": "京都駅" }],
  "to": { "lat": 35.025413, "lon": 135.762124, "name": "京都御所" }
}
```
iOS互換性のためBase64はpercent-encodeしてはいけない。android版はpercent-encodeしてもなんかいける。
https://d1vi1on7fqof1y.cloudfront.net/?<標準Base64をそのまま>
