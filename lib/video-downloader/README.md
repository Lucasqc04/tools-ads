# Video and image downloader (extractors)

Server code only locates media URLs and metadata from a **public** post. The browser downloads the bytes
straight from the platform CDN (`client.ts`). Nothing is stored and no video is proxied. X media sizes
are read with a browser-side `HEAD` request for the currently selected format when CORS allows it;
otherwise the UI uses the platform bitrate and duration as a clearly marked approximation, or omits size.

```
validate-url.ts  -> structural validation of what the user pasted
registry.ts      -> detectPlatform() via each provider's host matcher (platforms.ts = single source)
providers/*.ts   -> normalize() + extract(); one file per platform
safe-fetch.ts    -> only way providers touch the network (allowlist, DNS guard, redirect re-check, size cap, timeout)
extract.ts       -> orchestration; drops any media/thumbnail URL not on the provider's own hosts
rate-limit.ts    -> per-instance burst + concurrency limit (NOT a global rate limit)
```

## Adding a platform

1. Prove it end to end first: extraction from a real public post **and** whether the media URL is
   readable by a browser (`curl -H "Origin: https://<site>"` must return `access-control-allow-origin`).
   Without CORS the provider must set `browserDownload: 'open'`.
2. Add host matching to `platforms.ts`, the provider to `providers/`, and list it in `registry.ts`.
3. Add a live case to `__tests__/live-extraction.test.ts`
   (`LIVE_VIDEO_TESTS=1 npx vitest run lib/video-downloader/__tests__/live-extraction.test.ts`).
4. Add the child page content (`data/content/video-downloader-platforms.ts`) and an entry in
   `data/video-downloader-pages.ts`. Pages and sitemap derive from that list.

## X lookup (changed on 2026-12-25)

`cdn.syndication.twimg.com` now answers `403 Forbidden` unless the request comes from X's own widget. We do not
imitate the widget. Public posts are looked up through `api.fxtwitter.com`, then `api.vxtwitter.com`. Both are open
APIs; only the post id is sent. Media still comes straight from `video.twimg.com`. If both stop working, the
supported alternative is the paid X API (`GET /2/tweets/:id` with `media.fields=variants`).

## Verified on 2026-10-28 (from a non-Vercel IP)

| Platform  | Result |
|-----------|--------|
| X/Twitter | `cdn.syndication.twimg.com` returns ordered `mediaDetails` and MP4 variants + HLS. Multiple videos and mixed image/video posts are listed. `video.twimg.com` reflects `Origin` in CORS, so the browser downloads directly and can probe exact sizes with `HEAD`. Batch downloads are sequential in the browser. |
| Pinterest | Extracts ordered `VideoObject`/`ImageObject` records when public pin HTML exposes them, including multiple media items. The verified `v1.pinimg.com` URL sends no `Access-Control-Allow-Origin`, so each video opens in a new tab (`browserDownload: 'open'`) and can't be downloaded as a browser-managed batch. Image pins are recognized when public HTML exposes an `ImageObject`, `og:image` or Pinterest image preload URL on `i.pinimg.com`. |
| Direct video file | Accepts public HTTPS file URLs ending in MP4, WebM, MOV, M4V, MKV, AVI, OGV or 3GP. The server does not fetch the file; the browser downloads from the pasted source URL and falls back to opening it when CORS blocks a read. |
| TikTok    | Metadata is readable, but the MP4 needs `ttwid`/`tt_chain_token` cookies and a Referer, and CORS only allows `https://www.tiktok.com`. A browser on our origin cannot fetch it. Not offered. |
| Instagram | Public HTML is a login wall with no media URL. Not offered. |
| Facebook  | Public HTML has no playable URL for logged-out clients. Not offered. |
| Reddit    | `reddit.com` returned HTTP 403 ("Blocked") to this client, so nothing could be verified. Not offered. |

Image pin extraction depends on Pinterest returning a public image URL in its HTML. Some pin pages return only the app shell to unauthenticated requests; those links correctly return `no_media_found`. The parser does not call Pinterest's private API or use account cookies to get around that restriction.
