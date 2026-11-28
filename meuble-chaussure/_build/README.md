# Landing pages — meuble chaussure

| Page | URL | Table |
|---|---|---|
| Main page (unchanged) | `/` | — |
| LP-A · mechanism | `/m/` | product / solution aware |
| LP-B · life moment | `/l/dar/` `/l/3ers/` `/l/hdia/` `/l/chaqa/` `/l/rawda/` | unaware |
| LP-C · problem | `/p/` | problem aware |
| LP-D · complete the order | `/c/` | retargeting |

Same form, same n8n endpoint, same pixel / GA4 / Clarity as the main page.
Each order also sends `lp` (A, B-dar, C, D…) and `page_url` (already saved in the sheet).

## Change something

1. Edit `_build/config.mjs` (prices, delivery, sizes, pairs, WhatsApp, Noest «see before paying», customer clips, LP-B headlines).
2. Run `node _build/build.mjs` (Node 18+, no npm install).
3. Commit + push → Vercel deploys.

Prices and delivery are also in `/index.html` and in n8n "Prepare Order": keep the 3 the same.

## Swap a creative

Put the file in `video/` or `img/` with the slot name, then rebuild:

| File | Where |
|---|---|
| `video/m-hero.mp4` | LP-A top (C1). Then set `M_HERO_CAPTIONS = []` if the video already has subtitles |
| `video/p-hero.mp4` | LP-C top (C8–C11) |
| `video/c2.mp4` | sturdiness clip (C2) — LP-A, LP-C, LP-D |
| `video/c5-1.mp4` … + a line in `CUSTOMERS` | real customers (C5) with their wilaya |
| `video/l-<concept>.mp4` + `img/l-<concept>.webp` | LP-B top for that concept |
| `img/story-1.webp` … `story-3.webp` | LP-B story (before / installation / after) |
| `img/c4.webp`, `img/c11.webp` | optional size table / family count creatives |

Videos: 540×960, H.264, muted, 2–4 MB. URLs get `?v=<hash>` automatically, so a replaced file is never served from the old cache.

## v2 pages (LP-A `/m/`, LP-C `/p/`, LP-B `/l/dar/`)

Copy lives in `config.mjs` (`LP_A`, `LP_C`, `CONCEPTS.dar`). Extra styles: `css/4-v2.css` (only these 3 pages).
The build prints the creatives still missing. Slots:

| File | Where |
|---|---|
| `video/p-hero.mp4` | LP-C top «فوضى الدخلة» (drawers open before 0:05) |
| `img/p-drawer.webp` | LP-C mechanism close-up (otherwise a drawing) |
| `img/p-before.webp` + `img/p-after.webp` | LP-C before/after, same entrance (block hidden until both exist) |
| `video/m-hero.mp4` | LP-A top «LP CREA» (tape + door) |
| `video/m-solid.mp4` (+ `img/m-solid.webp`) | LP-A `?a=solid` top: real test, uncut. Orders tagged `lp = A-solid` |
| `img/l-dar.webp` | LP-B dar top: couple in an empty house, no product (otherwise a drawing) |
| `img/l-dar-1.webp`, `img/l-dar-2.webp` | LP-B dar product in a clean entrance |

`REVIEWS` = real written comments for LP-A. No real comment and no C5 clip → the proof block is hidden (no «+500»).

## Hidden until the data exists

- `PAIRS` → LP-C family count, pairs column, FAQ «كم من زوج تدي؟», pairs in the LP-D form
- `DIMS` → height/width columns + the width checker in «قيس دخلتك»
- `SEE_BEFORE_PAY: true` → LP-D badge + FAQ (only once Noest confirms)
- `WHATSAPP` → LP-D questions button, LP-B rawda bulk button
- `CUSTOMERS` → customer clips (otherwise the «+500» block)
