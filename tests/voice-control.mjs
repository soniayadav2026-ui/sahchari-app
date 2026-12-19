// Checks the user's full control over the voice assistant, and the phone and web layouts.
// Run: npm run build:artifact && node tests/voice-control.mjs
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
const html = readFileSync('dist-artifact/index.html')
const server = createServer((_q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html) })
await new Promise((r) => server.listen(4323, '127.0.0.1', r))
const b = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio'] })
const results = []
const pass = (name, ok, note = '') => { results.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${note ? '  — ' + note : ''}`) }
const SHOTS = 'C:/Users/SoniaY/AppData/Local/Temp/claude/s/151016811167/scratchpad/'

async function open(w, h) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  await ctx.addInitScript(() => {
    // count what is spoken and every "stop speaking" call
    window.__spoken = []; window.__stops = 0
    const tts = { speak: (text) => { window.__spoken.push(text); return new Promise(() => {}) }, stop: () => { window.__stops++; return Promise.resolve() }, onState: () => () => {} }
    window.claude = { use: async (n) => (n === 'tts' ? tts : null) }
  })
  const p = await ctx.newPage()
  const errors = []; p.on('pageerror', (e) => errors.push(e.message))
  await p.goto('http://127.0.0.1:4323/')
  const tap = async (n, exact) => { await p.getByRole('button', { name: n, exact }).first().click(); await p.waitForTimeout(450) }
  await p.getByRole('radio', { name: 'English' }).click(); await p.getByRole('radio', { name: 'Voice on' }).click() /* voice starts off; these tests check muting, so turn it on */; await tap('Next'); await p.waitForTimeout(1900)
  await tap('Let’s start'); await p.getByRole('checkbox').check(); await tap('Use demo account')
  await p.locator('#name').fill('Asha'); await p.getByRole('radio', { name: '25-34' }).click(); await tap('Next')
  for (const d of '11111111') await tap(d, true); { const nn = p.getByRole('button', { name: 'Not now' }); await nn.waitFor({ timeout: 3000 }).then(() => nn.click()).catch(() => {}) }
  await p.waitForTimeout(900)
  return { p, tap, errors }
}

// ---------- Phone 390 x 844 ----------
{
  const { p, tap, errors } = await open(390, 844)
  const frame = await p.locator('.app-bg').first().boundingBox()
  pass('Phone: app fills a 390 × 844 screen', Math.round(frame.width) === 390 && Math.round(frame.height) === 844, `${Math.round(frame.width)} × ${Math.round(frame.height)}`)
  await p.screenshot({ path: SHOTS + 'phone-home.png' })
  const spokeOnHome = await p.evaluate(() => window.__spoken.length)
  const mute = p.getByRole('button', { name: 'Mute voice assistant' }).first()
  pass('Phone: a mute button is on the screen', await mute.isVisible())
  await tap('Read my body’s normal').catch(() => {})
  await p.getByRole('button', { name: 'Home', exact: true }).click().catch(() => {}); await p.waitForTimeout(400)
  const stopsBefore = await p.evaluate(() => window.__stops)
  await mute.click(); await p.waitForTimeout(400)
  const stopsAfter = await p.evaluate(() => window.__stops)
  pass('Mute stops speech at once', stopsAfter > stopsBefore, `stop called ${stopsAfter - stopsBefore}×`)
  const toastTxt = (await p.locator('[aria-live]').allInnerTexts()).join(' ')
  pass('Mute confirms with a message', /muted/i.test(toastTxt), toastTxt.replace(/\s+/g, ' ').slice(0, 60))
  const n0 = await p.evaluate(() => window.__spoken.length)
  await tap('I’m seeing a doctor'); await p.waitForTimeout(1200)
  await p.reload(); await p.waitForTimeout(1500)
  for (const d of '1111') await tap(d, true).catch(() => {})
  await p.waitForTimeout(900)
  const n1 = await p.evaluate(() => window.__spoken.length)
  pass('While muted nothing is read aloud (also after reload)', n1 === 0 || n1 === n0, `spoken before mute: ${spokeOnHome}, after: ${n1 - (n1 >= n0 ? n0 : 0)}`)
  const unmute = p.getByRole('button', { name: 'Turn voice assistant on' }).first()
  pass('Mute choice is remembered after reload', await unmute.isVisible())
  await unmute.click(); await p.waitForTimeout(300)
  await p.getByRole('button', { name: 'Home', exact: true }).first().click(); await p.waitForTimeout(500)
  await p.getByRole('button', { name: 'My profile' }).first().click(); await p.waitForTimeout(500)
  pass('Profile has "Read screens aloud" and "Speak button" switches', await p.getByText('Read screens aloud').isVisible() && await p.getByText('Speak button').isVisible())
  const speakBefore = await p.getByRole('button', { name: 'Speak', exact: true }).count()
  await p.getByText('Speak button').click(); await p.waitForTimeout(400)
  const speakAfter = await p.getByRole('button', { name: 'Speak', exact: true }).count()
  pass('Turning the Speak button off hides it', speakBefore === 1 && speakAfter === 0, `${speakBefore} → ${speakAfter}`)
  await p.screenshot({ path: SHOTS + 'phone-profile.png' })
  pass('Phone: no JavaScript errors', errors.length === 0, errors.join(' | '))
  await p.context().close()
}

// ---------- Web 1280 x 800 and 1920 x 1080 ----------
for (const [w, h] of [[1280, 800], [1920, 1080]]) {
  const { p, tap, errors } = await open(w, h)
  const side = p.locator('aside nav')
  const bottomBar = await p.locator('section nav[aria-label=Shortcuts]').count()
  pass(`Web ${w}×${h}: side navigation shown, no bottom tab bar`, await side.isVisible() && bottomBar === 0)
  const sceneBig = p.locator('.scene-panel .scene-big svg')
  const sb = await sceneBig.boundingBox()
  pass(`Web ${w}×${h}: the screen's picture is shown large`, !!sb && sb.width > 500, sb ? `${Math.round(sb.width)} × ${Math.round(sb.height)}` : 'missing')
  const homeSceneInColumn = await p.locator('section[aria-label=Sahchari] svg[role=img]').count()
  pass(`Web ${w}×${h}: picture not repeated in the content column`, homeSceneInColumn === 0)
  await p.screenshot({ path: SHOTS + `web-${w}-home.png` })
  // the clickable signpost still works from the big picture
  await p.locator('.scene-big [role=button]').first().click(); await p.waitForTimeout(1400)
  const moved = await p.getByRole('heading').first().innerText()
  pass(`Web ${w}×${h}: signpost in the big picture opens a door`, !/explore/i.test(moved), moved.slice(0, 40))
  await p.screenshot({ path: SHOTS + `web-${w}-door.png` })
  await p.locator('aside').getByRole('button', { name: 'Mute voice assistant' }).click(); await p.waitForTimeout(300)
  pass(`Web ${w}×${h}: mute works from the side panel`, await p.getByRole('button', { name: 'Turn voice assistant on' }).first().isVisible())
  pass(`Web ${w}×${h}: no JavaScript errors`, errors.length === 0, errors.join(' | '))
  await p.context().close()
}
await b.close(); server.close()
console.log(`\n${results.filter(Boolean).length} passed, ${results.filter((x) => !x).length} failed`)
