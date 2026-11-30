/**
 * Tell Bing (and the other IndexNow engines: Yandex, Naver, Seznam…) that the
 * site changed, so they recrawl now instead of whenever they next pass by.
 *
 *   node scripts/indexnow.mjs [sitemap.xml] [--dry]
 *
 * Sends every <loc> in the built sitemap (default .output/public/sitemap.xml);
 * the site is small and every page carries the same lastmod, so there is no
 * finer "what changed" to send. Run by the deploy workflow after the pages are
 * live. The key is public by design: IndexNow checks that the site serves it
 * at /<key>.txt (public/), which proves the submission comes from the owner.
 * Google does not take part in IndexNow; it reads the sitemap.
 */
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const HOST = 'www.ogmatcha.com'
const key = readdirSync(join(ROOT, 'public')).find((f) => /^[0-9a-f]{32}\.txt$/.test(f))?.slice(0, -4)
if (!key) { console.error('no IndexNow key file in public/'); process.exit(1) }

const args = process.argv.slice(2)
const file = args.find((a) => !a.startsWith('--')) ?? join(ROOT, '.output', 'public', 'sitemap.xml')
const urls = [...readFileSync(file, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => new URL(u).host === HOST)
if (!urls.length) { console.error(`no ${HOST} URLs in ${file}`); process.exit(1) }

const body = { host: HOST, key, keyLocation: `https://${HOST}/${key}.txt`, urlList: urls }
if (args.includes('--dry')) { console.log(JSON.stringify(body, null, 2)); process.exit(0) }
const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify(body) })
// 200 accepted; 202 accepted, key still being checked. 403 = key file not
// reachable or wrong, 422 = URLs not on this host, 429 = too often.
console.log(`IndexNow ${r.status} for ${urls.length} URLs ${await r.text()}`.trim())
process.exit(r.status === 200 || r.status === 202 ? 0 : 1)
