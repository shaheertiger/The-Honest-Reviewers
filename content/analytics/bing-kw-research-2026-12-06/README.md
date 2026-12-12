# Bing keyword research, Dec 6 2026: 30 supporting articles

1. `pagestats.mjs`: Bing GetPageStats, the 4 weeks to 2026-11-27 (latest Bing data). 160 pages
   earned clicks: `click-pages-4wk.csv`.
2. For the click-earning guides, about 200 question, how-to, cost and vs keywords were drafted and
   checked against existing slugs and first tags. Bing GetRelatedKeywords was tried first, but on
   long seeds it returned off-topic queries.
3. `vol.mjs`: Bing GetKeywordStats (US, en-US, impressions over the last 4 weeks) for each one:
   `keyword-volumes.csv`. Bing only has data for about 1 in 4 of them. Only keywords with Bing
   data, no page of their own yet, and a click-earning guide nearby were written.

## Batch 4 (30 more articles)

A further ~275 candidates next to click-earning guides were checked with `vol.mjs`:
`keyword-volumes-batch4.csv` (0 = no Bing data; some rows are pages that already exist or
roundup intents, which were skipped). The site's own Bing query report for the same day is
`../bing-queries-2026-12-06.csv` / `../bing-summary-2026-12-06.json`; its gap queries were
mostly already covered by existing pages.

## Batch 5 (30 more articles)

~130 more candidates around the guides with the most Bing clicks: `keyword-volumes-batch5.csv`.
Candidates already covered by an existing page (tankless water heater cost, how portable
generators work, cord of wood, dehumidifier sizing, laying pavers, line vs rotary laser, patio
pressure washing) were dropped, as were topics whose nearest guide earns no Bing clicks
(car batteries).

## Batch 6 (30 articles, Dec 7): heavy support for seven dipping guides

Vercel showed weekend dips on best-home-generator-for-power-outages, best-gas-water-heater,
best-exterior-caulk, best-mold-remover, best-caulk-for-windows, best-kerosene-heater and
best-natural-gas-generator. ~215 candidates around those seven were checked:
`keyword-volumes-batch6.csv`. Each new article links its guide at least three times in the body
and at least one other of the seven where it fits.

## Batch 7 (30 more for the same seven guides)

~170 more candidates around the seven guides: `keyword-volumes-batch7.csv`. "diesel generator" and
"generator transfer switch" were dropped because existing pages already target them.
