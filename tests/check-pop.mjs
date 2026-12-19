// "Is this normal?" check: the chosen option pops out for about a second on each question; on the last
// question (How bad is the pain?) the chosen face is shown large in the open space.
// Run: npm run build:artifact && node tests/check-pop.mjs <label> [width height]
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
const html = readFileSync('dist-artifact/index.html')
const server = createServer((_q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html) })
await new Promise((r) => server.listen(4325, '127.0.0.1', r))
const [label = 'now', W = '390', H = '844'] = process.argv.slice(2)
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] })
const p = await (await b.newContext({ viewport: { width: +W, height: +H } })).newPage()
const tap = async (n, exact) => { await p.getByRole('button', { name: n, exact }).first().click(); await p.waitForTimeout(350) }
await p.goto('http://127.0.0.1:4325/'); await p.getByRole('radio', { name: 'English' }).click(); await tap('Next'); await p.waitForTimeout(1800); await tap('Let’s start')
await p.getByRole('checkbox').check(); await tap('Use demo account')
await p.locator('#name').fill('Asha'); await p.getByRole('radio', { name: '25-34' }).click(); await tap('Next')
for (const d of '11111111') await tap(d, true)
const nn = p.getByRole('button', { name: 'Not now' }); await nn.waitFor({ timeout: 3000 }).then(() => nn.click()).catch(() => {})
await p.waitForTimeout(800); await tap('Is this normal?'); await p.waitForTimeout(600)
await p.getByRole('radio').first().click(); await tap('Start the check'); await p.waitForTimeout(600)
let fails = 0; const check = (n, ok, x = '') => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${x ? '  — ' + x : ''}`) }
const scaleOf = (loc) => loc.evaluate((el) => { const w = el.closest('[data-pop]') ?? el; const m = getComputedStyle(w).transform; return m === 'none' ? 1 : +m.split('(')[1].split(',')[0] })
for (let q = 1; q < 20; q++) {
  const head = await p.locator('main h1').first().innerText()
  const radios = p.getByRole('radiogroup').last().getByRole('radio')
  const pick = radios.nth(Math.min(1, (await radios.count()) - 1))
  await pick.click(); await p.waitForTimeout(250)
  const mid = await scaleOf(pick)
  await p.waitForTimeout(1100)
  const after = await scaleOf(pick)
  const isPain = /How bad is the pain/.test(head)
  check(`Q${q} "${head}": chosen option pops out, then settles`, mid > 1.03 && Math.abs(after - 1) < 0.01, `scale ${mid.toFixed(2)} → ${after.toFixed(2)}`)
  if (isPain) {
    const big = p.locator('[data-testid="pain-big"]')
    check('Pain: chosen face shown large', (await big.count()) === 1)
    if (await big.count()) {
      await p.waitForTimeout(700); const bb = await big.boundingBox()
      const btn = await p.getByRole('button', { name: 'See my result' }).boundingBox()
      const opts = await p.getByRole('radiogroup').last().boundingBox()
      check('Pain: big face is centred', Math.abs(bb.x + bb.width / 2 - (opts.x + opts.width / 2)) < 4, `centre ${Math.round(bb.x + bb.width / 2)} vs ${Math.round(opts.x + opts.width / 2)}`)
      check('Pain: big face fits between the faces and the button', bb.y >= opts.y + opts.height - 1 && bb.y + bb.height <= btn.y + 1 && bb.height >= 110, `size ${Math.round(bb.width)}×${Math.round(bb.height)}`)
      check('Pain: big face matches the choice ("A little")', /A little/.test(await big.getAttribute('aria-label') || ''))
      await radios.nth(3).click(); await p.waitForTimeout(1300)
      check('Pain: changing the choice changes the big face', /A lot/.test(await big.getAttribute('aria-label') || ''))
    }
    await p.screenshot({ path: `tests/shots/pain-${label}-${W}.png` })
    break
  }
  if (q === 1) { await pick.click(); await p.waitForTimeout(150); await p.screenshot({ path: `tests/shots/pop-${label}-${W}.png` }); await p.waitForTimeout(1100) }
  await tap('Next'); await p.waitForTimeout(500)
}
console.log(fails ? `${fails} FAILED` : 'ALL PASS')
await b.close(); server.close()
