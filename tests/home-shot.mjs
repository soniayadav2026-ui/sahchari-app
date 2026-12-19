// Screenshot of Home (demo build) in English and Hindi. Run: node tests/home-shot.mjs <name>
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
const html = readFileSync('dist-artifact/index.html')
const server = createServer((_q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html) })
await new Promise((r) => server.listen(4324, '127.0.0.1', r))
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] })
const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage()
const tap = async (n, exact) => { await p.getByRole('button', { name: n, exact }).first().click(); await p.waitForTimeout(350) }
await p.goto('http://127.0.0.1:4324/'); await p.getByRole('radio', { name: 'English' }).click(); await tap('Next'); await p.waitForTimeout(1800); await tap('Let’s start')
await p.getByRole('checkbox').check(); await tap('Use demo account')
await p.locator('#name').fill('Asha'); await p.getByRole('radio', { name: '25-34' }).click(); await tap('Next')
for (const d of '11111111') await tap(d, true)
const nn = p.getByRole('button', { name: 'Not now' }); await nn.waitFor({ timeout: 3000 }).then(() => nn.click()).catch(() => {})
await p.waitForTimeout(1200)
console.log('EN heading:', await p.getByRole('heading').first().innerText())
await p.screenshot({ path: `tests/shots/home-${process.argv[2]}-en.png` })
await p.getByRole('button', { name: /profile/i }).first().click(); await p.waitForTimeout(400)
await p.getByRole('button', { name: /^Language/ }).click(); await p.waitForTimeout(300)
await p.getByRole('button', { name: 'होम' }).first().click().catch(async () => { await p.goBack() }); await p.waitForTimeout(800)
console.log('HI heading:', await p.getByRole('heading').first().innerText())
await p.screenshot({ path: `tests/shots/home-${process.argv[2]}-hi.png` })
await b.close(); server.close()
