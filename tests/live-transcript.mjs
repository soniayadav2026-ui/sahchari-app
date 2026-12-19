// Live transcript on the recording screen (screen 10). A stand-in for the browser's speech service
// "hears" two sentences. Checks: off until she agrees; words appear live; pause and stop end listening;
// the words are kept with the visit and shown on "What was said".
// Run: npm run build:artifact && node tests/live-transcript.mjs [width height]
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
const html = readFileSync('dist-artifact/index.html')
const server = createServer((_q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html) })
await new Promise((r) => server.listen(4326, '127.0.0.1', r))
const [W = '390', H = '844'] = process.argv.slice(2)
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] })
const ctx = await b.newContext({ viewport: { width: +W, height: +H }, permissions: ['microphone'] })
await ctx.addInitScript(() => {
  window.__sr = { starts: [], aborts: 0 }
  const said = ['Take one tablet after food.', 'Come back in three months.']
  class FakeSR {
    start() {
      window.__sr.starts.push(this.lang); this.alive = true; let k = 0
      const say = () => {
        if (!this.alive || k >= said.length) return
        const text = said[k++]
        const ev = (final, t) => ({ resultIndex: 0, results: [Object.assign([{ transcript: t }], { isFinal: final })] })
        this.onresult?.(ev(false, text.split(' ').slice(0, 2).join(' ')))
        setTimeout(() => { if (!this.alive) return; this.onresult?.(ev(true, text)); setTimeout(say, 500) }, 300)
      }
      setTimeout(say, 300)
    }
    abort() { this.alive = false; window.__sr.aborts++; setTimeout(() => this.onend?.(), 0) }
    stop() { this.abort() }
  }
  window.SpeechRecognition = FakeSR; window.webkitSpeechRecognition = FakeSR
})
const p = await ctx.newPage()
const tap = async (n, exact) => { await p.getByRole('button', { name: n, exact }).first().click(); await p.waitForTimeout(350) }
const sr = () => p.evaluate(() => window.__sr)
let fails = 0; const check = (n, ok, x = '') => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${x ? '  — ' + x : ''}`) }
const words = p.getByTestId('live-words')
try {
  await p.goto('http://127.0.0.1:4326/'); await p.getByRole('radio', { name: 'English' }).click(); await p.getByRole('radio', { name: 'Tap only' }).click()
  await tap('Next'); await p.waitForTimeout(1800); await tap('Let’s start')
  await p.getByRole('checkbox').check(); await tap('Use demo account')
  await p.locator('#name').fill('Asha'); await p.getByRole('radio', { name: '25-34' }).click(); await tap('Next')
  for (const d of '11111111') await tap(d, true)
  const nn = p.getByRole('button', { name: 'Not now' }); await nn.waitFor({ timeout: 3000 }).then(() => nn.click()).catch(() => {})
  await p.waitForTimeout(800); await tap('I’m seeing a doctor'); await p.waitForTimeout(800)
  await tap('Save my visit'); await tap('Start recording'); await tap('Yes', true); await p.waitForTimeout(1500)
  check('Recording screen offers "Show live words"', (await p.getByRole('button', { name: 'Show live words' }).count()) === 1)
  check('Not listening before she agrees', (await sr()).starts.length === 0)
  await tap('Show live words')
  check('Asks first, and says the sound may go to the speech service’s servers', (await p.getByText('It may send the sound to its own servers', { exact: false }).count()) === 1)
  await tap('Not now', true)
  check('"Not now" → still not listening', (await sr()).starts.length === 0 && (await words.count()) === 0)
  await tap('Show live words'); await tap('Yes, show live words'); await p.waitForTimeout(450)
  check('Listens in her language (English, India)', (await sr()).starts[0] === 'en-IN', JSON.stringify((await sr()).starts))
  await p.screenshot({ path: `tests/shots/live-interim-${W}.png` })
  await p.waitForTimeout(1600)
  const txt = await words.innerText()
  check('Words appear live on the screen', /Take one tablet after food\./.test(txt) && /Come back in three months\./.test(txt), txt.replace(/\n/g, ' | '))
  await p.screenshot({ path: `tests/shots/live-words-${W}.png` })
  const box = await p.locator('section[aria-label="Live transcript"]').boundingBox(); const stop = await p.getByRole('button', { name: /Stop$/ }).boundingBox()
  check('Transcript box fits above the Pause/Stop buttons', box && stop && box.y + box.height <= stop.y + 1, box && `box ${Math.round(box.y)}–${Math.round(box.y + box.height)}, buttons at ${Math.round(stop.y)}`)
  const a0 = (await sr()).aborts
  await tap('Pause'); await p.waitForTimeout(300)
  check('Pause stops listening and says so', (await sr()).aborts > a0 && (await p.getByText('Live words are paused.').count()) >= 1)
  const s0 = (await sr()).starts.length
  await tap('Resume'); await p.waitForTimeout(300)
  check('Resume listens again', (await sr()).starts.length === s0 + 1)
  const a1 = (await sr()).aborts
  await tap(/Stop$/); await p.waitForTimeout(1600)
  check('Stop ends listening', (await sr()).aborts > a1)
  await p.getByRole('radio', { name: '3 months' }).click(); await p.waitForTimeout(500)
  await tap('See full transcript')
  check('"What was said" shows her live words', (await p.getByText('Live words from your visit').count()) === 1 && (await p.getByText('Take one tablet after food.').count()) >= 1)
  await p.waitForTimeout(600); await p.screenshot({ path: `tests/shots/live-saved-${W}.png` })
} catch (e) { check('run finished: ' + e.message.split('\n')[0], false) }
console.log(fails ? `${fails} FAILED` : 'ALL PASS')
await b.close(); server.close()
