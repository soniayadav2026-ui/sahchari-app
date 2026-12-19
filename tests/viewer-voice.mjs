// Speak button and read-aloud inside the Claude viewer (stand-in dictation + tts).
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
const html = readFileSync('dist-artifact/index.html')
const server = createServer((_q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html) })
await new Promise((r) => server.listen(4321, '127.0.0.1', r))
const b = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio'] })
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } })
await ctx.addInitScript(() => {
  window.__log = []
  const finals = new Set(), states = new Set(), tstates = new Set()
  const dictation = {
    start: (o) => { window.__log.push('dictation.start ' + JSON.stringify(o || {})); states.forEach((h) => h({ state: 'listening' })); setTimeout(() => finals.forEach((h) => h({ text: 'two' })), 300); return Promise.resolve() },
    stop: () => { window.__log.push('dictation.stop'); states.forEach((h) => h({ state: 'idle', reason: 'stopped' })); return Promise.resolve() },
    onFinal: (h) => { finals.add(h); return () => finals.delete(h) }, onState: (h) => { states.add(h); return () => states.delete(h) },
  }
  const tts = { speak: (text, o) => { window.__log.push('tts.speak[' + (o && o.language) + '] ' + text.slice(0, 40)); tstates.forEach((h) => h({ state: 'speaking' })); return new Promise(() => {}) }, stop: () => { window.__log.push('tts.stop'); tstates.forEach((h) => h({ state: 'idle' })); return Promise.resolve() }, onState: (h) => { tstates.add(h); return () => tstates.delete(h) } }
  window.claude = { use: async (n) => (n === 'dictation' ? dictation : n === 'tts' ? tts : null) }
  navigator.share = async () => { throw new DOMException('x', 'NotAllowedError') }
})
const p = await ctx.newPage(); const tap = async (n, exact) => { await p.getByRole('button', { name: n, exact }).first().click(); await p.waitForTimeout(400) }
await p.goto('http://127.0.0.1:4321/')
await p.getByRole('radio', { name: 'English' }).click(); await p.getByRole('radio', { name: 'Tap only' }).click()
await tap('Next'); await p.waitForTimeout(1800); await tap('Let’s start')
await p.getByRole('checkbox').check(); await tap('Use demo account')
await p.locator('#name').fill('Asha'); await p.getByRole('radio', { name: '25-34' }).click(); await tap('Next')
for (const d of '11111111') await tap(d, true); { const nn = p.getByRole('button', { name: 'Not now' }); await nn.waitFor({ timeout: 3000 }).then(() => nn.click()).catch(() => {}) }
await p.waitForTimeout(700); await tap('Is this normal?'); await p.waitForTimeout(800)
const autoSpoke = (await p.evaluate(() => window.__log)).some((l) => l.startsWith('tts.speak'))
// Speak button → privacy notice → listen → "two" picks option 2
await tap('Speak', true)
const notice = await p.getByText('Claude’s own speech-to-text service').count()
await p.getByRole('dialog').getByRole('button').last().click(); await p.waitForTimeout(1200)
const picked = await p.getByRole('radio', { name: 'Stopped more than a year ago' }).getAttribute('aria-checked')
// Hear this works even with Tap only, and turns into Stop
await tap('Hear this'); const stopShown = await p.getByRole('button', { name: 'Stop reading' }).count()
await tap('Stop reading')
const log = await p.evaluate(() => window.__log)
console.log('No automatic reading with "Tap only":', !autoSpoke)
console.log('Notice names Claude speech service  :', notice > 0)
console.log('Said "two" → option 2 chosen         :', picked === 'true')
console.log('Hear this → Stop button shown        :', stopShown > 0)
console.log('Viewer calls:', log.join(' | '))
await b.close(); server.close()
