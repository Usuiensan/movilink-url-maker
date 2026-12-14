# moviLink URL Maker

Cloudflare Worker for browser and GPT Action use.

- `GET /movilink`: human-facing relay page with buttons for moviLink, Google Maps, Apple Maps, Yahoo!カーナビ and カーナビタイム, plus a moviLink QR code.
- `POST /api/movilink`: accepts structured JSON and returns `{ "url": "...", "links": { ... } }`. `links` holds a direct deep link per app (`movilink`, `googleMaps`, `appleMaps`, `yahooCarnavi`, `carnavitime`); an app that cannot represent the route (Yahoo!カーナビ: max 3 vias, カーナビタイム: max 8 vias) is `null` instead of a truncated route.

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
