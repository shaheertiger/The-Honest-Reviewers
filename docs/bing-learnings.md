# Bing learnings: cut what does not work, multiply what does

Owner instruction (Dec 17, 2026): every daily run learns what Bing rewards on this site and applies it across the
site slowly. This file is the memory of that loop. The section between the AUTO markers is rewritten every run by
`node scripts/bing-learn.mjs`; everything outside it is written by hand and kept.

## How the loop works (every daily run, before any other work)

1. `node scripts/bing-learn.mjs` rebuilds every change since Dec 6 from git (by commit-message convention, see
   SKILL.md rule 0.13), measures each one against its page's previous 4 weeks on Bing, divides by the site-wide trend,
   and scores each tactic: **MULTIPLY**, **KEEP**, **SLOW**, **CUT** or **WAIT** (fewer than 5 changes with 2+ Bing
   weeks after them). It also ranks page features by how strongly they go with clicks, CTR and position.
2. Read the scoreboard and set today's effort from yesterday's budget (below), moving **at most one step per day**:
   - MULTIPLY: +20% (winner links +10, fixes +1, articles +1), up to the caps.
   - KEEP or WAIT: hold.
   - SLOW: −20%.
   - CUT: halve; after 3 CUT runs in a row, stop the tactic and say so in the report.
   Caps: 80 winner links, 6 fixes, 5 articles a day. Floors: 20 links, 1 fix, 0 articles.
3. Feature learnings roll out the same slow way. A feature at +0.2 or more becomes a **test** on 5 pages (commit body
   line `Tactic: <name>`). When the test scores MULTIPLY it rolls out at 10-20 pages a day; SLOW or CUT stops it.
   Correlation alone is never enough to change the whole site, and no test may break an owner rule (frozen top 40,
   14-day title rule, no untrue testing claims).
4. Inside each tactic, copy the details of the biggest movers (anchor wording, host type, fix type) and drop the details
   of the pages that fell.
5. Log today's decisions in the journal below (one dated line), and put the scoreboard and any budget change in the
   report.

## Today's budget

| Tactic | Budget | Since |
|---|---|---|
| money_guide | 6 Amazon buyer's guides a day (owner, Dec 22: money articles only) | Dec 22 |
| winner_links | stopped by owner (daily run does money articles only) | Dec 22 |
| position_fix | stopped by owner | Dec 22 |
| supporting | stopped by owner | Dec 22 |
| title_year (test) | 4 pages already changed; still measured, no new pages | Dec 18 |

## Journal

- **Dec 17**: loop set up. Bing weekly page data runs to Dec 11, so none of the 257 changes since Dec 6 has 2 weeks
  of Bing data after it yet; first tactic verdicts are expected around Dec 20-25. All tactics hold. What Bing likes
  already: inbound in-paragraph links go with clicks far more than anything else (+0.70), which backs winner links as
  the main tactic. Year in title (+0.36 CTR) and a leading number (+0.34 CTR) go with higher CTR; 60 best- guides lack
  a year, so queue a 5-page `title_year` test (non-frozen guides at positions 4-10, titles untouched for 14+ days).
  Long bodies and question slugs go with fewer clicks per page; question articles stay as support for guides (judged
  by the guide's lift), not as click earners themselves.
- **Dec 18**: Bing data still ends Dec 15 (pages: week of Dec 11), so every tactic is still WAIT and the budget holds:
  53 winner links (8 winners), 4 positions fixes, 3 supporting articles (best-solar-generator). Started the `title_year` test
  on the only 4 eligible pages (best- guides with Bing impressions, no year, title untouched 14+ days); only the title
  changed so the result is clean. In-paragraph inbound links stay the strongest signal (+0.71 with clicks).
- **Dec 19**: Bing page data still ends with the week of Dec 11 (site totals reach Dec 17: about 190 clicks/day,
  flat), so every tactic stays WAIT and the budget holds. Early read from Vercel (not used for calls yet, one week
  only): winners linked Dec 13-14 rose, ice melt 34 -> 84 visitors, natural gas generator 68 -> 108, dual fuel
  inverter 47 -> 73, while site visitors fell 6%; Dec 15 winners were mixed (solar power bank and garage floor epoxy
  up, generac cost and oil-out-of-concrete down). "best ceiling paint" (linked Dec 15) reached 10 Bing clicks in the
  newest query week. Today: 42 winner links to 6 winter pages (copying the winter outage/heating pattern of the
  risers), 3 positions fixes (buzz cut, exterior wall sealer, leaf vacuum), 3 articles for best-air-mattress
  (no winter guide with demand was left unworked this week) plus 10 paragraph links to that guide.

- **Dec 20**: Bing page data still ends with the week of Dec 11 (site totals reach Dec 18: 1,267 clicks, -9% week on
  week, about 180-190/day), so every tactic stays WAIT and the budget holds. Vercel week Dec 13-19: natural gas
  generator kept rising (67 -> 110 visitors) and ice melt held at 83, both linked Dec 14, which again backs links to
  winter outage/heating winners. Many winners' close cluster pages already link them in-paragraph, so today's hosts
  came from pages that mention the topic in the body without linking (saturation check now counts only in-paragraph
  links). Today: 49 winner links to 6 pages (ryobi snow blower, caulk for exterior windows, natural gas generator,
  ice melt, refrigerator reliability, mini split), 4 positions fixes without title changes (propane tank sizes,
  watts to amps, window sill, mini split), 3 articles for best-electric-space-heater (winter) plus 9 paragraph links
  to that guide.

- **Dec 21**: Bing page data now runs through the week of Dec 18, so early partial reads exist but no change has 2
  full weeks after it, so every tactic stays WAIT and the budget holds. Partial medians (page vs its 4 prior weeks,
  site-trend adjusted): position fixes +18% clicks (+101% impressions), winner links +4%, supporting -6%. If the
  position-fix lead holds once measured it is the first MULTIPLY candidate. Site clicks Dec 13-19: 1,222 (-11%).
  Today: 48 winner links to 6 winter/all-season pages (EGO snow blower, where to buy kerosene, dual fuel generator
  reviews, outdoor faucet freeze protection, lamp oil, heat pump dryers), 4 positions fixes without title changes
  (where to buy kerosene, lamp oil, best snow blower, cordless snow shovel), 3 brand articles for
  best-humidifier-for-bedroom (Levoit, Vicks, Canopy) plus 9 paragraph links to that guide.

- **Dec 22**: no new Bing page data (still through the week of Dec 18), so the partial reads are unchanged (position
  fixes +18% clicks, winner links +4%, supporting -6%) and every tactic stays WAIT; the budget holds. Site clicks for
  the full week Dec 14-20 fell to 1,182 (-13%), impressions -26%; Vercel visitors -10%. Winter outage pages keep rising
  (natural gas generator 74 -> 120 visitors). Today: 48 winner links to 6 pages (heated driveway mats, propane tank
  sizes, small shop vac, circuit breaker finder, travel power bank, laminate flooring), 4 positions fixes without
  title changes (CO detector beeping, water heater age, electric snow blower, indoor generator), 3 retailer articles
  for best-portable-generator (Harbor Freight, Home Depot, Lowe's generators) plus 8 paragraph links to that guide.
  Hosts whose best paragraph was a safety or CO warning were skipped rather than given a winner sentence.

- **Dec 22 (later)**: owner switched the daily run to money articles only: 6 Amazon buyer's guides a day, keywords
  from Bing demand, products only from Amazon (Creators API, real ASINs). Winner links, positions 4-10 fixes and
  supporting articles stop; the earlier changes stay measured. bing-learn.mjs now scores new guides as `money_guide`.

<!-- AUTO:START -->
## Scoreboard (auto, 2026-12-22; Bing weekly data through 2026-12-18)

Each change is compared with its page's 4 weeks before it, from the first Bing week that starts 7+ days after it, and divided by the site-wide trend over the same weeks. A lift of +0% means the page only moved with the site.

| Tactic | Changes | Measured (2+ wks) | Early (1 wk) | Too early | Median click lift | Median impression lift | Median position gain | Call |
|---|---|---|---|---|---|---|---|---|
| supporting | 164 | 0 | 148 | 16 | -6% | -15% | 0.2 | **WAIT**: only 0 fully measured (need 5 with 2+ weeks after) |
| winner_links | 90 | 0 | 30 | 60 | +4% | -13% | 0.2 | **WAIT**: only 0 fully measured (need 5 with 2+ weeks after) |
| position_fix | 47 | 0 | 10 | 37 | +18% | +101% | -0.2 | **WAIT**: only 0 fully measured (need 5 with 2+ weeks after) |
| title_year | 4 | 0 | 0 | 4 | – | – | – | **WAIT**: only 0 fully measured (need 5 with 2+ weeks after) |

### Biggest movers so far

| Date | Tactic | Page | Clicks/wk before → after | Click lift vs site | Position |
|---|---|---|---|---|---|
| 2026-12-06 | supporting | best-basement-waterproofing-systems | 1.8 → 7.0 | +281% | 6.7 → 5.0 |
| 2026-12-10 | position_fix | best-power-bank-for-travel | 2.8 → 7.0 | +180% | 4.4 → 4.0 |
| 2026-12-11 | winner_links | best-power-bank-for-travel | 2.8 → 7.0 | +180% | 4.4 → 4.0 |
| 2026-12-06 | supporting | best-laptop-power-bank | 1.8 → 3.0 | +91% | 5.6 → 4.0 |
| 2026-12-06 | supporting | best-ceiling-paint | 14.0 → 20.0 | +84% | 4.3 → 4.0 |
| 2026-12-06 | supporting | best-ceiling-paint | 14.0 → 20.0 | +84% | 4.3 → 4.0 |
| 2026-12-06 | supporting | best-ceiling-paint | 14.0 → 20.0 | +84% | 4.3 → 4.0 |
| 2026-12-06 | supporting | best-ceiling-paint | 14.0 → 20.0 | +84% | 4.3 → 4.0 |
| 2026-12-06 | supporting | best-exterior-wood-sealer | 7.3 → 0.0 | -84% | 5.0 → – |
| 2026-12-06 | supporting | best-self-propelled-lawn-mower | 12.8 → 0.0 | -90% | 4.8 → – |
| 2026-12-06 | supporting | best-gas-generator | 14.0 → 0.0 | -91% | 4.0 → – |
| 2026-12-07 | winner_links | best-gas-generator | 14.0 → 0.0 | -91% | 4.0 → – |
| 2026-12-08 | supporting | best-gas-generator | 14.0 → 0.0 | -91% | 4.0 → – |

## What Bing likes on this site (auto, 125 pages with 100+ impressions in the last 4 weeks)

Rank correlation (−1 to +1) of each page feature with clicks, CTR and position (+ = better). Above +0.2 is a real signal on this sample; under ±0.1 is noise. Correlation is not proof: test before rolling a feature out site-wide.

| Feature | Clicks | CTR | Position |
|---|---|---|---|
| pages linking in-paragraph | 0.67 | 0.06 | 0.23 |
| pages linking anywhere | 0.64 | 0.01 | 0.23 |
| title starts with a number | 0.15 | 0.36 | 0.16 |
| year in title | 0.13 | 0.34 | 0.06 |
| "Tested" in title | 0.11 | 0.18 | 0.05 |
| tables | -0.04 | 0.09 | 0.01 |
| H2 sections | -0.07 | -0.05 | -0.14 |
| FAQ entries | -0.21 | 0.01 | -0.16 |
| vs slug | -0.23 | 0.15 | -0.09 |
| title length | -0.23 | -0.08 | -0.19 |
| body words | -0.31 | -0.24 | -0.17 |
| question/how-to slug | -0.41 | -0.13 | -0.21 |
<!-- AUTO:END -->
