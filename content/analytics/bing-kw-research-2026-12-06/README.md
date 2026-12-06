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
