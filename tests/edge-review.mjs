// Edge-case review of the PHONE version in Google Chrome, emulating an Android phone (390 x 844, touch).
// Run: npm run build:phone && node tests/edge-review.mjs
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
const html = readFileSync('dist-phone/index.html')
const server = createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html) })
await new Promise((r) => server.listen(4330, '127.0.0.1', r))
const URL = 'http://127.0.0.1:4330/'
const SH = 'C:/Users/SoniaY/AppData/Local/Temp/claude/s/151016811167/scratchpad/edge-'
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] })
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'
const out = []
const note = (area, finding, detail = '') => { out.push([area, finding, detail]); console.log(`[${area}] ${finding}${detail ? ' — ' + detail : ''}`) }
async function fresh(opts = {}) {
  const ctx = await b.newContext({ viewport: opts.vp || { width: 390, height: 844 }, deviceScaleFactor: 2.75, isMobile: true, hasTouch: true, userAgent: UA, permissions: opts.perms ?? ['microphone'], offline: !!opts.offline })
  const p = await ctx.newPage(); p.errors = []; p.on('pageerror', (e) => p.errors.push(e.message))
  p.tapB = async (n, exact) => { await p.getByRole('button', { name: n, exact }).first().click(); await p.waitForTimeout(420) }
  return p
}
async function onboard(p, name = 'Asha') {
  await p.goto(URL); await p.waitForTimeout(500)
  await p.getByRole('radio', { name: 'English' }).click(); await p.tapB('Next'); await p.waitForTimeout(1900)
  await p.tapB('Let’s start'); await p.getByRole('checkbox').check(); await p.tapB('Use demo account')
  await p.locator('#name').fill(name); await p.getByRole('radio', { name: '25-34' }).click(); await p.tapB('Next')
  for (const d of '11111111') await p.tapB(d, true); { const nn = p.getByRole('button', { name: 'Not now' }); await nn.waitFor({ timeout: 3000 }).then(() => nn.click()).catch(() => {}) }
  await p.waitForTimeout(800)
}
const heading = async (p) => ((await p.locator('h1, h2').first().innerText().catch(() => '')) || '').replace(/\s+/g, ' ')

if (process.argv[2] !== 'rest') {
// 1. Android back button (browser history) inside the app
{ const p = await fresh(); await onboard(p); await p.tapB('Is this normal?'); await p.waitForTimeout(500)
  const before = await heading(p); const histLen = await p.evaluate(() => history.length)
  await p.goBack().catch(() => {}); await p.waitForTimeout(900)
  const url = p.url(); const after = await heading(p).catch(() => '(page gone)')
  note('Android back button', url.startsWith(URL) && after !== before ? 'goes back one screen' : `phone Back leaves or does nothing (on "${before}", history length ${histLen}, now ${url.startsWith(URL) ? '"' + after + '"' : url})`)
  await p.context().close() }

// 2. Reload in the middle of the check: answers kept?
{ const p = await fresh(); await onboard(p); await p.tapB('Is this normal?'); await p.getByRole('radio', { name: 'Yes' }).first().click(); await p.tapB('Start the check')
  const q1 = p.locator('main [role=radio]').nth(1); await q1.click(); await p.waitForTimeout(300)
  await p.reload(); await p.waitForTimeout(1200); for (const d of '1111') await p.tapB(d, true); await p.waitForTimeout(900)
  const where = await heading(p); const resumeCard = await p.getByText(/continue|pick up|Resume/i).count()
  note('Reload mid-check', `after reload she lands on "${where}"`, resumeCard ? 'offers to continue' : 'no continue offer seen')
  await p.context().close() }

// 3. Name edge cases
{ const p = await fresh(); await p.goto(URL); await p.getByRole('radio', { name: 'English' }).click(); await p.tapB('Next'); await p.waitForTimeout(1900)
  await p.tapB('Let’s start'); await p.getByRole('checkbox').check(); await p.tapB('Use demo account')
  await p.locator('#name').fill('     '); await p.getByRole('radio', { name: '25-34' }).click(); await p.tapB('Next')
  const blankAccepted = !(await p.locator('#name').count())
  note('Name: only spaces', blankAccepted ? 'ACCEPTED (should be refused)' : 'refused')
  if (!blankAccepted) { const long = 'A'.repeat(80); await p.locator('#name').fill(long); await p.tapB('Next'); for (const d of '11111111') await p.tapB(d, true); { const nn = p.getByRole('button', { name: 'Not now' }); await nn.waitFor({ timeout: 3000 }).then(() => nn.click()).catch(() => {}) }; await p.waitForTimeout(800)
    const over = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('main')].some((m) => m.scrollWidth > m.clientWidth + 1))
    note('Name: 80 letters', over ? 'causes sideways scrolling on Home' : 'Home layout holds'); await p.screenshot({ path: SH + 'longname.png' }) }
  await p.context().close() }

// 4. PIN: mismatch, and many wrong tries on the lock screen
{ const p = await fresh(); await p.goto(URL); await p.getByRole('radio', { name: 'English' }).click(); await p.tapB('Next'); await p.waitForTimeout(1900)
  await p.tapB('Let’s start'); await p.getByRole('checkbox').check(); await p.tapB('Use demo account')
  await p.locator('#name').fill('Asha'); await p.getByRole('radio', { name: '25-34' }).click(); await p.tapB('Next')
  for (const d of '12345678') await p.tapB(d, true); await p.waitForTimeout(500)
  const mm = (await p.locator('body').innerText()).match(/match|मेल/i)
  note('PIN mismatch', mm ? 'tells her the PINs do not match' : 'no clear mismatch message')
  for (const d of '22222222') await p.tapB(d, true); await p.waitForTimeout(800)
  await p.reload(); await p.waitForTimeout(1200)
  for (let i = 0; i < 8; i++) for (const d of '9999') await p.tapB(d, true)
  const t = (await p.locator('body').innerText()).replace(/\s+/g, ' ')
  note('8 wrong PINs in a row', /wait|try again in|locked|forgot/i.test(t) ? 'slows down or offers a way out' : 'no limit and no "forgot PIN" path seen', t.slice(0, 120))
  await p.screenshot({ path: SH + 'pin-wrong.png' }); await p.context().close() }

}
// 5. Microphone blocked
{ const p = await fresh({ perms: [] }); await onboard(p)
  await p.getByRole('button', { name: 'Speak', exact: true }).click(); await p.waitForTimeout(500)
  if (await p.getByRole('dialog').count()) await p.getByRole('dialog').getByRole('button').last().click()
  await p.waitForTimeout(1500); const t = (await p.locator('[aria-live=assertive]').innerText()).replace(/\s+/g, ' ')
  note('Speak with microphone blocked', t ? `says: "${t.slice(0, 90)}"` : 'no message')
  await p.context().close() }

// 6. Landscape phone (844 x 390)
{ const p = await fresh({ vp: { width: 844, height: 390 } }); await onboard(p); await p.screenshot({ path: SH + 'landscape.png' })
  const f = await p.locator('.app-bg').first().boundingBox()
  note('Phone turned sideways', `app is ${Math.round(f.width)} × ${Math.round(f.height)}`, 'see screenshot')
  await p.context().close() }

// 7. Offline (no internet after load) — fonts, app still usable?
{ const p = await fresh(); await onboard(p); await p.context().setOffline(true); await p.reload().catch(() => {}); await p.waitForTimeout(1500)
  note('Offline reload', (await p.locator('body').innerText()).length > 50 ? 'app still loads' : 'blank page (no offline support)')
  await p.context().close() }

// 8. Fast double tap on a door
{ const p = await fresh(); await onboard(p); const btn = p.getByRole('button', { name: /I’m seeing a doctor/ }).last()
  await btn.dblclick(); await p.waitForTimeout(900); await p.getByRole('button', { name: 'Back' }).first().click(); await p.waitForTimeout(700)
  note('Double tap on a door, then Back', `Back lands on "${await heading(p)}"`)
  await p.context().close() }

// 9. Visit kit: save with no questions; very long question
{ const p = await fresh(); await onboard(p); await p.tapB('I’m seeing a doctor'); await p.waitForTimeout(700)
  const save = p.getByRole('button', { name: /save/i }).first(); const dis = await save.isDisabled().catch(() => 'n/a')
  note('Visit kit with nothing filled in', `Save button disabled: ${dis}`)
  await p.screenshot({ path: SH + 'kit-empty.png' }); await p.context().close() }

// 10. Two tabs at once
{ const p = await fresh(); await onboard(p); const p2 = await p.context().newPage(); await p2.goto(URL); await p2.waitForTimeout(1200)
  note('Second tab', `shows "${await heading(p2)}"`)
  await p.context().close() }

// 11. Hindi + Extra large at 360 x 800
{ const p = await fresh({ vp: { width: 360, height: 800 } }); await p.goto(URL); await p.getByRole('radio', { name: 'हिंदी' }).click(); await p.tapB('आगे'); await p.waitForTimeout(1900)
  await p.screenshot({ path: SH + 'hi-greet.png' })
  note('Hindi first steps', `greeting screen: "${(await p.locator('main').innerText()).replace(/\s+/g, ' ').slice(0, 60)}"`)
  await p.context().close() }

// 12. First screen speaks before she chooses?
{ const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: UA })
  await ctx.addInitScript(() => { window.__said = []; const o = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = (u) => { window.__said.push(u.text); } })
  const p = await ctx.newPage(); await p.goto(URL); await p.waitForTimeout(1500)
  note('First screen, before any tap', `read aloud: ${JSON.stringify(await p.evaluate(() => window.__said))}`)
  await ctx.close() }

await b.close(); server.close()
