// First screen: voice starts off for a new user, so nothing is said until she picks "Voice on".
// Then the app speaks in her chosen language. Uses a stand-in for the viewer's read-aloud that finishes after 300 ms.
// Run: npm run build:artifact && node tests/lang-voice.mjs
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
const html = readFileSync(process.argv[2] || 'dist-artifact/index.html')
const server = createServer((_q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html) })
await new Promise((r) => server.listen(4322, '127.0.0.1', r))
const b = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio'] })
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } })
await ctx.addInitScript(() => {
  window.__log = []
  const st = new Set(); let timer
  const tts = {
    speak: (text, o) => { clearTimeout(timer); window.__log.push('[' + (o && o.language) + '] ' + text); st.forEach((h) => h({ state: 'speaking' })); return new Promise((res) => { timer = setTimeout(() => { st.forEach((h) => h({ state: 'idle' })); res() }, 300) }) },
    stop: () => { clearTimeout(timer); window.__log.push('stop'); st.forEach((h) => h({ state: 'idle' })); return Promise.resolve() },
    onState: (h) => { st.add(h); return () => st.delete(h) },
  }
  window.claude = { use: async (n) => (n === 'tts' ? tts : null) }
})
let fails = 0
const check = (name, ok, extra = '') => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  — ' + extra : ''}`) }
const p = await ctx.newPage()
const log = async () => { const l = await p.evaluate(() => window.__log.splice(0)); return l }
await p.goto('http://127.0.0.1:4322/'); await p.waitForTimeout(1500)
const start = await log(); console.log('On opening:', start)
check('Opening says nothing (voice starts off)', !start.some((l) => l.startsWith('[')))
check('Opening does not ask Voice on / Tap only yet', !start.some((l) => /Tap only|सिर्फ़ टैप/.test(l)))
check('Voice on / Tap only is hidden before a language is chosen', !(await p.getByRole('radio', { name: 'Tap only' }).count()))
await p.getByRole('radio', { name: 'हिंदी' }).click(); await p.waitForTimeout(800)
const hi = await log(); console.log('After choosing Hindi:', hi)
check('After Hindi: still silent, and "Tap only" is selected', !hi.some((l) => l.startsWith('[')) && (await p.getByRole('radio', { name: 'सिर्फ़ टैप' }).getAttribute('aria-checked')) === 'true')
check('After Hindi: no English speech', !hi.some((l) => l.startsWith('[en]')))
check('Voice on / Tap only now shown', (await p.getByRole('radio', { name: 'सिर्फ़ टैप' }).count()) === 1)
await p.getByRole('radio', { name: 'English' }).click(); await p.waitForTimeout(800)
const en = await log(); console.log('After choosing English:', en)
check('After English: still silent', !en.some((l) => l.startsWith('[')))
await p.getByRole('radio', { name: 'Tap only' }).click(); await p.waitForTimeout(500)
const tap = await log()
check('Tap only stops the voice and nothing more is said', tap.includes('stop') && !tap.some((l) => l.startsWith('[')), JSON.stringify(tap))
await p.getByRole('button', { name: 'Next' }).click(); await p.waitForTimeout(1200)
check('With Tap only, the next screen is not read aloud', !(await log()).some((l) => l.startsWith('[')))
console.log(fails ? `${fails} FAILED` : 'ALL PASS')
await b.close(); server.close()
