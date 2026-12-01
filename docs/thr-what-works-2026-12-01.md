# What works for The Honest Reviewers, measured (Dec 1, 2026)

The daily run reads this first. It measures thehonestreviewers.com (THR) **as it is live today**, not what its docs say:

- every page in its sitemap (1,081 URLs, 1,074 articles) fetched and parsed: title, description, H1, H2/H3, body words, tables, images, FAQ schema, every internal link (in-paragraph or block, anchor text) and how many other pages link to each page;
- joined with Bing Webmaster GetPageStats / GetQueryStats (4 weeks to Nov 27) and Vercel search visitors (Nov 1–Dec 1).

Raw table of the top 100 pages: `docs/thr-study/thr-top100-2026-12-01.csv`.

## 1. The scoreboard

- 4 weeks: **5,480 Bing clicks**. The **top 30 pages earn 61%** of them. 97% of THR's search visitors come from Bing-index engines (DuckDuckGo, Bing, Yahoo, Brave, Ecosia).
- Top pages (Bing clicks, 4 wks / Vercel search visitors, Nov):

| Page | Type | Bing clicks | Avg pos | Search visitors |
|---|---|---|---|---|
| best-home-generator-for-power-outages | best | 403 | 3.3 | 1,054 |
| milwaukee-vs-dewalt | vs | 196 | 3.0 | 546 |
| best-gas-water-heater | best | 184 | 4.6 | 488 |
| generac-generator-cost | cost | 159 | 5.4 | 534 |
| best-solar-power-bank | best | 158 | 3.7 | 974 |
| best-vinyl-plank-flooring | best | 148 | 4.0 | 348 |
| best-zero-turn-mower | best | 138 | 4.2 | 294 |
| best-garage-floor-epoxy | best | 136 | 4.4 | 260 |
| best-water-filtration-system-for-home | best | 132 | 2.6 | 683 |
| how-to-get-oil-out-of-concrete | how-to | 120 | 4.6 | 325 |

## 2. What actually separates winners from losers

### 2.1 Topic and age decide, not the template
Every THR page uses the same template (100% have "In This Guide", FAQ + FAQPage schema, Related, Bottom Line, More in…; median 14 H2s and ~40 H3s on winners *and* on zero-click pages). The template is the entry ticket, not the reason a page wins.

Share of pages with 5+ Bing clicks, by month published:

| Published | Pages | With 5+ clicks | Clicks/page |
|---|---|---|---|
| Mar–Aug 2026 | 235 | 23–80% | 5–38 |
| Sep 2026 | 291 | 5% | 1.8 |
| Oct 2026 | 328 | 5% | 0.9 |
| Nov 2026 | 212 | 4% | 1.6 |

The 831 pages mass-published Sep–Nov earn almost nothing so far. 25 of the top 30 were published by Aug. **Volume did not produce the wins; a smaller set of pages on head buying terms, given months and links, did.**

### 2.2 Among mature pages (published before Oct 1), winners vs zero-click

| Metric (median) | Winners (20+ clicks, n=63) | Zero clicks (n=399) |
|---|---|---|
| Body words | **4,403** | 2,849 |
| Pages linking to it | **20** | 13 |
| …of those, in-paragraph links | 7 | 5 |
| Images | 4 | 0 |
| Links out | 16 | 13 |
| Title / description length | 56 / 144 | 55 / 144 |
| H3s, tables, FAQs | 37, 1, 7 | 36, 1, 7 |

Page type of mature winners: 52 of 63 are "best X" roundups on a head term; mature zero-click pages are mostly "other"/question (171), "best" variants (106), vs (70) and how-to (52).

### 2.3 Inbound links track wins
Share of pages with 5+ Bing clicks by number of pages linking to them **inside paragraphs**: 0–2: 11% · 3–5: 9% · 6–10: 15% · 11–20: 24% · 21+: **35%**.
The #1 page has 69 linking pages (49 in paragraphs). Links pile onto pages that already win (the 2026-11-30 study saw best-solar-power-bank go from 2 to 16 linking pages).

### 2.4 Anchor text = the target's keyword, from many pages
Anchors pointing at the top pages are the exact query, repeated across pages:
- best-home-generator-for-power-outages: "best home generators for power outages" ×16, "7 best home generators for power outages" ×11
- milwaukee-vs-dewalt: "milwaukee vs dewalt" ×16
- best-gas-water-heater: "best gas water heaters" ×18
- how-to-get-oil-out-of-concrete: "getting oil out of concrete" ×10

### 2.5 Length: the top tier is long
Share with 5+ clicks by body words: under 3,000: 6% · 3,000–4,000: 7% · **4,000–5,500: 21%** · 5,500+: 16%. Long because they answer every follow-up question of a big topic, not because of padding.

## 3. Clicks come from the top 3

THR, all queries: position 1 = **27.8% CTR**, 2 = 9.4%, 3 = 4.4%, 4–5 = 1.3%, 6–10 = 0.9%.
Long-tail exact phrasings where THR is #1–2 have the best CTR: "best driveway sealer for asphalt" 24.8%, "best driveway sealer consumer reports" 41%, "best gas water heaters 2026" 36%. Head terms bring volume at 3–4% ("driveway sealer" 8,656 impressions, 3.3%). Leaks: "basement waterproofing" 6,720 impressions at 0.5%, "polymeric sand" 3,778 at 0.7%.

## 4. The page, exactly as the winners build it

**Title (median 54 chars, 44–64).** 80% start with a number, 93% have the year, 87% have a colon + hook. The exact query is in the first five words.
- `7 Best Home Generators for Power Outages in 2026: Tested`
- `Generac Generator Cost in 2026: $6,500–$13,000 Installed` (cost: the answer is the hook)
- `How to Get Oil Out of Concrete: What Actually Works in 2026`
- `What Temperature to Seal a Driveway: The Real Window`
- `Milwaukee vs DeWalt: Which Is Better in 2026?`

**Description (median 136 chars).** Numbers first ("Most homeowners pay $9,000-13,000 installed…, median about $11,200") or the one truth buyers get wrong ("The little solar panel on a power bank… adds a few percent a day").

**Lede.** 2–3 sentences: the counter-intuitive truth or the answer with a number, then what the page gives. No throat-clearing.

**H2 order (roundup):** In This Guide → 1. The N Best X in 2026 → 2. Buying guide: the one number that matters → 3. Types → 4. Sizing/"what size do I need" → 5–7. safety / setup / maintenance → Before You Buy → FAQ → Common Mistakes → Everything Else About {topic} → Related {topic} Guides → The Bottom Line → More in {category}.
**Cost:** at a glance → prices by model/size → what installation adds → what size → A vs B cost → long-term cost → how to lower your quote → FAQ → mistakes.
**How-to:** why it's hard → first 30 minutes → main method → other methods ranked by what works → products → how good can it get → prevention → FAQ → mistakes.
**Question:** the real answer/window → the confusing variable explained → regional/variant breakdown → edge cases → mistakes → FAQ.
**Vs:** overview → head-to-head table → the one deciding factor → by category → price → who wins.

Each H2 is numbered and states a claim in words searchers use ("…: The Only Capacity Number That Matters", "Is X Waterproof? Yes, With One Caveat").

**Schema:** Article + BreadcrumbList + FAQPage on every page, ItemList on roundups (83% of top 30), Organization + WebSite site-wide.

**Honesty note.** THR's winning ledes say "We tested 10+…". VaultForYou never copies testing claims: the equivalent is a true, specific method line ("checked on support.apple.com, iOS 26.1, Dec 1, 2026") plus numbers.

## 5. What VaultForYou does with this

1. **Pick topics by demand, then own them.** THR wins on a few head terms with Bing volume, not on page count. Our Bing volume sits in short device tasks (reset, restart, recovery mode, "iPhone unavailable", backups; JA 初期化, 強制再起動, バックアップ, icloud 料金). New pages go where Bing shows volume, next to a page that already gets clicks.
2. **Grow the winners into the 4,000-word "complete answer" page** with every follow-up question Bing shows for them (as numbered H2s and FAQs), before adding new thin siblings. (Our floor stays 1,200 words for single-question pages; the pages that win get deepened.)
3. **Concentrate links on winners.** Every winner should have 20+ linking pages, 10+ of them in-paragraph, anchored on its exact query. Every new page links up to its winner with that anchor in the first 200 words.
4. **Title formula:** exact query first + a number or the answer + a hook after the colon; year only on best/price/vs pages (owner rule, Nov 26). 50–62 chars.
5. **Description:** the answer or the one truth people get wrong, with a number, 120–155 chars, ending on a full sentence.
6. **Chase top-3 positions.** Pages at 4–10 with impressions get the CTR/answer rewrite and more inbound exact-anchor links before new pages are written.
7. **Expect lag.** THR's winners took 2–5 months. Judge a page at 4–8 weeks, not days; never rewrite the same page's title within 14 days.
