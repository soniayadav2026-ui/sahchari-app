// Voice ↔ screen sync audit, inside a stand-in Claude viewer.
// On each screen: what is on screen, what Sahchari SAYS, then we "say" the word she suggests and record what happened.
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFileSync, writeFileSync } from 'node:fs'
const LANG = process.argv[2] || 'en'
const html = readFileSync('dist-artifact/index.html')
const server = createServer((_q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html) })
await new Promise((r) => server.listen(4322, '127.0.0.1', r))
const b = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio'] })
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, permissions: ['microphone'] })
await ctx.addInitScript(() => {
  window.__spoken = []; window.__say = ''
  const finals = new Set(), states = new Set(), tstates = new Set()
  const dictation = {
    start: () => { states.forEach((h) => h({ state: 'listening' })); setTimeout(() => finals.forEach((h) => h({ text: window.__say })), 200); return Promise.resolve() },
    stop: () => { states.forEach((h) => h({ state: 'idle', reason: 'stopped' })); return Promise.resolve() },
    onFinal: (h) => { finals.add(h); return () => finals.delete(h) }, onState: (h) => { states.add(h); return () => states.delete(h) },
  }
  const tts = { speak: (text) => { window.__spoken.push(text); return new Promise(() => {}) }, stop: () => Promise.resolve(), onState: (h) => { tstates.add(h); return () => tstates.delete(h) } }
  window.claude = { use: async (n) => (n === 'dictation' ? dictation : n === 'tts' ? tts : null) }
  localStorage.setItem('sahchari:voiceNoticeSeen', '1')
})
const p = await ctx.newPage()
const tap = async (n, exact) => { await p.getByRole('button', { name: n, exact }).first().click(); await p.waitForTimeout(450) }
const rows = []
const screenText = async () => (await p.locator('main').first().innerText()).split('\n').filter(Boolean).slice(0, 3).join(' / ').slice(0, 90)
const lastSpoken = async () => (await p.evaluate(() => window.__spoken.at(-1) || '(nothing)'))
const heading = async () => (await p.locator('header, [data-topbar]').first().innerText().catch(() => '')).split('\n')[0]
async function audit(name, word) {
  await p.waitForTimeout(500)
  const shown = await screenText(); const spoken = await lastSpoken()
  let result = '—'
  if (word !== undefined) {
    const before = (await p.locator('body').innerText()) + (await p.locator('[role=radio][aria-checked=true]').allInnerTexts()).join('|') + (await p.locator('[role=radio][aria-checked=true]').count())
    await p.evaluate((w) => { window.__say = w }, word)
    await p.getByRole('button', { name: LANG === 'hi' ? 'बोलें' : 'Speak', exact: true }).click(); await p.waitForTimeout(1300)
    const after = (await p.locator('body').innerText()) + (await p.locator('[role=radio][aria-checked=true]').allInnerTexts()).join('|') + (await p.locator('[role=radio][aria-checked=true]').count())
    const toast = (await p.locator('[role=status], [role=alert]').allInnerTexts()).join(' ').replace(/\s+/g, ' ').slice(0, 70)
    const picked = (await p.locator('main [role=radio][aria-checked=true]').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') || e.textContent))).map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean)
    result = before === after ? 'nothing changed' : picked.length && (await screenText()) === shown ? 'selected: ' + picked.join(', ') : (await screenText()).slice(0, 60) + (toast ? '  [' + toast + ']' : '')
  }
  rows.push({ screen: name, shown, spoken, said: word ?? '', result })
}
await p.goto('http://127.0.0.1:4322/')
await p.getByRole('radio', { name: 'English' }).click(); await p.getByRole('button', { name: 'Next' }).click(); await p.waitForTimeout(1900)
await tap('Let’s start'); await p.getByRole('checkbox').check(); await tap('Use demo account')
await p.locator('#name').fill('Asha'); await p.getByRole('radio', { name: '25-34' }).click(); await tap('Next')
for (const d of '11111111') await tap(d, true); { const nn = p.getByRole('button', { name: 'Not now' }); await nn.waitFor({ timeout: 3000 }).then(() => nn.click()).catch(() => {}) }
await p.waitForTimeout(800)
await audit('Home', 'check')
await audit('Life stage', 'yes')
await tap('Start the check'); await audit('Check Q1', 'two')
await tap('Next'); await audit('Check Q2', 'two')
// jump to a "worth" result via testing tools
await p.getByRole('button', { name: 'Home', exact: true }).click(); await p.waitForTimeout(400)
await p.getByRole('button', { name: 'My profile' }).click(); await p.waitForTimeout(300); await tap('Testing tools'); await tap('2 · Worth getting checked')
await audit('Result (worth)', 'yes')
await p.getByRole('button', { name: 'Home', exact: true }).click(); await p.waitForTimeout(400)
await tap('I’m seeing a doctor'); await p.waitForTimeout(900)
await audit('Visit kit', 'save')
if (await p.getByRole('button', { name: 'Save my visit' }).count()) await tap('Save my visit')
await audit('At the visit', 'record')
if (await p.getByRole('button', { name: 'Start recording' }).count()) await tap('Start recording')
await audit('Record?', 'no')
writeFileSync(`tests/voice-sync-${LANG}.json`, JSON.stringify(rows, null, 1))
for (const r of rows) console.log(`\n■ ${r.screen}\n  on screen : ${r.shown}\n  SAYS      : ${r.spoken}\n  she says  : "${r.said}" → ${r.result}`)
await b.close(); server.close()
