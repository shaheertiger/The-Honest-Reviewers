#!/usr/bin/env node
// Daily learning loop: measure what each change did on Bing, score each tactic,
// learn which page features Bing rewards, and write docs/bing-learnings.md.
//
//   node scripts/bing-learn.mjs            # full run, writes docs + content/experiments/*.json
//
// Changes are rebuilt from git history every run (no manual log to forget), using the
// commit-message conventions in .claude/skills/daily-amazon-guide/SKILL.md rule 0.13:
//   "Winners: ..."            -> winner_links   (targets = pages that gained in-paragraph links)
//   "Position fixes: ..."     -> position_fix   (targets = pages whose title/description/FAQ changed)
//   "Add ... supporting ..."  -> supporting     (targets = the guide each new article links up to)
//   any commit body line "Tactic: <name>" overrides the tactic (for new experiments).
// Reads the Bing key from BING_WEBMASTER_API_KEY or apikey. Never prints it.

import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const KEY = (process.env.BING_WEBMASTER_API_KEY || process.env.apikey || '').trim();
const SITE = 'https://www.thehonestreviewers.com/';
const SINCE = 'b0525c7'; // repo re-import (Dec 6, 2026); history before it is not in git
const DAY = 864e5;
const PAGES = 'src/pages';
if (!KEY) { console.log('[learn] no Bing key: skipping'); process.exit(0); }

async function api(method, params = {}) {
  const q = new URLSearchParams({ siteUrl: SITE, ...params, apikey: KEY });
  const r = await fetch(`https://ssl.bing.com/webmaster/api.svc/json/${method}?${q}`);
  try { return JSON.parse(await r.text()).d || []; } catch { return []; }
}
const dt = (s) => Number(String(s).match(/\d+/)[0]);
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const median = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const pct = (x) => (x == null ? '–' : `${x >= 0 ? '+' : ''}${Math.round(x * 100)}%`);
const sh = (c) => execSync(c, { encoding: 'utf8', maxBuffer: 1 << 28 });
const frozen = new Set(JSON.parse(fs.readFileSync('scripts/frozen-pages.json', 'utf8')).pages);

// ---------- 1. changes from git ----------
function tacticOf(subject, body) {
  const o = body.match(/^Tactic:\s*([a-z0-9_-]+)/im); if (o) return o[1];
  if (/^Winners\b/i.test(subject)) return 'winner_links';
  if (/position/i.test(subject) && /fix/i.test(subject)) return 'position_fix';
  if (/^Add daily Amazon guide/i.test(subject)) return 'money_guide'; // new buyer's guides (owner, Dec 22)
  if (/^WIP/i.test(subject)) return 'supporting'; // drafts commit the new files; only new files count for this tactic
  if (/supporting/i.test(subject)) return 'supporting';
  return null;
}
function changes() {
  const log = sh(`git log ${SINCE}..HEAD --reverse --format=%H%x09%ct%x09%s%x1f%b%x1e -- ${PAGES}`);
  const out = [];
  for (const rec of log.split('\x1e')) {
    const [head, body = ''] = rec.trim().split('\x1f'); if (!head) continue;
    const [sha, ct, subject] = head.split('\t');
    const tactic = tacticOf(subject, body); if (!tactic) continue;
    const date = iso(Number(ct) * 1000);
    const diff = sh(`git show ${sha} --format= --unified=0 -- ${PAGES}`);
    const targets = new Map(); let file = null; let added = false;
    for (const l of diff.split('\n')) {
      if (l.startsWith('diff --git')) { file = null; added = false; continue; }
      if (l.startsWith('new file mode')) { added = true; continue; }
      if (l.startsWith('+++ b/')) { file = l.slice(6).replace(/^src\/pages\//, '').replace(/\.astro$/, ''); continue; }
      if (!file || !l.startsWith('+')) continue;
      if (tactic === 'winner_links' || tactic === 'links') {
        for (const m of l.matchAll(/href="\/([a-z0-9-]+)\/"/g)) targets.set(m[1], (targets.get(m[1]) || 0) + 1);
      } else if (tactic === 'supporting') {
        if (added) { const m = l.match(/^\+\s+link:\s*["']\/([a-z0-9-]+)\/["'],/); if (m) targets.set(m[1], (targets.get(m[1]) || 0) + 1); }
      } else if (/const (title|description)\s*=|"@type": "Question"|<h1/.test(l)) {
        targets.set(file, (targets.get(file) || 0) + 1);
      }
    }
    if (tactic === 'winner_links') for (const [t, n] of targets) if (n < 3) targets.delete(t); // ignore incidental links
    for (const [t, n] of targets) out.push({ date, sha: sha.slice(0, 7), tactic, page: t, weight: n, subject: subject.slice(0, 90) });
  }
  return out;
}

// ---------- 2. Bing weekly page stats ----------
const rows = await api('GetPageStats');
const weeks = [...new Set(rows.map((r) => dt(r.Date)))].sort((a, b) => a - b);
const byPage = new Map(); const site = new Map();
for (const r of rows) {
  const p = r.Query.replace(/^https?:\/\/[^/]+\//, '').replace(/\/$/, '') || 'index';
  const w = dt(r.Date);
  const m = byPage.get(p) || new Map(); byPage.set(p, m);
  const a = m.get(w) || { i: 0, c: 0, pw: 0 }; a.i += r.Impressions; a.c += r.Clicks; a.pw += r.AvgImpressionPosition * r.Impressions; m.set(w, a);
  const s = site.get(w) || { i: 0, c: 0 }; s.i += r.Impressions; s.c += r.Clicks; site.set(w, s);
}
const lastWeek = weeks.at(-1);
function windowSum(m, from, to) { const a = { i: 0, c: 0, pw: 0, n: 0 }; for (const w of weeks) if (w >= from && w < to) { const x = m.get(w); a.n++; if (x) { a.i += x.i; a.c += x.c; a.pw += x.pw || 0; } } return a; }

// Bing shows changes with a lag; count a week as "after" only once it starts 7+ days after the change.
function measure(ch) {
  const t = Date.parse(ch.date);
  const m = byPage.get(ch.page) || new Map();
  const base = windowSum(m, t - 28 * DAY, t); const after = windowSum(m, t + 7 * DAY, Infinity);
  const sBase = windowSum(site, t - 28 * DAY, t); const sAfter = windowSum(site, t + 7 * DAY, Infinity);
  const r = { ...ch, baseWeeks: base.n, afterWeeks: after.n, baseClicksWk: base.n ? base.c / base.n : 0, baseImprWk: base.n ? base.i / base.n : 0 };
  if (after.n < 1 || base.n < 2) return { ...r, status: 'too_early' };
  const per = (a, k) => a[k] / a.n;
  const siteC = per(sAfter, 'c') / per(sBase, 'c'); const siteI = per(sAfter, 'i') / per(sBase, 'i');
  r.afterClicksWk = per(after, 'c'); r.afterImprWk = per(after, 'i');
  r.clickLift = (r.afterClicksWk + 1) / (r.baseClicksWk + 1) / siteC - 1; // +1 smooths pages with ~0 clicks
  r.imprLift = (r.afterImprWk + 10) / (r.baseImprWk + 10) / siteI - 1;
  r.posBefore = base.i ? base.pw / base.i : null; r.posAfter = after.i ? after.pw / after.i : null;
  r.status = after.n >= 2 ? 'measured' : 'early_read';
  return r;
}

const all = changes().map(measure);
const tactics = {};
for (const r of all) {
  const t = tactics[r.tactic] ||= { changes: 0, measured: 0, early: 0, tooEarly: 0, click: [], impr: [], posGain: [] };
  t.changes++;
  if (r.status === 'too_early') { t.tooEarly++; continue; }
  if (r.status === 'early_read') t.early++; else t.measured++;
  t.click.push(r.clickLift); t.impr.push(r.imprLift);
  if (r.posBefore && r.posAfter) t.posGain.push(r.posBefore - r.posAfter);
}
function verdict(t) {
  const n = t.click.length; const mc = median(t.click); const mi = median(t.impr);
  if (t.measured < 5) return { call: 'WAIT', why: `only ${t.measured} fully measured (need 5 with 2+ weeks after)` };
  const won = t.click.filter((x) => x > 0.1).length / n;
  if (mc >= 0.15 && won >= 0.5) return { call: 'MULTIPLY', why: `median click lift ${pct(mc)} vs site, ${Math.round(won * 100)}% of pages up` };
  if (mc <= -0.1 || (mc < 0.05 && mi < 0)) return { call: 'CUT', why: `median click lift ${pct(mc)}, impressions ${pct(mi)}` };
  if (mc < 0.05) return { call: 'SLOW', why: `median click lift ${pct(mc)}: not paying yet` };
  return { call: 'KEEP', why: `median click lift ${pct(mc)}` };
}

// ---------- 3. what Bing likes: page features vs performance ----------
const hrefRe = /href="\/([a-z0-9-]+)\/"/g;
const files = fs.readdirSync(PAGES).filter((f) => f.endsWith('.astro'));
const feat = new Map(); const inLinks = new Map(); const inPara = new Map();
for (const f of files) {
  const slug = f.slice(0, -6); const s = fs.readFileSync(path.join(PAGES, f), 'utf8');
  const title = (s.match(/const title\s*=\s*["'`](.+?)["'`];/) || [])[1] || '';
  const body = s.slice(s.indexOf('<article') > 0 ? s.indexOf('<article') : 0);
  const words = body.replace(/<[^>]+>/g, ' ').replace(/\{[^}]*\}/g, ' ').split(/\s+/).filter((w) => /[a-z]/i.test(w)).length;
  feat.set(slug, {
    words, titleLen: title.length, titleTested: /tested/i.test(title) ? 1 : 0, titleNumber: /^\d/.test(title) ? 1 : 0,
    titleYear: /20\d\d/.test(title) ? 1 : 0, faqs: (s.match(/"@type":\s*"Question"/g) || []).length,
    h2: (s.match(/<h2/g) || []).length, tables: (s.match(/<table/g) || []).length,
    question: /^(how|what|why|can|do|does|is|are|when|which|should)-/.test(slug) ? 1 : 0, vs: /-vs-/.test(slug) ? 1 : 0,
  });
  const seen = new Set(); const seenP = new Set();
  for (const m of s.matchAll(hrefRe)) if (m[1] !== slug) seen.add(m[1]);
  for (const p of s.matchAll(/<p[ >][\s\S]*?<\/p>/g)) for (const m of p[0].matchAll(hrefRe)) if (m[1] !== slug) seenP.add(m[1]);
  for (const t of seen) inLinks.set(t, (inLinks.get(t) || 0) + 1);
  for (const t of seenP) inPara.set(t, (inPara.get(t) || 0) + 1);
}
const perf = [];
for (const [p, m] of byPage) {
  if (!feat.has(p)) continue;
  const a = windowSum(m, lastWeek - 27 * DAY, Infinity); if (a.i < 100) continue;
  perf.push({ p, clicks: a.c, impr: a.i, ctr: a.c / a.i, pos: a.pw / a.i, ...feat.get(p), inLinks: inLinks.get(p) || 0, inPara: inPara.get(p) || 0 });
}
function spearman(xs, ys) {
  const rank = (v) => { const idx = v.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]); const r = Array(v.length); idx.forEach(([, i], k) => (r[i] = k)); return r; };
  const rx = rank(xs), ry = rank(ys); const n = xs.length; const mx = (n - 1) / 2;
  let num = 0, dx = 0, dy = 0; for (let i = 0; i < n; i++) { num += (rx[i] - mx) * (ry[i] - mx); dx += (rx[i] - mx) ** 2; dy += (ry[i] - mx) ** 2; }
  return num / Math.sqrt(dx * dy || 1);
}
const FEATS = { inPara: 'pages linking in-paragraph', inLinks: 'pages linking anywhere', words: 'body words', faqs: 'FAQ entries', h2: 'H2 sections', tables: 'tables', titleLen: 'title length', titleNumber: 'title starts with a number', titleYear: 'year in title', titleTested: '"Tested" in title', question: 'question/how-to slug', vs: 'vs slug' };
const likes = Object.entries(FEATS).map(([k, label]) => {
  const xs = perf.map((r) => r[k]);
  return { k, label, clicks: spearman(xs, perf.map((r) => r.clicks)), ctr: spearman(xs, perf.map((r) => r.ctr)), pos: -spearman(xs, perf.map((r) => r.pos)) };
}).sort((a, b) => b.clicks - a.clicks);

// ---------- 4. write outputs ----------
const today = iso(Date.now());
fs.mkdirSync('content/experiments', { recursive: true });
const score = Object.fromEntries(Object.entries(tactics).map(([k, t]) => [k, { ...t, medianClickLift: median(t.click), medianImprLift: median(t.impr), medianPosGain: median(t.posGain), ...verdict(t), click: undefined, impr: undefined, posGain: undefined }]));
fs.writeFileSync('content/experiments/scoreboard.json', JSON.stringify({ generated: today, bingLatestWeek: iso(lastWeek), tactics: score, likes }, null, 1));
fs.writeFileSync('content/experiments/changes.json', JSON.stringify(all.map((r) => ({ ...r, clickLift: r.clickLift && +r.clickLift.toFixed(3), imprLift: r.imprLift && +r.imprLift.toFixed(3) })), null, 1));

const md = [];
md.push(`## Scoreboard (auto, ${today}; Bing weekly data through ${iso(lastWeek)})`, '',
  'Each change is compared with its page\'s 4 weeks before it, from the first Bing week that starts 7+ days after it, and divided by the site-wide trend over the same weeks. A lift of +0% means the page only moved with the site.', '',
  '| Tactic | Changes | Measured (2+ wks) | Early (1 wk) | Too early | Median click lift | Median impression lift | Median position gain | Call |', '|---|---|---|---|---|---|---|---|---|');
for (const [k, t] of Object.entries(score)) md.push(`| ${k} | ${t.changes} | ${t.measured} | ${t.early} | ${t.tooEarly} | ${pct(t.medianClickLift)} | ${pct(t.medianImprLift)} | ${t.medianPosGain == null ? '–' : t.medianPosGain.toFixed(1)} | **${t.call}**: ${t.why} |`);
const meas = all.filter((r) => r.status !== 'too_early').sort((a, b) => b.clickLift - a.clickLift);
md.push('', '### Biggest movers so far', '', '| Date | Tactic | Page | Clicks/wk before → after | Click lift vs site | Position |', '|---|---|---|---|---|---|');
for (const r of [...meas.slice(0, 8), ...meas.slice(-5)]) md.push(`| ${r.date} | ${r.tactic} | ${r.page} | ${r.baseClicksWk.toFixed(1)} → ${r.afterClicksWk.toFixed(1)} | ${pct(r.clickLift)} | ${r.posBefore ? r.posBefore.toFixed(1) : '–'} → ${r.posAfter ? r.posAfter.toFixed(1) : '–'} |`);
md.push('', `## What Bing likes on this site (auto, ${perf.length} pages with 100+ impressions in the last 4 weeks)`, '',
  'Rank correlation (−1 to +1) of each page feature with clicks, CTR and position (+ = better). Above +0.2 is a real signal on this sample; under ±0.1 is noise. Correlation is not proof: test before rolling a feature out site-wide.', '',
  '| Feature | Clicks | CTR | Position |', '|---|---|---|---|');
for (const l of likes) md.push(`| ${l.label} | ${l.clicks.toFixed(2)} | ${l.ctr.toFixed(2)} | ${l.pos.toFixed(2)} |`);
const AUTO0 = '<!-- AUTO:START -->', AUTO1 = '<!-- AUTO:END -->';
const docPath = 'docs/bing-learnings.md';
let doc = fs.existsSync(docPath) ? fs.readFileSync(docPath, 'utf8') : `# Bing learnings\n\n${AUTO0}\n${AUTO1}\n`;
doc = doc.slice(0, doc.indexOf(AUTO0) + AUTO0.length) + '\n' + md.join('\n') + '\n' + doc.slice(doc.indexOf(AUTO1));
fs.writeFileSync(docPath, doc);
console.log(`[learn] ${all.length} changes; Bing through ${iso(lastWeek)}`);
for (const [k, t] of Object.entries(score)) console.log(`[learn] ${k}: ${t.call} (${t.why}); median click ${pct(t.medianClickLift)}, impr ${pct(t.medianImprLift)}`);
console.log('[learn] Bing likes (clicks corr): ' + likes.slice(0, 5).map((l) => `${l.label} ${l.clicks.toFixed(2)}`).join('; '));
