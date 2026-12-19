// Voice starts muted for a new user: nothing is spoken until she turns it on, and "Tap only" is the selected choice.
// Run after: npm run build:artifact
import { chromium } from 'playwright-core'
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'
const dir = 'dist-artifact'
const srv = http.createServer((q, r) => { let f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(dir, 'index.html'); r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html' }); r.end(fs.readFileSync(f)) }).listen(4337)
const b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] })
const p = await b.newPage({ viewport: { width: 390, height: 844 } })
await p.addInitScript(() => { window.__spoken = []; const orig = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = (u) => { window.__spoken.push(u.text); } })
let fails = 0; const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (d ? '  (' + d + ')' : '')); if (!ok) fails++ }
try {
  await p.goto('http://127.0.0.1:4337/'); await p.waitForTimeout(2500)
  const first = await p.evaluate(() => window.__spoken.slice())
  check('Nothing is spoken on the first screen', first.length === 0, first.join(' | '))
  await p.getByRole('radio', { name: 'English' }).click(); await p.waitForTimeout(800)
  const sel = async (n) => (await p.getByRole('radio', { name: n }).getAttribute('aria-checked')) === 'true'
  check('"Tap only" is selected by default', await sel('Tap only') && !(await sel('Voice on')))
  await p.getByRole('radio', { name: 'Voice on' }).click(); await p.waitForTimeout(300)
  await p.getByRole('button', { name: 'Next', exact: true }).click(); await p.waitForTimeout(2500)
  const after = await p.evaluate(() => window.__spoken.slice())
  check('She can still turn voice on, and then it speaks', await p.evaluate(() => window.__spoken.length) > first.length, after.slice(-1).join(''))
} catch (e) { console.log('ERROR', e.message); fails++ }
await b.close(); srv.close()
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0)
