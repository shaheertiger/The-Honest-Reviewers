#!/usr/bin/env node
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';

const HOST = 'www.thehonestreviewers.com';
const SITE = `https://${HOST}`;
const KEY = process.env.INDEXNOW_KEY || '5b1fe331d1c7c76f34d0aec1619a649e';
const KEY_LOCATION = `${SITE}/${KEY}.txt`;
const ENDPOINT = 'https://api.indexnow.org/IndexNow';
const DIST = join(process.cwd(), 'dist');

// Set by the `postbuild` hook so this runs unattended after every `npm run build`.
// In that mode we only submit on real Vercel production deploys (never local/CI builds
// or preview deploys), and we never fail the build.
// The flag is how postbuild passes this, because `VAR=1 node ...` is not valid on
// Windows shells; the env var is still honoured for anything already using it.
const AUTO = process.argv.includes('--auto') || process.env.INDEXNOW_AUTO === '1';
const IS_VERCEL_PRODUCTION = process.env.VERCEL === '1' && process.env.VERCEL_ENV === 'production';

// `npm run indexnow -- --live` reads the sitemap already published on
// www.thehonestreviewers.com instead of the local `dist/`, so a manual run only
// ever submits URLs that are really live. Use it to catch the site up after a
// deploy that ran before the postbuild hook existed (or that never happened).
const LIVE = !AUTO && process.argv.includes('--live');

// Dead links (Dec 3, 2026). Bing Webmaster: "Notify IndexNow of dead links". Removed URLs (now
// 301/308/404/410) are never in the sitemap, so Bing kept recrawling them. Each run now also submits
// the URLs removed by this deploy:
//   - URLs in the live (previous) sitemap that the new build no longer has (deleted or redirected pages);
//   - with a base commit (--since <sha>, or VERCEL_GIT_PREVIOUS_SHA when Vercel sets it): new concrete
//     redirect sources in vercel.json and deleted src/pages/*.astro pages.
//   `npm run indexnow -- --urls-file f`  submits only the paths/URLs listed in f (one per line), e.g.
//                                        docs/indexnow-removed-2026-12-03.txt.
//   `npm run indexnow -- --dry-run`      lists what would be submitted.
const DRY = process.argv.includes('--dry-run');
const argValue = (name) => {
  const i = process.argv.indexOf(name);
  return i > -1 ? process.argv[i + 1] : undefined;
};
const URLS_FILE = argValue('--urls-file');
const SINCE = argValue('--since') || process.env.VERCEL_GIT_PREVIOUS_SHA || '';

if (AUTO && !IS_VERCEL_PRODUCTION) {
  console.log(`[indexnow] Skipping auto-submit (VERCEL=${process.env.VERCEL}, VERCEL_ENV=${process.env.VERCEL_ENV})`);
  process.exit(0);
}

function collectLocs(xml, urls) {
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const url = m[1].trim();
    if (url.startsWith(SITE) && !url.endsWith('.xml')) urls.add(url);
  }
}

async function extractUrlsFromSitemaps() {
  if (!existsSync(DIST)) return [];
  const files = (await readdir(DIST)).filter((f) => f.startsWith('sitemap-') && f.endsWith('.xml'));
  const urls = new Set();
  for (const file of files) {
    collectLocs(await readFile(join(DIST, file), 'utf8'), urls);
  }
  return [...urls];
}

async function fetchXml(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`GET ${url} returned ${res.status}`);
  return res.text();
}

async function extractUrlsFromLiveSitemaps() {
  const index = await fetchXml(`${SITE}/sitemap-index.xml`);
  const sitemaps = [...index.matchAll(/<loc>([^<]+\.xml)<\/loc>/g)].map((m) => m[1].trim());
  const urls = new Set();
  for (const sitemap of sitemaps) {
    collectLocs(await fetchXml(sitemap), urls);
  }
  return [...urls];
}

const toUrl = (line) => {
  const p = line.trim().replace(SITE, '');
  return p.startsWith('/') ? SITE + p : null;
};

async function urlsFromFile(file) {
  const urls = new Set();
  for (const line of (await readFile(file, 'utf8')).split('\n')) {
    const u = toUrl(line);
    if (u) urls.add(u);
  }
  return [...urls];
}

// URLs the live (previous) deployment lists in its sitemap that this build dropped.
async function droppedFromSitemap(built) {
  try {
    const live = await extractUrlsFromLiveSitemaps();
    const now = new Set(built);
    return live.filter((u) => !now.has(u));
  } catch (err) {
    console.log(`[indexnow] Could not read the live sitemap for removed URLs (${err.message})`);
    return [];
  }
}

// New concrete redirect sources and deleted pages since the commit `since`.
function removedSinceCommit(since) {
  if (!since || /^0+$/.test(since)) return [];
  const git = (c) => execSync(c, { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] });
  const paths = new Set();
  try {
    for (const l of git(`git diff ${since} HEAD -- vercel.json`).split('\n')) {
      const m = l.startsWith('+') && !l.startsWith('+++') && l.match(/^\+\s*"source"\s*:\s*"(\/[^"]*)"/);
      if (m && !/[:*()?]/.test(m[1]) && !m[1].endsWith('.xml')) paths.add(m[1]);
    }
    for (const l of git(`git diff --name-status --no-renames ${since} HEAD -- src/pages`).split('\n')) {
      const m = l.match(/^D\s+src\/pages\/(.+)\.astro$/);
      if (m && !m[1].includes('[')) paths.add(`/${m[1].replace(/(^|\/)index$/, '')}/`.replace(/\/+$/, '/'));
    }
  } catch (err) {
    console.log(`[indexnow] Could not diff against ${since.slice(0, 7)} (${String(err.message).split('\n')[0]})`);
  }
  return [...paths].map((p) => SITE + p);
}

async function submit(urlList) {
  const body = JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  });
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body,
  });
  return { status: res.status, text: await res.text().catch(() => '') };
}

try {
  let urls;
  if (URLS_FILE) {
    urls = await urlsFromFile(URLS_FILE);
    if (urls.length === 0) throw new Error(`No paths or URLs in ${URLS_FILE}.`);
    console.log(`[indexnow] Submitting ${urls.length} URLs from ${URLS_FILE} to ${ENDPOINT}`);
  } else {
    const sitemapUrls = LIVE ? await extractUrlsFromLiveSitemaps() : await extractUrlsFromSitemaps();
    if (sitemapUrls.length === 0) {
      throw new Error(
        LIVE ? `No URLs found in ${SITE}/sitemap-index.xml.` : 'No URLs found. Run `astro build` first.'
      );
    }
    const inSitemap = new Set(sitemapUrls);
    const removed = new Set([...(LIVE ? [] : await droppedFromSitemap(sitemapUrls)), ...removedSinceCommit(SINCE)]);
    const gone = [...removed].filter((u) => !inSitemap.has(u));
    urls = [...sitemapUrls, ...gone].slice(0, 10000);
    console.log(`[indexnow] Submitting ${sitemapUrls.length} URLs from the ${LIVE ? 'live' : 'built'} sitemap + ${gone.length} removed URL(s) to ${ENDPOINT}`);
  }
  if (DRY) {
    urls.forEach((u) => console.log(`  ${u}`));
    process.exit(0);
  }
  const { status, text } = await submit(urls);
  console.log(`[indexnow] Response ${status}${text ? `: ${text}` : ''}`);
  if (status >= 400) throw new Error(`IndexNow returned ${status}`);
} catch (err) {
  console.error(`[indexnow] ${err.message}`);
  // Never fail the deploy over an IndexNow hiccup; manual runs should still report failure.
  process.exit(AUTO ? 0 : 1);
}
