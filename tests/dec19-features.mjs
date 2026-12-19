// Five features (19 Dec): Download on the share card, Hindi+English while recording, question suggestions
// on Quick check, on-phone reading of a prescription photo, Share/Download report on My plan.
// Run: npm run build:artifact && node tests/dec19-features.mjs
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
const html = readFileSync('dist-artifact/index.html')
const server = createServer((_q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html) })
await new Promise((r) => server.listen(4335, '127.0.0.1', r))
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] })
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, permissions: ['microphone'], acceptDownloads: true })
// A stand-in for the browser's speech recognition: records which language was asked for, and lets the test "speak".
await ctx.addInitScript(() => {
  const w = window
  w.__sr = { langs: [], inst: null }
  class FakeSR { constructor() { w.__sr.inst = this } start() { w.__sr.langs.push(this.lang) } abort() {} stop() {} }
  w.SpeechRecognition = FakeSR; w.webkitSpeechRecognition = FakeSR
  w.__srSay = (items) => {
    const results = items.map((i) => Object.assign([{ transcript: i.text, confidence: i.conf }], { isFinal: true }))
    w.__sr.inst.onresult({ resultIndex: 0, results })
  }
})
const p = await ctx.newPage()
const errs = []; p.on('pageerror', (e) => errs.push(e.message))
const tap = async (n, exact) => { await p.getByRole('button', { name: n, exact }).first().click(); await p.waitForTimeout(400) }
const home = async () => { await p.getByRole('button', { name: 'Home', exact: true }).first().click(); await p.waitForTimeout(600) }
const has = async (loc, timeout = 3000) => { try { await loc.first().waitFor({ state: 'visible', timeout }); return true } catch { return false } }
const download = async (click) => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }), click()]); return d.suggestedFilename() }
let fails = 0; const check = (n, ok, x = '') => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${x ? '  — ' + x : ''}`) }

// A printed prescription, made as a picture (like a phone photo of a clear printed slip).
const rxPage = await ctx.newPage()
await rxPage.setViewportSize({ width: 700, height: 420 })
await rxPage.setContent(`<body style="margin:0;background:#fff;font:26px Arial;padding:28px;line-height:1.6">
  <b>Dr. Meera Sharma, City Hospital</b><br>Rx<br>
  Tab. Ferrous Sulphate 200 mg 1-0-1 after food x 30 days<br>
  Syp. Calcium 10 ml once a day x 2 months<br>
  Advice: CBC and Hb blood test<br>
  Review after 4 weeks</body>`)
const rxPhoto = { name: 'prescription.png', mimeType: 'image/png', buffer: await rxPage.screenshot() }
await rxPage.close()

try {
  await p.goto('http://127.0.0.1:4335/'); await p.getByRole('radio', { name: 'English' }).click(); await p.getByRole('radio', { name: 'Tap only' }).click()
  await tap('Next'); await p.waitForTimeout(1800); await tap('Let’s start')
  await p.getByRole('checkbox').check(); await tap('Use demo account')
  await p.locator('#name').fill('Asha'); await p.getByRole('radio', { name: '25-34' }).click(); await tap('Next')
  for (const d of '11111111') await tap(d, true)
  const nn = p.getByRole('button', { name: 'Not now' }); await nn.waitFor({ timeout: 3000 }).then(() => nn.click()).catch(() => {})
  await p.waitForTimeout(900)

  // ---- 1. Share card: an extra Download button
  await p.getByRole('button', { name: /profile/i }).first().click(); await p.waitForTimeout(400)
  await tap('Testing tools'); await tap('2 · Worth getting checked'); await p.waitForTimeout(600)
  await tap('Send a card to someone you trust'); await p.waitForTimeout(600)
  check('1. Share card screen still has "Share card"', await has(p.getByRole('button', { name: 'Share card' })))
  const dlBtn = p.getByRole('button', { name: 'Download', exact: true })
  check('1. Share card screen has a "Download" button', await has(dlBtn))
  if (await dlBtn.count()) {
    const name = await download(() => dlBtn.click())
    check('1. Download saves the card as a picture', name === 'sahchari-card.png', name)
    check('1. Download keeps her on the share screen', await has(p.getByRole('button', { name: 'Share card' })))
  }
  await home()

  // ---- 2. Recording listens for Hindi + English, even when the app is in English
  await tap('I’m seeing a doctor'); await p.waitForTimeout(1200)
  await tap('Save my visit'); await tap('Start recording'); await tap('Yes', true); await p.waitForTimeout(1200)
  await tap('Show live words'); await tap('Yes, show live words'); await p.waitForTimeout(400)
  const langs = await p.evaluate(() => window.__sr.langs)
  check('2. Live words listen in Hindi mode, even when the app is in English', langs.at(-1) === 'hi-IN', langs.join(','))
  await p.evaluate(() => window.__srSay([
    { text: 'Take this iron tablet', conf: 0.93 },
    { text: 'aapka blood test karwa lijiye', conf: 0.9 },
    { text: 'aur woh wali dawai bhi', conf: 0.35 },
  ]))
  await p.waitForTimeout(400)
  check('2. Hindi and English words both show in live words', await has(p.getByText('Take this iron tablet')) && await has(p.getByText('aapka blood test karwa lijiye')))
  await tap(/Stop$/); await p.waitForTimeout(1800)

  // ---- 3. Quick check suggests questions from the recording
  check('3. Quick check suggests questions', await has(p.getByText('Questions to ask before you leave')))
  check('3. Medicine said, no times a day → suggests asking', await has(p.getByText('How many times a day should I take the medicine?')))
  check('3. Medicine said, no duration → suggests asking', await has(p.getByText('For how many days or months should I take it?')))
  check('3. Test said, no when → suggests asking', await has(p.getByText('When and where should I get the test done?')))
  check('3. Unclear words → ask again', await has(p.getByText('aur woh wali dawai bhi', { exact: false })))
  const addBtn = p.getByRole('button', { name: /^Add to my questions/ })
  const before = await addBtn.count()
  if (before) { await addBtn.first().click(); await p.waitForTimeout(300) }
  check('3. A suggestion can be added to her questions', before > 0 && await has(p.getByText('Added', { exact: false })))
  check('3. The old quick question is still there', await has(p.getByText('How long should you take the iron tablets?')))
  await p.screenshot({ path: 'tests/shots/dec19-quickcheck.png', fullPage: true })
  await p.getByRole('radio', { name: '3 months' }).click(); await p.waitForTimeout(600)
  await tap('Next: add my prescription')

  // ---- 4. The prescription photo is really read on the phone
  await p.locator('input[type=file]:not([capture])').setInputFiles(rxPhoto)
  const read = await has(p.getByText('Read from your photo'), 90000)
  check('4. Photo is read on the phone (not the example)', read && !(await p.getByText('Simulated · example only').count()))
  const vals = await p.getByRole('textbox', { name: /^Line \d$/ }).evaluateAll((els) => els.map((e) => e.value))
  check('4. Medicine line read', vals.some((v) => /Ferrous.*30 days/i.test(v)), vals.join(' | '))
  check('4. Second medicine read', vals.some((v) => /Calcium/i.test(v)))
  check('4. Test line read', vals.some((v) => /CBC|Hb/i.test(v)))
  check('4. Next visit read', vals.some((v) => /Review after 4 weeks/i.test(v)))
  await p.screenshot({ path: 'tests/shots/dec19-rx-read.png', fullPage: true })
  await tap('Make my care plan'); await p.waitForTimeout(900)

  // ---- 5. My plan: Share / Download report next to "See my reminders" and "Add a document"
  check('5. My plan keeps "See my reminders" and "Add a document"', await has(p.getByRole('button', { name: 'See my reminders' })) && await has(p.getByRole('button', { name: 'Add a document' })))
  const rep = p.getByRole('button', { name: 'Share or download report' })
  check('5. My plan has "Share or download report"', await has(rep))
  if (await rep.count()) {
    await rep.click(); await p.waitForTimeout(400)
    const name = await download(() => p.getByRole('dialog').getByRole('button', { name: 'Download', exact: true }).click())
    check('5. Report downloads as a picture', name === 'sahchari-report.png', name)
  }
} catch (e) { check('run finished: ' + e.message.split('\n')[0], false) }
check('No page errors', errs.length === 0, errs.join(' | '))
console.log(fails ? `${fails} FAILED` : 'ALL PASS')
await b.close(); server.close()
