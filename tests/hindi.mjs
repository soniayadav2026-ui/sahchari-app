// Hindi walk-through: screenshots of key screens at 360x800 and a check for sideways overflow.
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFileSync, mkdirSync } from 'node:fs'
mkdirSync('tests/shots-hi', { recursive: true })
const html = readFileSync('dist-artifact/index.html')
const server = createServer((_q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html) })
await new Promise((r) => server.listen(4318, '127.0.0.1', r))
const b = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio'] })
const p = await (await b.newContext({ viewport: { width: 360, height: 800 }, deviceScaleFactor: 2 })).newPage()
const over = []
const shot = async (n) => { await p.waitForTimeout(500); if (await p.evaluate(() => [...document.querySelectorAll('main, body')].some((m) => m.scrollWidth > m.clientWidth + 1))) over.push(n); await p.screenshot({ path: `tests/shots-hi/${n}.png` }) }
const tap = async (name, exact) => { await p.getByRole('button', { name, exact }).first().click(); await p.waitForTimeout(400) }
await p.goto('http://127.0.0.1:4318/')
await p.getByRole('radio', { name: 'हिंदी' }).click(); await shot('1-lang')
await tap('आगे'); await p.waitForTimeout(1800); await shot('2-greet')
await p.getByRole('button').filter({ hasText: /शुरू/ }).first().click(); await p.waitForTimeout(400)
await p.getByRole('checkbox').check(); await p.getByRole('button').filter({ hasText: /डेमो/ }).first().click(); await p.waitForTimeout(500)
await p.locator('#name').fill('रिया'); await p.getByRole('radio', { name: '35-44' }).click(); await shot('3-about')
await tap('आगे'); for (const d of '12341234') await tap(d, true); { const nn = p.getByRole('button', { name: 'अभी नहीं' }); await nn.waitFor({ timeout: 3000 }).then(() => nn.click()).catch(() => {}) }
await p.waitForTimeout(800); await shot('4-home')
await p.getByRole('button').filter({ hasText: /सामान्य/ }).first().click(); await p.waitForTimeout(900); await shot('5-life')
await p.getByRole('radio').first().click(); await p.getByRole('button').filter({ hasText: /जाँच/ }).last().click(); await p.waitForTimeout(500); await shot('6-check')
await p.getByRole('button', { name: 'मेरी प्रगति', exact: true }).click(); await shot('7-progress')
await p.getByRole('button', { name: 'मेरी प्रोफ़ाइल', exact: true }).click().catch(async () => { await p.getByRole('button', { name: 'होम', exact: true }).click(); await p.waitForTimeout(500); await p.locator('main button').first().click() }); await shot('8-profile')
console.log('overflow on:', over.length ? over.join(', ') : 'none')
await b.close(); server.close()
