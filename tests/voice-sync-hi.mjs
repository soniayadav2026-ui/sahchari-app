// Hindi: the spoken words match the Hindi screen, and Hindi answers act on it.
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
const html = readFileSync('dist-artifact/index.html')
const server = createServer((_q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html) })
await new Promise((r) => server.listen(4323, '127.0.0.1', r))
const b = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio'] })
const ctx = await b.newContext({ viewport: { width: 360, height: 800 } })
await ctx.addInitScript(() => {
  window.__spoken = []; window.__lang = []; window.__say = ''
  const finals = new Set(), states = new Set()
  const dictation = { start: (o) => { window.__lang.push(o && o.language); setTimeout(() => finals.forEach((h) => h({ text: window.__say })), 200); return Promise.resolve() }, stop: () => { states.forEach((h) => h({ state: 'idle', reason: 'stopped' })); return Promise.resolve() }, onFinal: (h) => { finals.add(h); return () => finals.delete(h) }, onState: (h) => { states.add(h); return () => states.delete(h) } }
  const tts = { speak: (t, o) => { window.__spoken.push('[' + o.language + '] ' + t); return new Promise(() => {}) }, stop: () => Promise.resolve(), onState: () => () => {} }
  window.claude = { use: async (n) => (n === 'dictation' ? dictation : n === 'tts' ? tts : null) }
  localStorage.setItem('sahchari:voiceNoticeSeen', '1')
})
const p = await ctx.newPage()
const tap = async (name, exact) => { await p.getByRole('button', { name, exact }).first().click(); await p.waitForTimeout(450) }
const say = async (w) => { await p.evaluate((x) => { window.__say = x }, w); await tap('बोलें', true); await p.waitForTimeout(1200) }
await p.goto('http://127.0.0.1:4323/')
await p.getByRole('radio', { name: 'हिंदी' }).click(); await tap('आगे'); await p.waitForTimeout(1800)
await p.getByRole('button').filter({ hasText: /शुरू/ }).first().click(); await p.waitForTimeout(400)
await p.getByRole('checkbox').check(); await p.getByRole('button').filter({ hasText: /डेमो/ }).first().click(); await p.waitForTimeout(500)
await p.locator('#name').fill('रिया'); await p.getByRole('radio', { name: '35-44' }).click(); await tap('आगे')
for (const d of '12341234') await tap(d, true); { const nn = p.getByRole('button', { name: 'अभी नहीं' }); await nn.waitFor({ timeout: 3000 }).then(() => nn.click()).catch(() => {}) }
await p.waitForTimeout(800)
await say('जाँच'); const atLife = await p.getByText('क्या आपको अभी भी पीरियड आते हैं?').count()
await say('हाँ'); const yesPicked = await p.getByRole('radio', { name: 'हाँ' }).getAttribute('aria-checked')
await p.getByRole('button').filter({ hasText: /जाँच शुरू/ }).click(); await p.waitForTimeout(700)
const q1 = (await p.evaluate(() => window.__spoken.at(-1)))
await say('दो'); const two = await p.locator('main [role=radio][aria-checked=true]').innerText()
console.log('"जाँच" on Home opens the check      :', atLife > 0)
console.log('"हाँ" selects हाँ                      :', yesPicked === 'true')
console.log('Q1 read aloud                        :', q1)
console.log('"दो" selects answer 2                 :', two.replace(/\s+/g, ' '))
console.log('Listening language asked for         :', [...new Set(await p.evaluate(() => window.__lang))].join(', '))
await b.close(); server.close()
