# klipy-js

[![npm version](https://img.shields.io/npm/v/klipy-js.svg)](https://www.npmjs.com/package/klipy-js)
[![CI](https://github.com/NandkishorJadoun/klipy-js/actions/workflows/ci.yml/badge.svg)](https://github.com/NandkishorJadoun/klipy-js/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/klipy-js.svg)](./LICENSE.md)

Typed JavaScript/TypeScript SDK for the [KLIPY API](https://docs.klipy.com). Works in browsers, Electron, React Native, SSR frameworks (SvelteKit, Next.js), and Node.js with zero runtime dependencies.

## Install

```bash
pnpm add klipy-js
# or
npm install klipy-js
```

## Quick Start

```ts
import { isAd, KlipyClient } from 'klipy-js'

const client = new KlipyClient({
  apiKey: process.env.KLIPY_API_KEY!,
})

const results = await client.gifs.search({
  q: 'happy',
  page: 1,
  perPage: 24,
  formatFilter: ['gif', 'webp'],
  aspectRatioMin: 0.5,
  durationMax: 10,
})

for (const item of results.data) {
  if (isAd(item)) {
    // Render item.content (HTML or iframe URL) inside a WebView
    continue
  }
  console.log(item.title, item.file.hd.gif.url)
}
```

## Configuration

All options except `apiKey` are optional:

```ts
const client = new KlipyClient({
  apiKey: 'YOUR_KLIPY_API_KEY',
  // Custom fetch implementation (useful for SvelteKit SSR, tests, or polyfills)
  fetch: event.fetch,
  // Default headers merged into every request (e.g. mobile browser User-Agent for ads)
  headers: {
    'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148',
  },
  // Request timeout in milliseconds
  timeout: 10_000,
  // Override the API base URL (default: 'https://api.klipy.com/api/v1')
  baseUrl: 'https://api.klipy.com/api/v1',
})
```

Every client method also accepts an optional second argument `{ signal?: AbortSignal }` to cancel individual requests. When both `timeout` and `signal` are provided, whichever fires first aborts the request.

## Clients and Methods

`KlipyClient` exposes five resource clients plus suggestion helpers:

| Client | Base Path | Methods |
| --- | --- | --- |
| `client.gifs` | `/gifs/*` | `search`, `trending`, `categories`, `recent`, `items`, `hideFromRecents`, `shareTrigger`, `report` |
| `client.stickers` | `/stickers/*` | `search`, `trending`, `categories`, `recent`, `items`, `hideFromRecents`, `shareTrigger`, `report` |
| `client.memes` | `/static-memes/*` | `search`, `trending`, `categories`, `recent`, `items`, `hideFromRecents`, `shareTrigger`, `report` |
| `client.clips` | `/clips/*` | `search`, `trending`, `categories`, `recent`, `items`, `hideFromRecents`, `shareTrigger`, `report` |
| `client.emojis` | `/emojis/*` | `search`, `trending`, `categories`, `recent`, `items`, `hideFromRecents`, `shareTrigger`, `report`, `generate`, `generated` |
| `client` | root | `searchSuggestions`, `autocomplete` |

> **Breaking change from v1:** KLIPY moved memes from `/memes/*` to `/static-memes/*`. `client.memes` now calls `/static-memes/*`.

### Per-Resource Filters

Parameter types are scoped per resource so TypeScript rejects unsupported filters:

| Filter | GIFs | Stickers | Clips | Static Memes | Emojis |
| --- | :---: | :---: | :---: | :---: | :---: |
| `formatFilter` (`FormatFilter \| FormatFilter[]`) | yes | yes | no | no | no |
| `aspectRatioMin` / `aspectRatioMax` (`> 0`) | yes | yes | yes | yes | no |
| `durationMin` / `durationMax` (`> 0`) | yes | yes | yes | no | no |

### Limits and Defaults (per KLIPY docs)

| Endpoint / Field | Limit | Default |
| --- | --- | --- |
| `search` `perPage` | `8` to `50` | `24` |
| `trending` `perPage` | `1` to `50` | `24` |
| `recent` `perPage` | `1` to `32` | `10` |
| `page` | `>= 1` | `1` |
| `searchSuggestions` / `autocomplete` `limit` | `1` to `50` | `10` |
| `emojis.generate` `prompt` | max `300` chars | required |

### AI Emoji Generation

```ts
// 1. Start generation
const { id } = await client.emojis.generate({
  prompt: 'a smiling robot waving hello',
  callbackUrl: 'https://example.com/klipy-webhook', // optional
})

// 2. Poll generation status (live-verified to use the standard { result, data } envelope)
const status = await client.emojis.generated(id)
if (status.status === 'success' && status.result) {
  console.log(status.result.mime_type, status.result.base64_encoded)
}
```

### Advertisements / Monetization

Ads can appear in `search`, `trending`, and `recent` responses when enabled for your API key in the [KLIPY Partner Dashboard](https://partner.klipy.com/api-keys).

```ts
import { isAd } from 'klipy-js'

const page = await client.gifs.trending({
  customerId: 'user-123',
  adMinWidth: 50,
  adMaxWidth: 401,
  adMinHeight: 50,
  adMaxHeight: 250,
  adOs: 'iOS',
  adOsv: '17.0',
  adConnectionType: 6,
  adIframe: true, // serializes as ad-iframe=1; returns an iframe URL in ad.content
})

const mediaOnly = page.data.filter(item => !isAd(item))
```

Requirements from KLIPY's docs:
- Ads are served on **mobile** devices and require a browser-like `User-Agent` header (retrieved from the device WebView, passed via `KlipyClient`'s `headers` option).
- KLIPY's integration requirements state that requests should originate from end-user clients.

### Response Shapes (Live-Verified)

- `meta` (`{ item_min_width, ad_max_resize_percent }`) is returned on all five resources (`gifs`, `stickers`, `static-memes`, `clips`, `emojis`) for both paginated endpoints and `items`, even though non-emoji docs currently omit it.
- Static meme items return `type: 'static_meme'`, and clip items include `id: number`.
- `GET /emojis/generated/{id}` is returned inside the standard `{ result: true, data: { id, status, result, message? } }` envelope (the docs show it unwrapped).
- When `formatFilter` is passed on GIFs or Stickers, `file.<size>` only contains the requested formats.
- `hideFromRecents` returns `Promise<unknown[]>` matching the documented `data: array` response (observed as `[]`).
- Report reasons (`MediaReportReasons`) include all 14 documented values, adding `'impersonation'` and `'other'`.

## Error Handling

Non-2xx responses and `{ result: false, errors }` payloads throw `KlipyApiError`:

```ts
import { KlipyApiError } from 'klipy-js'

try {
  await client.gifs.search({ q: 'hello' })
}
catch (error) {
  if (error instanceof KlipyApiError) {
    console.error(error.status, error.body)
  }
}
```

## Platform Notes

- **Browser / Electron / React Native:** works with the runtime's built-in `fetch`. For ads on mobile, pass the WebView's browser-like `User-Agent` in `headers`.
- **SvelteKit / Next.js SSR:** pass the framework's scoped `fetch` function via the `fetch` option to avoid global-fetch warnings.
- **Testing:** inject a mock `fetch` function directly into `new KlipyClient({ apiKey: 'test', fetch })`.

## Releasing

1. Ensure `pnpm run ci` passes on `main`.
2. Run `pnpm release` (`bumpp`) to bump the version, commit, tag `v*`, and push.
3. `.github/workflows/release.yml` runs on the tag to create a GitHub Release via `changelogithub` and publish to npm with provenance.

## License

[MIT](./LICENSE.md) License.
