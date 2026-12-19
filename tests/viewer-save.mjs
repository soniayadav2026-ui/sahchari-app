// Share card inside the Claude viewer (stand-in): accepted, declined, unavailable.
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
const html = readFileSync('dist-artifact/index.html')
const server = createServer((_q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html) })
await new Promise((r) => server.listen(4320, '127.0.0.1', r))
const b = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio'] })
for (const mode of ['accept', 'decline', 'none']) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } })
  await ctx.addInitScript((m) => { navigator.share = async () => { throw new DOMException('blocked in frame', 'NotAllowedError') }; window.claude = { use: async (n) => { console.log('use(' + n + ')'); if (n !== 'downloads') return null; return m === 'none' ? null : { save: async (r) => { console.log('save ' + r.filename); if (m === 'decline') throw { code: 'declined', message: '' }; return { status: 'saved' } } } } } }, mode)
  const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('  page error:', e.message)); p.on('console', (m) => console.log('  console:', m.text().slice(0, 120))); const tap = async (n) => { await p.getByRole('button', { name: n }).first().click(); await p.waitForTimeout(400) }
  await p.goto('http://127.0.0.1:4320/'); await p.getByRole('radio', { name: 'English' }).click(); await tap('Next'); await p.waitForTimeout(1800); await tap('Let’s start')
  await p.getByRole('checkbox').check(); await tap('Use demo account')
  await p.locator('#name').fill('Asha'); await p.getByRole('radio', { name: '25-34' }).click(); await tap('Next')
  for (const d of '11111111') await p.getByRole('button', { name: d, exact: true }).click(); { const nn = p.getByRole('button', { name: 'Not now' }); await nn.waitFor({ timeout: 3000 }).then(() => nn.click()).catch(() => {}) }
  await p.waitForTimeout(800); await tap('Is this normal?'); await p.waitForTimeout(800)
  await tap('My profile').catch(() => {}); 
  await p.getByRole('button', { name: 'Home', exact: true }).click(); await p.waitForTimeout(400)
  await p.getByRole('button', { name: 'Asha'.slice(0,0) + 'My profile' }).click(); await p.waitForTimeout(300)
  await tap('Testing tools'); await tap('3 · Please see a doctor soon'); await tap('Send a card to someone you trust'); const t0 = Date.now(); await tap('Share card')
  await p.waitForTimeout(1500); console.log('  took', Date.now() - t0, 'ms', '| fonts:', await p.evaluate(() => document.fonts.status))
  await p.screenshot({ path: 'tests/viewer-' + mode + '.png' })
  console.log('  window.claude:', await p.evaluate(() => typeof window.claude), '| screen buttons:', (await p.getByRole('button').allInnerTexts()).slice(-4).join(' / '))
  const body = await p.locator('body').innerText()
  const res = body.includes('Card saved as a picture') ? 'says SAVED' : body.includes('could not be sent or saved') ? 'says COULD NOT SAVE' : body.includes('Nothing was sent') ? 'says CANCELLED, nothing sent' : 'other: ' + body.slice(0, 80)
  console.log(mode.padEnd(8), '→', res)
  await ctx.close()
}
await b.close(); server.close()
