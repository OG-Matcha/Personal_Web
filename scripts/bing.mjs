/**
 * Bing Webmaster Tools report, the Bing counterpart of scripts/gsc.mjs.
 *
 *   node scripts/bing.mjs sites                    every site the key's account has verified
 *   node scripts/bing.mjs traffic [site]           clicks and impressions per day
 *   node scripts/bing.mjs queries [site]           top search queries
 *   node scripts/bing.mjs pages [site]             top pages
 *   node scripts/bing.mjs url <url> [site]         Bing's index record for one URL
 *   node scripts/bing.mjs issues [site]            crawl issues Bing has found
 *   node scripts/bing.mjs quota [site]             URL submissions left today
 *   node scripts/bing.mjs sitemaps [site]          sitemaps Bing has, last read, URL count
 *   node scripts/bing.mjs add-sitemap <url> [site]  register a sitemap with Bing (write)
 *   node scripts/bing.mjs drop-sitemap <url> [site] remove a stale one (write)
 *
 * The key is a Bing Webmaster API key: it belongs to the owner's account, not
 * to one site, so it works for every site verified there (pass [site] to pick
 * one; default https://ogmatcha.com/, as Bing has it). Unlike the Search Console service
 * account it is not read-only; only add-sitemap and drop-sitemap write. New URLs go to Bing
 * through IndexNow (scripts/indexnow.mjs). The key never lives in this repo:
 * BING_KEY_FILE, default ~/.config/bing/key.txt.
 */
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const KEY = readFileSync(process.env.BING_KEY_FILE || join(homedir(), '.config', 'bing', 'key.txt'), 'utf8').trim()
// Bing has the site as the bare domain (it follows the 301 to www itself).
const DEFAULT_SITE = 'https://ogmatcha.com/'

async function call(method, params = {}, body = null) {
  const q = new URLSearchParams(body ? { apikey: KEY } : { ...params, apikey: KEY })
  const r = await fetch(`https://ssl.bing.com/webmaster/api.svc/json/${method}?${q}`, body ? { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify(body) } : { headers: { accept: 'application/json' } })
  const text = await r.text()
  // Never echo the request URL: it carries the key.
  if (!r.ok) { console.error(`${method}: HTTP ${r.status} ${text.slice(0, 300)}`); process.exit(1) }
  return JSON.parse(text).d
}

// WCF dates look like /Date(1732924800000-0800)/.
const day = (v) => { const m = /Date\((-?\d+)/.exec(v ?? ''); return m ? new Date(+m[1]).toISOString().slice(0, 10) : v }
const table = (rows, cols) => { for (const r of rows) console.log(cols.map(([k, w]) => String(r[k] ?? '').padEnd(w)).join(' ')) }

const [cmd = 'sites', ...rest] = process.argv.slice(2)
const site = (i) => rest[i] ?? DEFAULT_SITE

if (cmd === 'sites') {
  for (const s of await call('GetUserSites')) console.log(`${s.IsVerified ? 'verified  ' : 'unverified'} ${s.Url}`)
} else if (cmd === 'traffic') {
  const rows = (await call('GetRankAndTrafficStats', { siteUrl: site(0) })).map((r) => ({ ...r, Date: day(r.Date) })).sort((a, b) => (a.Date < b.Date ? -1 : 1))
  table(rows, [['Date', 12], ['Clicks', 8], ['Impressions', 8]])
} else if (cmd === 'queries' || cmd === 'pages') {
  const rows = await call(cmd === 'queries' ? 'GetQueryStats' : 'GetPageStats', { siteUrl: site(0) })
  const by = new Map()
  for (const r of rows) { const o = by.get(r.Query) ?? { Query: r.Query, Clicks: 0, Impressions: 0, AvgImpressionPosition: r.AvgImpressionPosition }; o.Clicks += r.Clicks; o.Impressions += r.Impressions; by.set(r.Query, o) }
  table([...by.values()].sort((a, b) => b.Impressions - a.Impressions).slice(0, 30), [['Clicks', 7], ['Impressions', 12], ['AvgImpressionPosition', 6], ['Query', 0]])
} else if (cmd === 'url') {
  if (!rest[0]) { console.error('usage: url <url> [site]'); process.exit(1) }
  const r = await call('GetUrlInfo', { siteUrl: rest[1] ?? DEFAULT_SITE, url: rest[0] })
  console.log(JSON.stringify({ ...r, DiscoveryDate: day(r.DiscoveryDate), LastCrawledDate: day(r.LastCrawledDate) }, null, 2))
} else if (cmd === 'issues') {
  const rows = await call('GetCrawlIssues', { siteUrl: site(0) })
  if (!rows.length) console.log('no crawl issues')
  table(rows, [['Issues', 8], ['HttpCode', 6], ['Url', 0]])
} else if (cmd === 'sitemaps') {
  for (const f of await call('GetFeeds', { siteUrl: site(0) })) console.log(`${day(f.LastCrawled)} ${f.Status} ${f.UrlCount} URLs ${f.Url}`)
} else if (cmd === 'add-sitemap' || cmd === 'drop-sitemap') {
  if (!rest[0]) { console.error(`usage: ${cmd} <sitemap url> [site]`); process.exit(1) }
  await call(cmd === 'add-sitemap' ? 'SubmitFeed' : 'RemoveFeed', {}, { siteUrl: rest[1] ?? DEFAULT_SITE, feedUrl: rest[0] })
  console.log(`${cmd} ok: ${rest[0]}`)
} else if (cmd === 'quota') {
  console.log(JSON.stringify(await call('GetUrlSubmissionQuota', { siteUrl: site(0) })))
} else {
  console.error(`unknown command ${cmd}`); process.exit(1)
}
