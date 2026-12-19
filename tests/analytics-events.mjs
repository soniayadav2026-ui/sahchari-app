// PostHog telemetry: a page view per screen (own address) and a 'clicked' event per tap, with safe labels only.
// Build first with a dummy key:  VITE_POSTHOG_KEY=phc_test VITE_POSTHOG_HOST=https://eu.i.posthog.com npx vite build --outDir <dir>
// Run:  node tests/analytics-events.mjs <dir>
// Every PostHog message is caught here and never leaves this computer.
import { chromium } from 'playwright-core'
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'
const dir = process.argv[2]
const srv = http.createServer((q, r) => { let f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(dir, 'index.html'); r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'text/html' }); r.end(fs.readFileSync(f)) }).listen(4336)
const b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] })
const p = await b.newPage({ viewport: { width: 390, height: 844 }, userAgent: 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36' })
await p.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }))
const events = []
await p.route(/posthog\.com/, async (r) => {
  const q = r.request(); const u = new URL(q.url())
  if (/\/e\/|\/batch|\/capture/.test(u.pathname) && q.method() === 'POST') {
    try {
      let buf = q.postDataBuffer(); const c = u.searchParams.get('compression')
      let txt = (c === 'gzip-js' || (buf[0] === 0x1f && buf[1] === 0x8b)) ? zlib.gunzipSync(buf).toString() : buf.toString()
      if (c === 'base64' || txt.startsWith('data=')) txt = Buffer.from(decodeURIComponent(txt.replace(/^data=/, '')), 'base64').toString()
      const j = JSON.parse(txt); (Array.isArray(j) ? j : j.batch ?? [j]).forEach((e) => events.push(e))
    } catch (e) { console.log('could not read a message:', e.message) }
  }
  if (u.pathname.includes('/config')) return r.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
  r.fulfill({ status: 200, contentType: 'application/json', body: '{"status":1}' })
})
let fails = 0; const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (d ? '  (' + d + ')' : '')); if (!ok) fails++ }
try {
  await p.goto('http://127.0.0.1:4336/'); await p.waitForTimeout(800)
  // She already said yes to usage sharing
  await p.evaluate(() => new Promise((res) => { const o = indexedDB.open('keyval-store'); o.onupgradeneeded = () => o.result.createObjectStore('keyval'); o.onsuccess = () => { const tx = o.result.transaction('keyval', 'readwrite'); tx.objectStore('keyval').put({ lang: 'en', voice: true, analytics: true }, 'sahchari:prefs'); tx.oncomplete = res } }))
  await p.reload(); await p.waitForTimeout(1500)
  await p.getByRole('radio', { name: 'English' }).click(); await p.getByRole('radio', { name: 'Tap only' }).click()
  await p.getByRole('button', { name: 'Next', exact: true }).click(); await p.waitForTimeout(1800)
  await p.getByRole('button', { name: 'Let’s start', exact: true }).click(); await p.waitForTimeout(800)
  // A button showing her own health words must never be sent as text
  await p.evaluate(() => { const x = document.createElement('button'); x.textContent = 'Ferrous sulfate 200mg twice daily'; x.id = 'private'; document.body.appendChild(x) })
  await p.click('#private')
  await p.evaluate(() => { const x = document.createElement('button'); x.textContent = '7'; x.id = 'pin'; document.body.appendChild(x) })
  await p.click('#pin')
  await p.waitForTimeout(6000) // PostHog sends in batches
  console.log('event names sent:', [...new Set(events.map((e) => e.event))].join(', '))
  const views = events.filter((e) => e.event === '$pageview')
  const paths = views.map((e) => e.properties?.$pathname)
  console.log('page views:', paths.join(' → ') || '(none)')
  const clicks = events.filter((e) => e.event === 'clicked').map((e) => `${e.properties?.label} @ ${e.properties?.$pathname}`)
  console.log('clicks:', clicks.join(' | ') || '(none)')
  check('A page view per screen, each with its own address', new Set(paths).size >= 3 && paths.includes('/lang'), paths.join(','))
  check('Page views carry the screen address in $current_url', views.length > 0 && views.every((e) => new URL(e.properties.$current_url).pathname === e.properties.$pathname))
  for (const l of ['English', 'Tap only', 'Next', 'Let’s start']) check(`Tap on "${l}" sent with its label`, clicks.some((c) => c.startsWith(l + ' @')))
  check('Her health words are hidden', clicks.some((c) => c.startsWith('[hidden]')) && !JSON.stringify(events).includes('Ferrous'))
  check('PIN digits are hidden', !events.some((e) => e.event === 'clicked' && e.properties?.label === '7'))
  check('No automatic click capture, no session recording', !events.some((e) => e.event === '$autocapture' || e.event === '$snapshot'))
  // She switches it off: nothing more is sent
  await p.evaluate(() => new Promise((res) => { const o = indexedDB.open('keyval-store'); o.onsuccess = () => { const tx = o.result.transaction('keyval', 'readwrite'); tx.objectStore('keyval').put({ lang: 'en', voice: true, analytics: false }, 'sahchari:prefs'); tx.oncomplete = res } }))
  await p.reload(); await p.waitForTimeout(1500); events.length = 0
  await p.getByRole('radio', { name: 'English' }).click(); await p.getByRole('button', { name: 'Next', exact: true }).click().catch(() => {})
  await p.waitForTimeout(6000)
  check('Nothing is sent when she said no', !events.some((e) => e.event === '$pageview' || e.event === 'clicked'), events.map((e) => e.event).join(','))
} catch (e) { console.log('ERROR', e.message); fails++ }
await b.close(); srv.close()
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0)
