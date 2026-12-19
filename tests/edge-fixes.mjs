// Proves the 4 fixes from the edge-case review, in Google Chrome emulating an Android phone, for both versions.
// Run: npm run build:phone && npm run build:artifact && node tests/edge-fixes.mjs
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
const files = { phone: readFileSync('dist-phone/index.html'), web: readFileSync('dist-artifact/index.html') }
const server = createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(q.url.startsWith('/phone') ? files.phone : files.web) })
await new Promise((r) => server.listen(4332, '127.0.0.1', r))
const SH = 'C:/Users/SoniaY/AppData/Local/Temp/claude/s/151016811167/scratchpad/fix-'
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] })
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'
const res = []; const pass = (n, ok, d = '') => { res.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${d ? '  — ' + d : ''}`) }
async function start(v, vp = { width: 390, height: 844 }, name = 'Asha', stopAt) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 2.75, isMobile: true, hasTouch: true, userAgent: UA })
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message))
  p.tapB = async (n, exact) => { await p.getByRole('button', { name: n, exact }).first().click(); await p.waitForTimeout(420) }
  await p.goto(`http://127.0.0.1:4332/${v}`); await p.waitForTimeout(500)
  await p.getByRole('radio', { name: 'English' }).click(); await p.tapB('Next'); await p.waitForTimeout(1900); await p.tapB('Let’s start'); await p.getByRole('checkbox').check(); await p.tapB('Use demo account')
  if (stopAt === 'about') return p
  await p.locator('#name').fill(name); await p.getByRole('radio', { name: '25-34' }).click(); await p.tapB('Next')
  for (const d of '11111111') await p.tapB(d, true); { const nn = p.getByRole('button', { name: 'Not now' }); await nn.waitFor({ timeout: 3000 }).then(() => nn.click()).catch(() => {}) }; await p.waitForTimeout(800)
  return p
}
const h = async (p) => (await p.locator('h1, h2').first().innerText()).replace(/\s+/g, ' ')
const overflow = (p) => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('main')].some((m) => m.scrollWidth > m.clientWidth + 1))
for (const v of ['phone', 'web']) {
  // 1. Back key
  { const p = await start(v); const home = await h(p)
    await p.tapB('Is this normal?'); await p.getByRole('radio', { name: 'Yes' }).first().click(); await p.tapB('Start the check'); const q = await h(p)
    await p.goBack(); await p.waitForTimeout(800); const a1 = p.url().includes('127.0.0.1') ? await h(p) : 'LEFT THE APP'
    await p.goBack(); await p.waitForTimeout(800); const a2 = p.url().includes('127.0.0.1') ? await h(p) : 'LEFT THE APP'
    await p.goBack(); await p.waitForTimeout(800); const a3 = p.url().includes('127.0.0.1') ? await h(p) : 'LEFT THE APP'
    pass(`${v} · Back key goes back one screen at a time`, a1 === 'Life stage' && a2 === home, `${q} → ${a1} → ${a2}`)
    pass(`${v} · Back key on Home stays in Sahchari`, a3 === home, a3)
    const kept = await p.evaluate(() => 1); await p.tapB('Is this normal?')
    pass(`${v} · Life stage answer kept after Back`, (await p.getByRole('radio', { name: 'Yes' }).first().getAttribute('aria-checked')) === 'true')
    pass(`${v} · no JavaScript errors`, p.errs.length === 0, p.errs.join(' | ')); await p.context().close() }
  { const p = await start(v, undefined, 'Asha', 'about'); const before = await h(p)
    await p.goBack(); await p.waitForTimeout(800)
    pass(`${v} · Back key ignored on "About you" (required)`, p.url().includes('127.0.0.1') && (await h(p)) === before, await h(p)); await p.context().close() }
  { const p = await start(v); await p.tapB('Is this normal?'); await p.reload(); await p.waitForTimeout(1200); const lock = await h(p)
    await p.goBack(); await p.waitForTimeout(800)
    pass(`${v} · Back key ignored on the PIN lock`, (await h(p)) === lock && /PIN/.test(lock), lock); await p.context().close() }
  // 2. Sideways phone + rotating
  { const p = await start(v, { width: 844, height: 390 }); const f = await p.locator('.app-bg').first().boundingBox()
    pass(`${v} · Phone sideways uses the whole screen`, Math.round(f.width) === 844 && Math.round(f.height) === 390, `${Math.round(f.width)} × ${Math.round(f.height)}`)
    pass(`${v} · Phone sideways: no sideways scrolling`, !(await overflow(p)))
    await p.screenshot({ path: SH + v + '-landscape.png' })
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(500); const g = await p.locator('.app-bg').first().boundingBox()
    pass(`${v} · Turning back upright fills 390 × 844 again`, Math.round(g.width) === 390 && Math.round(g.height) === 844, `${Math.round(g.width)} × ${Math.round(g.height)}`); await p.context().close() }
  // 3 + 4. Long name and DEMO label on Home
  { const p = await start(v, undefined, 'A'.repeat(80))
    pass(`${v} · 80-letter name: no sideways scrolling`, !(await overflow(p)))
    const m = await p.getByRole('button', { name: /voice assistant/ }).first().boundingBox(); const pr = await p.getByRole('button', { name: 'My profile' }).first().boundingBox()
    pass(`${v} · 80-letter name: mute and profile buttons fully on screen`, m && pr && m.x >= 0 && pr.x + pr.width <= 390, `profile right edge ${Math.round(pr.x + pr.width)} of 390`)
    pass(`${v} · Home shows the DEMO label`, await p.locator('main').getByText('DEMO', { exact: true }).isVisible())
    await p.screenshot({ path: SH + v + '-longname.png' })
    await p.getByRole('button', { name: 'My profile' }).first().click(); await p.waitForTimeout(500)
    pass(`${v} · 80-letter name on Profile: no sideways scrolling`, !(await overflow(p))); await p.context().close() }
}
await b.close(); server.close()
console.log(`\n${res.filter(Boolean).length} passed, ${res.filter((x) => !x).length} failed`)
