// Checks the two versions: phone (always phone layout) and web (adapts), plus text size.
// Run: npm run build:artifact && npm run build:phone && node tests/templates.mjs
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
const files = { phone: readFileSync('dist-phone/index.html'), web: readFileSync('dist-artifact/index.html') }
const server = createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(q.url.startsWith('/phone') ? files.phone : files.web) })
await new Promise((r) => server.listen(4324, '127.0.0.1', r))
const SHOTS = 'C:/Users/SoniaY/AppData/Local/Temp/claude/s/151016811167/scratchpad/'
const results = []
const pass = (name, ok, note = '') => { results.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${note ? '  — ' + note : ''}`) }

async function signedIn(browser, version, w, h, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: opts.dpr || 1, isMobile: !!opts.mobile, hasTouch: !!opts.mobile })
  if (opts.browserFont) await ctx.addInitScript((px) => { document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = `html{font-size:${px}px}`; document.head.prepend(s) }) }, opts.browserFont)
  const p = await ctx.newPage(); const errors = []; p.on('pageerror', (e) => errors.push(e.message))
  await p.goto(`http://127.0.0.1:4324/${version}`)
  const tap = async (n, exact) => { await p.getByRole('button', { name: n, exact }).first().click(); await p.waitForTimeout(420) }
  await p.getByRole('radio', { name: 'English' }).click(); await tap('Next'); await p.waitForTimeout(1900)
  await tap('Let’s start'); await p.getByRole('checkbox').check(); await tap('Use demo account')
  await p.locator('#name').fill('Asha'); await p.getByRole('radio', { name: '25-34' }).click(); await tap('Next')
  for (const d of '11111111') await tap(d, true); { const nn = p.getByRole('button', { name: 'Not now' }); await nn.waitFor({ timeout: 3000 }).then(() => nn.click()).catch(() => {}) }
  await p.waitForTimeout(900)
  return { p, tap, errors }
}
const frame = async (p) => { const b = await p.locator('.app-bg').first().boundingBox(); return `${Math.round(b.width)} × ${Math.round(b.height)}` }
const webLayout = async (p) => (await p.locator('aside nav').count()) > 0
const fontPx = async (p) => parseFloat(await p.locator('main button.rounded-full, main button[class*=rounded]', { hasText: 'Is this normal?' }).first().evaluate((e) => getComputedStyle(e).fontSize))

for (const [name, channel] of [['Edge', 'msedge'], ['Chrome', 'chrome']]) {
  let browser
  try { browser = await chromium.launch({ channel, headless: true, args: ['--mute-audio'] }) } catch { console.log(`SKIP  ${name} is not installed on this PC`); continue }
  // Phone version
  { const { p, errors } = await signedIn(browser, 'phone', 390, 844, { mobile: true, dpr: 2.75 })
    pass(`${name} · Phone version on an Android-size screen fills 390 × 844`, (await frame(p)) === '390 × 844', await frame(p))
    await p.screenshot({ path: SHOTS + `tpl-phone-390-${name}.png` })
    pass(`${name} · Phone version: no errors`, errors.length === 0, errors.join(' | ')); await p.context().close() }
  { const { p } = await signedIn(browser, 'phone', 1920, 1080)
    pass(`${name} · Phone version on a laptop stays the phone layout at 390 × 844`, !(await webLayout(p)) && (await frame(p)) === '390 × 844', await frame(p))
    await p.screenshot({ path: SHOTS + `tpl-phone-1920-${name}.png` }); await p.context().close() }
  { const { p } = await signedIn(browser, 'phone', 1280, 720)
    const f = await frame(p); const [w, h] = f.split(' × ').map(Number)
    pass(`${name} · Phone version on a short laptop window shrinks evenly (same 390:844 shape)`, Math.abs(w / h - 390 / 844) < 0.01 && h <= 720, f); await p.context().close() }
  // Web version
  { const { p } = await signedIn(browser, 'web', 390, 844, { mobile: true, dpr: 2.75 })
    pass(`${name} · Web version on a phone uses the phone layout`, !(await webLayout(p)) && (await frame(p)) === '390 × 844', await frame(p)); await p.context().close() }
  { const { p, errors } = await signedIn(browser, 'web', 1366, 768)
    pass(`${name} · Web version on a laptop uses the web layout`, await webLayout(p))
    await p.screenshot({ path: SHOTS + `tpl-web-1366-${name}.png` })
    pass(`${name} · Web version: no errors`, errors.length === 0, errors.join(' | ')); await p.context().close() }
  // Text size
  { const { p, tap } = await signedIn(browser, 'web', 320, 700)
    const base = await fontPx(p)
    await p.getByRole('button', { name: 'My profile' }).first().click(); await p.waitForTimeout(400)
    await p.getByText('Text size').click(); await p.waitForTimeout(200); await p.getByText('Text size').click(); await p.waitForTimeout(300)
    await p.getByRole('button', { name: 'Home', exact: true }).first().click(); await p.waitForTimeout(500)
    const big = await fontPx(p)
    pass(`${name} · Text size "Extra large" makes text 1.3× bigger`, Math.abs(big / base - 1.3) < 0.03, `${base}px → ${big}px`)
    const over = await p.evaluate(() => [...document.querySelectorAll('main')].some((m) => m.scrollWidth > m.clientWidth + 1) || document.documentElement.scrollWidth > innerWidth + 1)
    pass(`${name} · Extra large text at 320 px wide: no sideways scrolling`, !over)
    await p.screenshot({ path: SHOTS + `tpl-xl-320-${name}.png` })
    await p.reload(); await p.waitForTimeout(1200); for (const d of '1111') await tap(d, true)
    await p.waitForTimeout(700)
    pass(`${name} · Text size is remembered after reload`, Math.abs((await fontPx(p)) - big) < 0.5); await p.context().close() }
  { const { p } = await signedIn(browser, 'web', 390, 844, { browserFont: 20 })
    const v = await fontPx(p)
    pass(`${name} · Follows the browser's own font-size setting (20 px instead of 16)`, Math.abs(v - 20) < 0.5, `${v}px (16 × 1.25)`); await p.context().close() }
  await browser.close()
}
server.close()
console.log(`\n${results.filter(Boolean).length} passed, ${results.filter((x) => !x).length} failed`)
