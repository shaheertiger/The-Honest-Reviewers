---
name: daily-amazon-guide
description: The daily traffic-led Amazon buyer's guide. Pulls the last 7 days of Vercel Web Analytics, finds the niche that is getting the most traffic, writes ONE new Amazon buyer's guide (a "best X" roundup) in that niche, wires it in, runs every gate and pushes to main. Use when the daily Amazon guide scheduled task fires, or when asked to run it manually.
---

# Daily Amazon buyer's guide

**One or two roundups a day** (owner's call, Nov 22: "just publish 1 or 2 per day"), placed next to whatever readers are actually reading this week.
Write two when two honest in-season guides pass every check; otherwise write one. Each goes through the full process below (Amazon checks, format, word count,
wiring); never trade checks for volume. If no honest guide is available
(no verifiable products, slug or keyword taken), write none and say why in the report.
Traffic decides the niche; the guide is a product the readers of that page would
plausibly buy next on Amazon.

## 0. Owner rules (Nov 27, 2026) — these override anything below

These come from the analysis of the Nov 6-17 traffic jump: what made it, and what did not.

1. **No Google data.** Use Bing (API) and Vercel only. Do not use Search Console exports
   or Google tools to choose, write or report.
2. **Never touch the top 40.** Before any edit, pull 30 days of Vercel pageviews by
   `requestPath` (limit 50) and treat the top 40 paths (excluding `/`) as frozen: no edits
   to their files, no links added to them, nothing in `MANUAL_LINKS` with one of them as
   the host. Link new guides from related pages *outside* the top 40 instead.
3. **Check Bing demand before writing.** Run
   `node scripts/bing-keyword-volume.mjs "<head term>" "best <head term>"`. The jump came
   from guides on terms Bing actually searches (`heated blanket` ~3,100 a month,
   `best solar power bank` ~270). If the head term shows no Bing data, pick another topic.
4. **No near-duplicate variants.** 109 of the 131 pages published Oct 30 - Nov 10 got zero
   Bing impressions in 30 days: the wattage generators (3500, 4000, 5000, 8000, 9500...),
   dehumidifier sizes (50-pint, 70-pint...), water-heater sizes. Do not write a size,
   wattage or brand variant of a guide that already exists; make it an H2 in that guide.
5. **Write the way the winners are written.** The pages behind the jump
   (`best-solar-power-bank` 11.8% Bing CTR, `best-indoor-heater-for-power-outage` 15.5%)
   all do three things — copy them:
   - **Title** `<N> Best <Product> in 2026: <specific hook>`, 60 characters max. The hook is
     the buyer's real deciding factor or the honest angle: "The Honest List", "Safe Picks",
     "Which to Buy, Which to Skip", "Simple Wins". Generic "Tested & Ranked" or a list of
     product types ("Basket, Dual-Zone and Oven-Style") is what the low-CTR pages use.
   - **Description** opens with the one truth buyers get wrong, then what the page gives.
     **120-160 characters, ending on a full sentence.** `SEO.astro` cuts anything longer, and
     on Nov 28 273 of 378 rewritten descriptions were showing on Bing cut off with "…".
   - **Hero paragraph** under the H1 leads with that truth: "The little solar panel on a
     power bank looks like free, endless power. It adds a few percent a day. Here is what
     actually keeps phones charged off grid: ..."
   - Frame it around the buyer's situation (outage, cold house, your door, your yard), not
     around product categories.
6. **Only build next to guides that bring clicks** (owner, Nov 27). Every new guide must sit
   in the niche of an existing guide that earned Bing clicks in the last 30 days: the
   `working` list in today's `bing-summary-<date>.json`, or Bing page stats
   (`GetPageStats`) for the last 4 weeks. Name that guide and its clicks in the report. If
   no click-earning guide has an honest, distinct gap next to it, write nothing today and say
   so; a seed row or a Semrush volume alone is not a reason to write.
7. **Season decides.** Write in the niche that is about to peak (winter outage and heating
   from November to February; driveway, deck and lawn from February to April). Bing and
   DuckDuckGo reward guides that are live before the peak.
8. **One new guide a day, alternating Bing and Vercel** (owner, Dec 4; was two a day). Pull
   both data sets fresh every run, then write ONE guide: on odd dates the Bing guide, on even
   dates the Vercel guide (if that source has no honest gap, write the other one). Why: Bing
   clicks stepped up 2-4 weeks after each internal-linking change (Sep cluster wiring -> Oct 5,
   Oct 24 topic interlinking -> Nov 16), while page bursts raised impressions but not clicks.
   The effort saved goes to rule 0.10.
   - **The Bing guide** is chosen from Bing data: a gap next to the page earning the most
     Bing clicks (`node scripts/bing-report.mjs` "top pages by clicks", `working`, `rising`,
     or `GetPageStats` for the last 4 weeks), with demand confirmed by
     `scripts/bing-keyword-volume.mjs`. It is written for Bing-powered engines (Bing,
     DuckDuckGo, Yahoo): the query's exact wording in the title, H1 and first sentence.
   - **The Vercel guide** is chosen from Vercel data: a gap next to the page with the most
     visitors in the last 7 days, or the page rising fastest against the 7 days before
     (run `aggregate_pageviews` for both weeks). It must be a different niche from the Bing
     guide where an honest gap exists; it still needs Bing demand (rule 0.3).
   Name the source page and its numbers for each guide in the report. If one source has no
   honest gap, write only the other and say why.
9. **Copy the top-ranking pages' structure, links included** (owner, Nov 30). Before
   writing, open the top 2 pages by Bing clicks in the guide's niche (they are frozen: read,
   never edit) and match them. Measured on Nov 30, the click-earning roundups have:
   15-19 numbered H2s, 35-65 H3s, 1-2 comparison tables, 7 products with 16 Amazon links,
   about 6,000-7,800 words of HTML text, **25-45 unique internal links**, and **6-12 links
   inside body paragraphs** (not only in the related grid). New guides must hit the same
   ranges: put 8-12 contextual links in the body (pillar, the source page, siblings, how-to
   and cost pages in the cluster, each anchored on the target page's keyword), plus the
   related and more-in-category grids, so the page reaches 25+ unique internal links.
   Inbound: link each new guide from **at least 3** related pages outside the top 40 (cards
   or one-sentence body links) and from `best-of`, so it is not an orphan.
   After the build, run `node scripts/structure-check.mjs <slug> [<slug>]`: it prints each
   guide's H2/H3/table/Amazon counts, unique internal links, paragraph links and inbound
   pages, and exits 1 on a miss. Fix the links before pushing.
10. **Shift effort to winners first** (owner, Dec 1; doubled Dec 4). Each run, before writing
   the day's guide: link to **at least 5 winners** (about 50 new in-paragraph links in total)
   and fix **up to 4** pages at positions 4-10. Report the counts.
   - **Link to the winners.** Take the pages earning the most Bing clicks (top pages by
     clicks in `bing-report.mjs`, `GetPageStats` for 4 weeks). For each, add in-paragraph
     links anchored on its exact query (e.g. "best home generators for power outages") from
     related pages **outside the top 40**, aiming over time for 20+ linking pages per
     winner. Linking TO a frozen page is fine; editing one is not.
   - **Fix pages at Bing positions 4-10 first.** Pages outside the top 40 that rank 4-10
     with impressions (query table / `GetQueryStats`) get a title and description rewrite
     (rule 0.5), the exact query in the H1 and first sentence, an FAQ for the query, and
     links from related pages. Only the top 3 positions earn clicks.
   - **Use the study of our own winners.** `docs/thr-what-works-2026-12-01.md` (sections 1-4;
     section 5 is about another site) and `docs/thr-study/thr-top100-2026-12-01.csv` (top 100
     pages by Bing clicks: clicks, impressions, position, title, words, H2/H3, links out,
     linking pages in paragraphs) are measured from this site's top performers. Read them each
     run: pick winners to link to from the CSV (most clicks, fewest `linking_pages_in_paragraph`
     first), match their word count and link numbers, and copy the anchor pattern (the
     winner's exact query, repeated across many pages). Do not rewrite the same page's title
     within 14 days; judge a change after 4-8 weeks, not days.
   - Then write the day's guides (rule 0.8). Report the winners linked (pages and links
     added) and the 4-10 pages fixed. The top 40 stay frozen throughout (rule 0.2).

11. **Winter first** (owner, Dec 5; softened the same day: prefer winter, all-season allowed for supporting articles, see 0.12). Every part of the run
   stays in winter niches: power outages and generators (incl. Generac/standby, transfer
   switches, batteries, fuel), heating (space, propane, kerosene, wood/pellet, heated
   apparel and bedding, thermostats), water heaters and frozen-pipe prevention, snow and ice
   (snow blowers, shovels, roof rakes, ice melt, heated mats), winter car prep (jump
   starters, battery maintainers), outage power (power stations, solar power banks,
   lanterns, radios) and draft-proofing (weatherstripping, window kits, insulation).
   - Winner links: pick winners in these niches first (e.g. best-home-generator-for-power-
     outages, generac-generator-cost, best-solar-power-bank, best-gas-water-heater,
     best-indoor-heater-for-power-outage, best-natural-gas-generator, best-ice-melt-for-
     concrete, best-indoor-propane-heater, best-kerosene-heater) and host links on winter pages.
   - Positions 4-10 fixes: winter pages only (e.g. ego-snow-blower, best-mini-split-heat-pump,
     best-heat-pump-water-heater, best-snow-blower pages).
   - New guide: a winter product only; if no honest winter gap has Bing demand, write none.
   Summer and evergreen niches (lawn, deck, driveway sealing, flooring, tools) wait until
   the owner switches the season.

12. **Supporting articles instead of new buyer's guides** (owner, Dec 5; replaces rule 0.8's
   daily guide until the owner says otherwise). Each run writes **3 supporting articles**
   (question, how-to, cost or X-vs-Y pages) for **one winter buyer's guide that has Bing
   demand but is not getting traffic**, instead of a new buyer's guide:
   - **Season (owner, Dec 5, later):** no hard rule. Prefer winter guides; all-season
     (evergreen) guides are allowed too, e.g. kitchen, bedding, home-network guides. Summer-only
     niches still wait.
   - **Pick the guide:** winter buyer's guides (rule 0.11), or all-season ones, outside the top 40 whose head term
     has Bing demand (`scripts/bing-keyword-volume.mjs "<tags[0]>"`, or the volumes in
     `content/semrush/keywords/bing-winter-best-queries-2026-12-05.csv`) but that earned few
     Bing clicks (GetPageStats, 4 weeks) and few Vercel visitors (30 days). Rank by demand
     divided by clicks; take the top one not worked in the last 7 days. Name it, its demand,
     clicks and visitors in the report.
   - **Pick the articles:** from Bing's related queries for its head term (GetRelatedKeywords:
     how / what / does / can / vs / cost / size questions, not "best X" variants) that no page
     answers yet, each with Bing demand. Follow `.claude/skills/daily-publish/SKILL.md` for the
     article format, `scripts/scaffold-article.mjs`, the length gate and wiring, and the top
     question/how-to/cost winners' layout (docs/thr-what-works-2026-12-01.md section 4).
   - **Link up to the guide:** each article links to the guide in its first 200 words, anchored
     on the guide's exact keyword (tags[0]), plus to its sibling articles and 1-2 related
     winter pages; add the three articles to the guide's related grid (the guide is outside
     the top 40, so it may be edited). Run `structure-check.mjs` on the guide afterwards.
   - Winner links (0.10) and positions 4-10 fixes stay as they are, unless rule 0.13 moves their budget.

13. **Learn every day: cut what does not work, multiply what does** (owner, Dec 17). Before any other
   work, run `node scripts/bing-learn.mjs` and read `docs/bing-learnings.md`:
   - The script rebuilds every change from git, measures it on Bing against the site trend, scores each tactic
     (MULTIPLY / KEEP / SLOW / CUT / WAIT) and ranks the page features Bing rewards here.
   - Set today's budget from the doc's "Today's budget" table, moving at most one step a day (+20% for MULTIPLY,
     −20% for SLOW, halve for CUT, hold for KEEP/WAIT; caps and floors are in the doc). Copy what the biggest
     movers had in common; drop what the fallers had.
   - Roll out feature learnings slowly: a 5-page test first (commit body line `Tactic: <name>`), then 10-20 pages a
     day only after the test scores MULTIPLY. Owner rules 0.1-0.12 still bind every test.
   - **Commit-message conventions the script reads** (keep them exactly): winner links start with `Winners:`;
     positions 4-10 fixes start with `Position fixes:`; supporting articles say `supporting` in the subject; any other
     experiment adds a body line `Tactic: <name>`. Commit each tactic separately so each change is measured.
   - Commit `docs/bing-learnings.md` and `content/experiments/*.json` with the run, add one dated journal line saying
     what changed in the budget and why, and put the scoreboard and budget in the report.

14. **Money articles only: 6 Amazon buyer's guides a day** (owner, Dec 22: "NOW START WRITING STRICTLY MONEY
   ARTICLES AND ONLY PRODUCTS FROM AMAZON FOR KEYWORD RESEARCH PULL FROM BING", "DAILY RUN ONLY DO THIS", "make it 6
   articles daily"). This replaces rules 0.8, 0.10, 0.12 and the budget part of 0.13 until the owner says otherwise.
   The daily run does ONLY this:
   - **Keyword research from Bing only.** Pull fresh Bing data (`node scripts/bing-report.mjs`) and Vercel traffic for
     the report, then find 6 "best X" product keywords with Bing demand (`node scripts/bing-keyword-volume.mjs "<X>"
     "best <X>"`; the head term or its "best" form must show Bing searches) that no page owns (no slug, no page with
     that keyword as tags[0]) and that are not a size/wattage/brand variant of an existing guide or a keyword another
     guide already lists in its tags (rule 0.4). Winter first (rule 0.11), all-season allowed, summer-only niches wait.
   - **Write 6 buyer's guides** per section 3 (`scripts/scaffold-roundup.mjs`, "Format to follow"), one subagent per
     guide, in parallel. **Products from Amazon only:** each product is found through the Amazon Creators API
     (SearchItems, `node scripts/amazon-search.mjs "<keywords>" 10`) and has a real ASIN; every spec is taken from that listing and attributed to it; `rating` and
     `reviewCount` stay empty (never invented); no "Tested" claims. The lead adds each product's ASIN to
     `src/data/product-asins.json` and its image (GetItems) to `src/data/product-images.json`.
   - **Wire each guide in** (section 4): cards from 3+ related pages outside the top 40, a row in `best-of.astro`,
     `priorityGuides` in `astro.config.mjs`, `npm run interlinks`.
   - Gates (section 5), merge to main, deploy READY, 200s, IndexNow. Commit each guide separately with the subject
     `Add daily Amazon guide: <slug>`.
   - **Seasonality: current season AND the next one** (owner, Dec 22: "also write based on seasonality and even write on
     the next upcoming season", "add all in daily routine"). Of the 6 guides, write **4 for the current season and 2 for
     the next season**, so next-season pages are indexed 6-10 weeks before their peak. Seasons by month:
     - Dec-Feb: current = winter (heating, heated apparel/bedding, outage power, snow and ice, winter car, fire/smoke
       safety, frozen pipes); next = spring (lawn and garden, seed starting, pressure washers, gutters, sump pumps and
       spring rain, spring cleaning, allergy season air purifiers, bikes).
     - Mar-May: current = spring; next = summer (grills, AC and fans, pools, outdoor living, mosquitoes, camping).
     - Jun-Aug: current = summer; next = fall (leaf blowers, gutter cleaning, chimney and firewood, furnace filters,
       weatherproofing, back to school).
     - Sep-Nov: current = fall; next = winter.
     Next-season guides still need Bing demand for the head term. This overrides rule 0.11's "summer niches wait" for the
     next season's 2 guides only. All-season guides may fill a current-season slot when no honest seasonal gap is left.
   - **Not in the daily run any more:** winner links, positions 4-10 fixes, supporting articles, format catch-up.
     `node scripts/bing-learn.mjs` may still be run read-only for the report (it scores new guides as `money_guide`).
   - Report: the 6 guides (slug, keyword, Bing demand, products with ASINs), Bing site totals vs the prior week, top 5
     Vercel pages, gates, merge commit, deploy state.

## 1. Pull 7 days of traffic from Vercel

Use the Vercel MCP tool `aggregate_pageviews` (load it with ToolSearch if needed):

```jsonc
{
  "projectId": "prj_leSCvblpX2i7PAQKRXt6nEuoJQYK",   // the-honest-reviewers
  "teamId": "team_pAoikpyeUpvHszE2JvWQKq7c",
  "by": ["requestPath"],
  "since": "<today minus 7 days>T00:00:00.000Z",
  "until": "<today>T00:00:00.000Z",
  "limit": 50
}
```

Save the result as `content/analytics/top-pages-<since>-to-<until>.csv` with the header
`Page,Visitors,Total` (visitors, pageviews), highest first, dropping the `Others` row
and `/`. That file is the record of what the run worked from — see
`content/analytics/README.md`.

If the Vercel call fails (auth, not found), stop and report it. Do not guess traffic
and do not fall back to an old CSV.

## 1b. Pull Bing data every day and double down on what works

About 98% of the site's search traffic comes from Bing-powered engines, so Bing decides
what we write next. Every run:

```bash
node scripts/bing-report.mjs
```

It reads the Bing Webmaster API key from the environment (`BING_WEBMASTER_API_KEY`, or `apikey`, the name it is saved under in this environment; never print or commit the key), pulls
query stats from the Bing Webmaster API, and writes
`content/analytics/bing-queries-<date>.csv` and `bing-summary-<date>.json` with:

- **working**: queries that got clicks (and the page they land on),
- **rising**: queries whose impressions grew since the previous period,
- **zeroClick**: queries ranking in the top 10 with impressions but no clicks,
- **gaps**: "best X" / review / vs queries with impressions and no matching page,
- **topNiches**: the niches scoring highest on clicks and impression growth.

Double down on what works:

1. **Gaps first.** If `gaps` has a buyer's-guide query (real Amazon products exist) in a
   niche from `topNiches`, add it to `content/semrush/seed-keywords.csv` as the first open
   row (`notes`: "From the Bing API, <date>: <impressions> impressions at position <x>")
   and write it today. Check slug and tags[0] are free first, as in section 2.
2. **Then the best Bing niche.** Otherwise, when choosing between open seed rows, prefer
   the one in the niche ranked highest in `topNiches` / `working`, ahead of Vercel order.
3. **Link from what works.** Link each of today's guides from the page that earns the most Bing
   clicks in that niche **outside the top 40** (a card in its related grid), so the new page
   inherits authority. Never add it to a top-40 page (rule 0.2).
4. **Report it.** Add a "Bing" line to the daily report: total impressions and clicks
   versus the previous period, taken from the script's "site totals" line (the daily
   GetRankAndTrafficStats sums for the last 7 days vs the 7 before; the weekly query table
   lags and only counts listed queries, so never report its totals as the site's), the top 3 working queries, the top rising query, and any
   zero-click queries in the top 5 positions (list these for the owner; do not edit
   existing pages' titles without being asked).

Commit the two Bing files with the day's guide. If the script exits 2 (no key) or 3
(API error), say so in the report and carry on with Vercel traffic and the seed list.

## 2. Pick the niche and the guide

**Seasons first.** Each seed row has a `season` (winter, winter-holidays, fall-winter,
spring-summer, summer, fall or all). Capitalize on what is in season: from November to
February write winter rows first (heating, water heaters, frozen pipes, snow, outages,
car batteries), then all-season rows; hold summer and spring-summer rows (grills, AC,
pressure washers) until about six weeks before their season (March to April for summer)
and skip them otherwise. Rotate by month: fall rows in August to October, spring-summer
from February. Seasonal pages need lead time to rank, so write them before the peak.
When the Vercel or Bing data shows a seasonal page rising (for example best-gas-water-heater
climbing since September), treat its niche as in season and add more guides in it.

**Seed keywords first.** `content/semrush/seed-keywords.csv` holds Semrush-researched
"best X" gaps (cluster volume, KD, notes), ranked by priority. Take the
highest-priority row with `status` = `open` whose niche is getting traffic this
week (generators/outage power, cordless tools, and so on). Re-check that the slug and
the primary keyword are still free (`ls src/pages`, `grep -rlF '"<keyword>"' src/pages`),
read the row's `notes`, and confirm at least 5 real products are sold on Amazon. If
so, it is one of today's guides: use the primary keyword as `tags[0]` and work the
`top_variants` into H2s and FAQs. If the row has a `keyword_file` (a full Semrush export
for that guide), read it: use its highest-volume variants for H2s and its question
keywords (what/how/is/are/do/can...) for the FAQ, and stay inside the row's `notes`
so sibling pages are not cannibalised. In the same commit as the guide, set the row's
`status` to `done <date>`. If the row fails a check, set `status` to
`skipped: <reason>` and try the next row. When fewer than 8 open rows are left,
refill the list from `content/semrush/keywords/` (see its README): mine the `niche-*.csv`
exports for commercial "best X" keywords (volume 500+, KD under 40) that no page owns,
add them as new open rows with `keyword_file` pointing at the niche export, and commit.
Only when no open row fits and the exports have no gap left, fall back to
the traffic-gap method below.

1. Take the top pages in order. For each, its niche is the product category it is
   about (`/best-solar-power-bank` → solar / outage power; `/how-to-get-oil-out-of-concrete`
   → oil on concrete; `/milwaukee-vs-dewalt` → cordless tools).
2. For the highest-traffic niche, list Amazon products a reader of that page would buy
   next that the site does **not** already have a roundup for. Check
   `ls src/pages/ | grep <keyword>` and `grep -ril "<keyword>" src/pages` for every
   candidate — a slug that exists, or a page whose first tag is the same keyword, is
   taken.
3. Also check the last few `content/semrush/*.md` batch notes and
   `git log --oneline -15` so you do not re-cover something written recently.
4. If the top niche has no honest gap left, move to the next niche down. Pick
   **one or two** guides (the highest-priority rows that pass the checks; when writing two, use
   two different niches where possible so one niche does not get near-duplicates). Prefer a real commercial query ("best X", "best X for Y") with an
   obvious Amazon category behind it.

## 3. Write it

Use the roundup scaffolder — the pillar format with a `PRODUCTS` array, QuickPicks and
product cards:

```bash
node scripts/scaffold-roundup.mjs <scratchpad>/spec.json
```

Read `scripts/scaffold-roundup.mjs` and one recent roundup it produced (for example
`src/pages/best-concrete-degreaser.astro`) for the exact spec fields; they are the
article spec from `.claude/skills/daily-publish/SKILL.md` plus `products` and
`picksAfter`. Each product needs `id, name, category, badge, rating, reviewCount,
description, pros, cons, bottomLine, amazonUrl`.

### Format to follow: the pages that hold their rankings

Model every guide on `src/pages/best-vinyl-plank-flooring.astro`,
`src/pages/best-gas-water-heater.astro` and `src/pages/how-to-get-oil-out-of-concrete.astro`.
These are the site's best-ranking pages and they hold position. **Read at least one of
them before writing.** What they do that generic roundups don't:

- **Every H2 answers its own search query.** Sections are the questions people search
  next to the main keyword: "X vs Y", "Is X waterproof?", "How to install X", "How to
  clean X", "What size X do I need", "Why X fails and how to delay it". The heading
  states the answer: "Wear Layer: The Only Durability Number That Matters",
  "Is Vinyl Plank Waterproof? Yes, With One Caveat", "Fresh Spills: The First 30 Minutes".
- **H3 subsections inside most H2s.** 2-5 per section: one per type ("SPC", "WPC",
  "How to Choose"), per household size ("One to Two People", "Five or More"), or per
  step ("Step 1: Blot, Never Wipe"). Use `{ "type": "h3" }` blocks. A section that is
  just four paragraphs with no H3s is the old format, so don't write it that way.
- **One explainer before the picks when the buyer needs it to choose.** The gas water
  heater page puts "First Hour Rating" and venting types before the rankings
  (`picksAfter: 2`); vinyl plank puts picks first (`picksAfter: 0`) and a comparison
  table straight after. Pick whichever order lets the reader understand the ranking.
- **A comparison table of the picks** (Product / Type / Key spec / Best for) as a
  `table` block at the end of the section just before the picks, so the reader sees all the picks at a
  glance.
- **7 products where the category supports 7 real ones** (5 minimum). Each gets **5
  pros, 3 cons** and a **200-235 word description**: who it is for, the one spec
  that matters and why, the real trade-off, and when to buy something else.
- **Title pattern:** `<N> Best <Product> in <year>: <specific hook>` (see rule 0.5), e.g.
  "7 Best Solar Power Banks and Chargers in 2026: The Honest List", "7 Best Indoor Heaters
  for Power Outages in 2026: Safe Picks". Our daily guides have **no lab data**, so never
  write "Tested" or "Tested & Ranked". The description and the hero paragraph lead with the
  one truth the buyer gets wrong (rule 0.5).
- **FAQ is 6-7 real People-Also-Ask questions**, each answer 50-70 words, the first
  one always "What is the best <product>?". **Mistakes: 4-5**, each named after
  the behaviour ("Shopping by Gallons Instead of First Hour Rating").
- **About 2,750-2,900 words of body prose**, the same as those pages.

Rules (same house rules as `daily-publish`):

- `published` is today. Section, voice and title pattern follow the cluster's pillar.
- **2,500 words of body prose is a hard gate.** Product frontmatter does not count, so
  write 8-9 body sections of real paragraphs, 7 FAQ answers, 5 mistakes. Aim 2,800.
- **Real products only.** 5-8 products that actually exist and sell on Amazon today.
  Never invent a product, price, spec or test result. Where there is no lab data, say
  "rated for", "the label specifies", "owners commonly report".
- `amazonUrl`: use the tagged search format the other roundups use until an exact
  ASIN is matched (copy it from an existing roundup).

### Writing two guides

The two guides are the Bing guide and the Vercel guide (rule 0.8). Pick both first, then write them in parallel: one subagent per guide, each
given its seed row, keyword file, the "Format to follow" rules above and
`content/semrush/seed-keywords.csv` notes, and told to create only its own spec and page,
verify every product on Amazon (Amazon Creators API in the environment) and not to build,
commit or push. The lead then checks each page (word count, format audit, products,
claims), adds ASINs and images, wires them in, runs the gates and the build once,
and commits each guide as its own commit before one merge to `main`.

## 4. Wire it in

- Link it from **at least 3 related pages outside the top 40** (rule 0.9), starting with the
  **closest related page outside the top 40** (one sentence + link in the
  body, or a card in its related block, or a `MANUAL_LINKS` entry in
  `scripts/build-interlinks.mjs`) and from the cluster pillar's cluster grid if the pillar is
  outside the top 40. Never edit a top-40 page (rule 0.2).
- The guide links to the pillar, the top-traffic page and at least one more sibling.
- Add a row to the matching category in `src/pages/best-of.astro`.
- Add the slug to `priorityGuides` in `astro.config.mjs`.
- Run `npm run interlinks`; fix false pairings via `scripts/link-blocklist.json`.

## 5. Gates

```bash
npm run validate:all
```

```bash
npm run build
```

Fix until both pass. Never weaken a validator. If the guide cannot reach 2,500 honest
words, pick a different product category.

Then `npm run images:status`; if credentials exist run `npm run images:fetch:all` and
`npm run images:review`. That fetch touches products across the **whole site**, so:

- Commit matches for **today's products only**. Restore everything else
  (`git checkout -- src/data/product-asins.json src/data/product-images.json scripts/product-image-asins.json scripts/all-products-match-report.json`)
  and re-add just today's ids to the two `src/data` files.
- Check each of today's matched Amazon titles names the **exact model** in the guide.
  The matcher happily returns a sibling model (TT20 for TC20, HL 5-X for HL-X), a
  newer variant (EDC27 UHi for EDC27) or an accessory (a charging cable). Drop any
  of those; a tagged search for the right product beats a confident wrong link.

If there are no credentials, skip it and say so.

## 6. Record and publish

Append a short note to `content/semrush/daily-amazon-guides.md` (create it if missing):
date, slug, primary keyword, the top-traffic page and its 7-day visitors that chose it.

```bash
git add -A
git commit -m "Add daily Amazon guide: <slug>"   # + the standard trailers
git push origin HEAD:main
```

Straight to `main` — that is this site's configured workflow; Vercel deploys and
`postbuild` submits IndexNow. Retry the push on network errors only (2s, 4s, 8s, 16s).
If `main` moved, `git pull --rebase origin main`, re-run the gates, then push.

## 7. Report

The 7-day top 5 pages with visitors, the niche chosen and why, the slug published,
gate results, and anything skipped. Never push a guide that failed a gate.

## Guardrails

- **One guide per run** (owner, Dec 4). Never more than one unless the owner asks. Each must be a distinct product category with its own
  primary keyword; never split one topic into near-duplicate pages to hit the number.
- Never edit an existing article except to add links to the new guide, and never edit a
  top-40 page at all (rule 0.2).
- If today's guides already exist on `main` (the task fired twice), stop and report.

## 8. Daily format catch-up (after the guide is live)

`content/format-queue.json` lists existing pages that do not yet match the
best-ranking format, highest traffic first. Each daily run, after the new guide is
published:

1. Take the first **20** slugs from the queue **that are not in the top 40** (rule 0.2;
   leave top-40 slugs in the queue untouched). Split them into two lists of 10 and
   give each to a subagent with `.claude/skills/daily-amazon-guide/restructure-brief.md`
   as its instructions (files are disjoint, so they can run in parallel; they must not
   build, commit or push).
2. When both report back, check `git diff --numstat` (changes should be almost all
   additions), run `npm run validate:all` and the build, then commit, merge to `main`
   and confirm the deploy, exactly as for the guide.
3. Remove the finished slugs from `content/format-queue.json` in the same commit.
   If a page could not be fixed, leave it at the end of the queue and say why in the
   report.
4. Include "format catch-up: N pages done, M left in queue" in the daily report.
