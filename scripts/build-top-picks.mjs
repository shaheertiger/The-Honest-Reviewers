#!/usr/bin/env node
// Builds src/data/top-picks.json: for every buyer's guide, its #1 product, and for
// every supporting article, the guide it belongs to. TopPick.astro and the mobile
// sticky bar use it so a reader on a question or how-to page can reach the guide's
// top pick on Amazon without first loading the guide.
//
//   node scripts/build-top-picks.mjs
//
// Runs as part of `npm run build`, so the picks always follow the guides. The #1
// pick is the first entry of the guide's PRODUCTS array (or PICKS, on the
// hand-written guides), which is also what QuickPicks puts first.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildClusters, loadPages } from './cluster-report.mjs';

const ROOT = join(import.meta.dirname, '..');
const PAGES_DIR = join(ROOT, 'src', 'pages');
const OUT = join(ROOT, 'src', 'data', 'top-picks.json');
const readJson = (f) => JSON.parse(readFileSync(join(ROOT, 'src', 'data', f), 'utf8'));
const ASINS = readJson('product-asins.json');
const QUARANTINE = readJson('asin-quarantine.json');
const SIMILAR = readJson('product-similar-asins.json');

// Guides whose #1 entry is a service or installed system rather than something a
// reader can buy, so there is no honest product link to offer.
const NOT_A_PRODUCT = new Set(['best-basement-waterproofing-systems']);

// Words too generic to show that an article and a guide share a topic.
const STOP = new Set(['best', 'reviews', 'review', 'vs', 'how', 'to', 'a', 'an', 'the', 'of', 'for',
  'and', 'or', 'in', 'on', 'can', 'you', 'do', 'does', 'is', 'are', 'what', 'when', 'why', 'which',
  'should', 'much', 'many', 'long', 'it', 'my', 'your', 'i', 'need', 'cost', 'size', 'guide', 'with']);
const tokens = (slug) => new Set(slug.split('-').filter((w) => !STOP.has(w)));
// Material words shared by too many unrelated guides to prove a match on their own
// (sealing-old-concrete is not about ice melt for concrete).
const BROAD = new Set(['concrete', 'floor', 'garage', 'sealer', 'sealers', 'wood', 'water', 'based',
  'paint', 'stain', 'oil', 'home', 'house', 'outdoor', 'exterior', 'interior']);

// The first {...} object after `const PRODUCTS = [` or `const PICKS = [`, found by
// brace depth so nested arrays (pros, cons) and braces inside strings are skipped.
function firstProductBlock(src) {
  const start = src.search(/const (PRODUCTS|PICKS)\s*(:[^=]*)?=\s*\[/);
  if (start === -1) return null;
  let i = src.indexOf('[', start) + 1;
  let depth = 0;
  let open = -1;
  let inStr = null;
  for (; i < src.length; i++) {
    const c = src[i];
    if (inStr) {
      if (c === '\\') i++;
      else if (c === inStr) inStr = null;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') inStr = c;
    else if (c === '{') {
      if (depth === 0) open = i;
      depth++;
    } else if (c === '}') {
      depth--;
      if (depth === 0) return src.slice(open, i + 1);
    } else if (c === ']' && depth === 0) return null;
  }
  return null;
}

// Top-level string field from an object literal, with bare or quoted keys.
function field(block, key) {
  const m = block.match(new RegExp(`(?:^|[\\s{,])"?${key}"?\\s*:\\s*("(?:[^"\\\\]|\\\\.)*")`, 'm'));
  return m ? JSON.parse(m[1]) : undefined;
}

function guideTitle(src) {
  const m = src.match(/const title =\s*\n?\s*"((?:[^"\\]|\\.)*)"/);
  if (!m) return undefined;
  // "7 Best Deck Sealants in 2026: Tested & Ranked" -> "7 Best Deck Sealants"
  return JSON.parse(`"${m[1]}"`)
    .split(':')[0]
    .replace(/\s*\(?(in )?20\d\d\)?/g, '')
    .trim();
}

const { ranked } = buildClusters();
const pillars = {};
const spokes = {};
const clusterOf = {};

for (const { pillar, spokes: list } of ranked) {
  for (const spoke of list) clusterOf[spoke] ??= pillar;
  const src = readFileSync(join(PAGES_DIR, `${pillar}.astro`), 'utf8');
  const block = firstProductBlock(src);
  if (!block) continue;
  const id = field(block, 'id');
  const name = field(block, 'name');
  if (!id || !name || NOT_A_PRODUCT.has(pillar)) continue;
  const amazonUrl = field(block, 'amazonUrl');
  // Only offer a pick that resolves to a real Amazon listing, never the tagged
  // search fallback: a search for a product name is a weak thing to put in front
  // of someone who has not seen the guide.
  const listed = (amazonUrl && amazonUrl.startsWith('http')) || (ASINS[id] && !QUARANTINE[id]) || SIMILAR[id]?.relation === 'exact';
  if (!listed) continue;
  pillars[pillar] = {
    id,
    name,
    badge: field(block, 'badge'),
    amazonUrl: amazonUrl && amazonUrl.startsWith('http') ? amazonUrl : undefined,
    guide: guideTitle(src),
  };
  for (const spoke of list) spokes[spoke] = pillar;
}

// Keep a spoke only when its guide has a pick and we are confident it belongs to
// that guide: either it names the guide in its sticky CTA (every scaffolded article
// does), or its slug shares a topic word with the guide's. The cluster report's
// fallback (the guide it links to most) is fine for counting spokes but too loose
// to put a product in front of a reader: it maps milwaukee-vs-dewalt to hookaroons.
const sources = new Map(loadPages().map((p) => [p.slug, p.source]));
for (const [spoke, pillar] of Object.entries(spokes)) {
  const cta = sources.get(spoke)?.match(/stickyCta=\{\{[\s\S]*?link:\s*"\/([a-z0-9-]+)\/"/);
  const explicit = cta && cta[1] === pillar;
  const g = tokens(pillar);
  const related = [...tokens(spoke)].some((w) => g.has(w) && !BROAD.has(w));
  // A single-product review should not carry a box selling a different product.
  const isReview = /-reviews?$/.test(spoke);
  if (!pillars[pillar] || isReview || !(explicit || related)) delete spokes[spoke];
}

// Owner rule (Dec 5, 2026): every question article carries an affiliate link for its
// category. (1) An article whose sticky CTA names a guide with a #1 pick gets that pick,
// even when the cluster report filed it under a different guide. (2) Any other question
// article gets a generic, tagged Amazon category search for its guide's keyword
// (TopPick.astro renders it). Frozen top-40 pages and single-product reviews are left out.
const FROZEN = new Set(JSON.parse(readFileSync(join(ROOT, 'scripts', 'frozen-pages.json'), 'utf8')).pages);
const SKIP = new Set(['index', 'best-of', '404', 'about', 'contact', 'privacy-policy', 'terms', 'affiliate-disclosure', 'home-improvement-ideas', 'how-we-test']);
const ctaGuide = (src) => src?.match(/stickyCta=\{\{[\s\S]*?link:\s*"\/(best-[a-z0-9-]+)\/"/)?.[1];
const guideKeyword = (slug) => {
  const src = sources.get(slug);
  const tag = src?.match(/tags[^\[]*\[\s*["']([^"']+)["']/)?.[1];
  return (tag || slug.replace(/^best-/, '').replace(/-/g, ' ')).replace(/^best\s+/, '').replace(/\s+reviews?$/, '');
};
// Hand-checked matches the slug rules miss or get loosely.
const MANUAL_GUIDE = {
  'dewalt-vs-makita': 'best-cordless-drills', 'milwaukee-vs-ryobi': 'best-cordless-drills',
  'joint-compound-vs-spackle': 'best-spackle', 'silane-vs-siloxane-sealers': 'best-penetrating-concrete-sealer',
  'how-to-winterize-outdoor-faucets': 'best-outdoor-faucet-cover', 'liquid-rubber-vs-drylok': 'best-basement-wall-sealer',
  'drylok-vs-flex-seal': 'best-basement-wall-sealer', 'sand-calculator': 'best-polymeric-sand',
  'concrete-driveway-cost': 'best-concrete-driveway-sealer-reviews', 'why-paver-sealer-turns-white': 'best-paver-sealer',
  // Frozen pages with no Amazon link at all (owner asked for these too, Dec 5 2026).
  'milwaukee-vs-dewalt': 'best-cordless-drills', 'how-to-remove-oil-stains-from-driveway': 'best-oil-stain-remover-for-concrete',
};
// Articles with no guide of ours: a generic category search only.
const MANUAL_KEYWORD = {
  'braun-type-5544-vs-series-7': 'electric shaver', 'buzz-cut-guide': 'hair clippers',
  'rust-converter-vs-rust-remover': 'rust converter', 'how-to-remove-moss-from-asphalt-driveway': 'moss killer',
};
const categories = {};
for (const [slug, src] of sources) {
  if (MANUAL_GUIDE[slug]) {
    const g = MANUAL_GUIDE[slug];
    if (pillars[g]) { spokes[slug] = g; continue; }
  }
  if (MANUAL_KEYWORD[slug]) { categories[slug] = { keyword: MANUAL_KEYWORD[slug] }; continue; }
  if (slug.startsWith('best-') || SKIP.has(slug) || FROZEN.has(slug) || spokes[slug]) continue;
  // A single-product review links a tagged Amazon search for the product it reviews,
  // never another product's box.
  if (/-reviews?$/.test(slug)) {
    const g = ctaGuide(src);
    categories[slug] = {
      keyword: slug.replace(/-reviews?$/, '').replace(/-/g, ' '),
      ...(g && sources.has(g) ? { guide: g, title: guideTitle(sources.get(g)) } : {}),
    };
    continue;
  }
  let guide = ctaGuide(src);
  // No sticky CTA: fall back to the cluster's guide when the slug shares a topic word with it.
  if (!guide && clusterOf[slug]) {
    const g = tokens(clusterOf[slug]);
    if ([...tokens(slug)].some((w) => g.has(w))) guide = clusterOf[slug];
  }
  if (!guide || !sources.has(guide)) continue;
  if (pillars[guide]) { spokes[slug] = guide; continue; }
  categories[slug] = { guide, keyword: guideKeyword(guide), title: guideTitle(sources.get(guide)) };
}

writeFileSync(OUT, JSON.stringify({ pillars, spokes, categories }, null, 2) + '\n');

// ---------------------------------------------------------------------------
// src/data/guide-links.json, for PlanTheJob.astro on every guide:
//   titles: every guide's short title (for "Also needed for this job" links)
//   questions: per guide, its supporting articles (same confidence rule as above,
//   single-product reviews included), sizing and cost questions first.
// ---------------------------------------------------------------------------
const LINKS_OUT = join(ROOT, 'src', 'data', 'guide-links.json');
const pageTitle = (src) => {
  const m = src?.match(/const title =\s*\n?\s*"((?:[^"\\]|\\.)*)"/);
  if (!m) return undefined;
  const t = JSON.parse(`"${m[1]}"`);
  // Keep the question or claim, drop the subtitle: "Is X Worth It? Who Should..." -> "Is X Worth It?"
  const q = t.indexOf('?');
  const head = q > 0 ? t.slice(0, q + 1) : t.split(':')[0];
  return head.replace(/\s*\((?:20\d\d[^)]*)\)/g, '').trim();
};
const priority = (slug) =>
  /^what-size|^how-much|-cost$|^how-many|calculator/.test(slug) ? 0
  : /^how-long|^how-often|^when-|^what-temperature/.test(slug) ? 1
  : /-vs-/.test(slug) ? 2
  : /^(can|do|does|is|are|should|will)-/.test(slug) ? 3
  : 4;
const titles = {};
const questions = {};
for (const { pillar, spokes: list } of ranked) {
  titles[pillar] = guideTitle(sources.get(pillar) ?? readFileSync(join(PAGES_DIR, `${pillar}.astro`), 'utf8'));
  const g = tokens(pillar);
  const keep = list.filter((spoke) => {
    const cta = sources.get(spoke)?.match(/stickyCta=\{\{[\s\S]*?link:\s*"\/([a-z0-9-]+)\/"/);
    return (cta && cta[1] === pillar) || [...tokens(spoke)].some((w) => g.has(w) && !BROAD.has(w));
  });
  const items = keep
    .map((slug) => ({ slug, title: pageTitle(sources.get(slug)) }))
    .filter((x) => x.title)
    .sort((a, b) => priority(a.slug) - priority(b.slug) || a.slug.localeCompare(b.slug));
  if (items.length) questions[pillar] = items;
}
// Frozen pages (scripts/frozen-pages.json: the owner's top 40) keep their "Before You
// Buy" box exactly as it was: their question list, and the labels of the guides it shows.
{
  const frozen = JSON.parse(readFileSync(join(import.meta.dirname, 'frozen-pages.json'), 'utf8')).pages;
  let prev = { titles: {}, questions: {} };
  try { prev = JSON.parse(readFileSync(LINKS_OUT, 'utf8')); } catch { /* first run */ }
  const related = JSON.parse(readFileSync(join(import.meta.dirname, '..', 'src', 'data', 'related-guides.json'), 'utf8'));
  for (const page of frozen) {
    if (prev.questions?.[page]) questions[page] = prev.questions[page];
    else delete questions[page];
    for (const guide of related[page] ?? []) {
      if (prev.titles?.[guide]) titles[guide] = prev.titles[guide];
    }
  }
}
writeFileSync(LINKS_OUT, JSON.stringify({ titles, questions }, null, 2) + '\n');
console.log(`[guide-links] ${Object.keys(questions).length} guides with supporting questions`);
console.log(`[top-picks] ${Object.keys(pillars).length} guides with a #1 pick, ${Object.keys(spokes).length} supporting pages mapped`);
