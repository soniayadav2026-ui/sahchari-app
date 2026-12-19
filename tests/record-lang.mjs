// Recording transcript follows her app language: English app → English letters (en-IN), Hindi app → Hindi letters (hi-IN),
// whichever language she or the doctor speaks. The browser writes words in the letters of the language it listens in.
// Run: npm run build:artifact && node tests/record-lang.mjs   (browser is muted)
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
const html = readFileSync('dist-artifact/index.html')
const server = createServer((_q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html) })
await new Promise((r) => server.listen(4338, '127.0.0.1', r))
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] })
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, permissions: ['microphone'] })
await ctx.addInitScript(() => {
  const w = window; w.__sr = { langs: [] }
  class FakeSR { start() { w.__sr.langs.push(this.lang) } abort() {} stop() {} }
  w.SpeechRecognition = FakeSR; w.webkitSpeechRecognition = FakeSR
})
const p = await ctx.newPage()
const tap = async (n, exact) => { if (process.env.DBG) console.log('tap', n); await p.getByRole('button', { name: n, exact }).first().click(); await p.waitForTimeout(400) }
let fails = 0; const check = (n, ok, d = '') => { console.log((ok ? 'PASS  ' : 'FAIL  ') + n + (d ? '  — ' + d : '')); if (!ok) fails++ }
const record = async (L) => {
  await tap(L.door); await p.waitForTimeout(1200)
  await tap(L.save); await tap(L.start); await tap(L.yes, true); await p.waitForTimeout(1200)
  await tap(L.live); await tap(L.agree); await p.waitForTimeout(400)
  return p.evaluate(() => window.__sr.langs.at(-1))
}
try {
  await p.goto('http://127.0.0.1:4338/'); await p.getByRole('radio', { name: 'English' }).click(); await p.getByRole('radio', { name: 'Tap only' }).click()
  await tap('Next'); await p.waitForTimeout(1800); await tap('Let’s start')
  await p.getByRole('checkbox').check(); await tap('Use demo account')
  await p.locator('#name').fill('Asha'); await p.getByRole('radio', { name: '25-34' }).click(); await tap('Next')
  for (const d of '11111111') await tap(d, true)
  const nn = p.getByRole('button', { name: 'Not now' }); await nn.waitFor({ timeout: 3000 }).then(() => nn.click()).catch(() => {})
  await p.waitForTimeout(900)
  const en = await record({ door: 'I’m seeing a doctor', save: 'Save my visit', start: 'Start recording', yes: 'Yes', live: 'Show live words', agree: 'Yes, show live words' })
  check('English app: transcript listens in English (English letters)', en === 'en-IN', en)
  // Switch her app to Hindi (same as the language switch in My profile), then record again
  await p.evaluate(() => new Promise((res) => { const o = indexedDB.open('keyval-store'); o.onsuccess = () => { const s = o.result.transaction('keyval', 'readwrite').objectStore('keyval'); const g = s.get('sahchari:prefs'); g.onsuccess = () => { s.put({ ...g.result, lang: 'hi' }, 'sahchari:prefs'); s.transaction.oncomplete = res } } }))
  await p.reload(); await p.waitForTimeout(1500)
  for (const d of '1111') await tap(d, true).catch(() => {})
  await p.waitForTimeout(1200)
  await tap('होम', true); await p.waitForTimeout(600) // the app reopens on her last screen; start from Home
  const hi = await record({ door: 'मैं डॉक्टर को दिखा रही हूँ', save: 'मेरी विज़िट सेव करें', start: 'रिकॉर्डिंग शुरू करें', yes: 'हाँ', live: 'बोले गए शब्द दिखाएँ', agree: 'हाँ, शब्द दिखाएँ' })
  check('Hindi app: transcript listens in Hindi (Hindi letters)', hi === 'hi-IN', hi)
} catch (e) { console.log('ERROR', e.message.split('\n')[0]); console.log('BUTTONS:', JSON.stringify(await p.getByRole('button').evaluateAll((bs) => bs.map((x) => [x.getAttribute('aria-label'), x.innerText, x.offsetParent !== null]))).slice(0, 600)); console.log('SCREEN:', (await p.innerText('body')).replace(/\s+/g, ' ').slice(0, 300)); fails++ }
await b.close(); server.close()
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0)
