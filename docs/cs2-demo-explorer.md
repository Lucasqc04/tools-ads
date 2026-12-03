# CS2 Demo Explorer

This document records the provider and safety decisions for the Demo Explorer added to CS2 Demo Studio.

## Implemented now

- FACEIT Data API search for players, teams, and tournaments; player match history; team tournament lists; tournament match lists; and on-demand match details.
- FACEIT search runs only on the server. The API key is never sent to the browser.
- Match details are normalized before returning to the browser. FACEIT Cloud demo resource URLs are not returned or cached.
- Match detail cards report a demo count only when the provider includes that field. The user opens the official FACEIT match page to download manually.
- Pasted FACEIT room URLs are parsed in the browser and reduced to a match identifier before a request. HLTV match links open manually; the backend never fetches them.
- Favorites, local collections, and search/match results are stored in IndexedDB. Collections can be exported or imported as a bounded JSON file after validation. Demo files and notes continue to use local browser storage and the existing parsing worker.
- The local library accepts `.dem`, `.dem.gz`, `.gz`, and `.zip`. GZIP/ZIP extraction runs in a browser worker; ZIP entries are signature-checked, encrypted demos are rejected, actual expanded bytes are bounded, and a ZIP can contain up to 10 demos within a 512 MiB expanded-data cap.
- Repeated public metadata responses use a bounded Redis cache. Cache misses acquire a short distributed lock, so concurrent searches share one FACEIT lookup; cache hits remain available during external rate limits or circuit breaks.
- Every provider request requires configured FACEIT credentials and shared Redis. If either is unavailable, external search fails closed and local import remains usable.

## Provider and permission decisions

- **FACEIT Data API:** implemented for public metadata. A server-side API key is required as the secret `FACEIT_API_KEY`.
- **FACEIT Download API:** not enabled. FACEIT documents a separate Downloads-scope Access Token and an application process for access. A Data API key alone is not sufficient. Until that approval and credential exist, users follow the official match page and import a downloaded `.dem` file.
- **HLTV:** automated search is disabled. HLTV's Terms of Service prohibit data mining/scraping. Pasted match links are opened for manual use only.
- **Public datasets:** no dataset is connected. `blanchon/opencs2_dataset_demo` has a CC-BY-4.0 dataset tag, but its README says the match demos were scraped from HLTV. That does not establish redistribution rights for each embedded demo. The other reviewed repositories did not establish a suitable, authorized source of original `.dem` files. No sample matches are included.
- **Tournament organizers:** no documented, authorized catalog suitable for this client integration was confirmed, so ESL, BLAST, PGL, and other organizer sources are not queried.
- **Static catalog:** the registry is present but intentionally empty until each entry has an authorized source and redistribution terms.
- **Turnstile:** not required for ordinary searches. Server-side rate limits and a provider circuit breaker are active; CAPTCHA can be reconsidered only if observed abuse warrants it.

## Controls set in code

No environment switches or public tuning variables were added. Provider availability follows the presence of secrets and shared storage configuration.

- Per client: 10 Demo Explorer requests per minute; cached metadata does not consume the external provider budget.
- Global FACEIT budget: 30 per minute, 500 per hour, and 1,000 per day.
- Search results: 10 per request. Player and tournament match pages: 20 records.
- Upstream timeout: 8 seconds. Response body cap: 1 MB.
- Transient failures use short exponential backoff with jitter; the third consecutive failure opens the provider circuit for 20 minutes. FACEIT authorization failures keep the circuit open until manual review. A `Retry-After` response is respected up to 24 hours.
- Shared rate limiting uses the existing Upstash/Vercel KV Redis credentials. If Redis is unavailable, external provider requests are denied; local file import is unaffected.
- Shared Redis caches FACEIT name searches and player history for 5 minutes, and team/tournament pages for 15 minutes. Match metadata is cached for 5 minutes after normalization. The upstream match-detail request itself uses `no-store` because it may contain private resource URLs; those URLs are never returned or stored. A lock is keyed by a SHA-256 digest, so raw query text is not used as a Redis key. Browser caches use 24 hours for non-empty name searches, 5 minutes for empty searches, and 15 minutes for match data.
- At most four FACEIT requests are in flight across all instances. Redis leases expire after 20 seconds if a function is interrupted.
- A 401/403 circuit stays open until an operator reviews the FACEIT credential/permission and removes `cs2:demo-explorer:faceit:circuit` from the existing Redis store. This prevents retrying a deliberately denied integration automatically.

## API and SSRF boundaries

The browser can call only the fixed Demo Explorer endpoints. Search input has a 2–80 character limit and the provider is selected from a fixed enum. Pagination is capped at offset 1,000. IDs are validated before they enter provider paths. The server always calls the fixed `https://open.faceit.com/data/v4/` origin; there is no arbitrary URL proxy or server-side URL fetch endpoint.

The API returns a small normalized metadata object and never transfers demo bytes. Faceit Cloud resource URLs are not exposed to the client. A browser CORS failure therefore has no effect on the local importer: the user can download from FACEIT's own page and select the `.dem` file in the Studio.

## References checked

- [FACEIT Data API](https://docs.faceit.com/api/data/)
- [FACEIT API keys](https://docs.faceit.com/getting-started/authentication/api-keys/)
- [FACEIT Download API](https://docs.faceit.com/getting-started/Guides/download-api/)
- [HLTV Terms of Service](https://www.hltv.org/terms)
- [OpenCS2 dataset README](https://huggingface.co/datasets/blanchon/opencs2_dataset_demo/blob/main/README.md)
- [Vasy7777 archive README](https://huggingface.co/datasets/Vasy7777/cs2-demo-archive/blob/main/README.md)

## Pending

Download API approval and token, direct browser downloads where the provider allows CORS, BZIP2/Zstandard decompression, licensed tournament archives, batch download queue, and the professional scouting/Pro vs You workspaces are not included in this increment. Collection import/export currently covers metadata references only, with a 1 MB file cap, 100 collections, and 100 matches per collection. The current FACEIT search surfaces FACEIT metadata and does not claim to be a complete catalog of professional CS2 matches.
