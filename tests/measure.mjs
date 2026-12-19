import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
const html = readFileSync(process.argv[2])
const server = createServer((_q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html) })
await new Promise((r) => server.listen(4330, '127.0.0.1', r))
const b = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio'] })
for (const [w, h, name] of [[360, 800, 'small phone'], [390, 844, 'phone 390x844'], [430, 932, 'large phone'], [1280, 800, 'laptop'], [1920, 1080, 'desktop']]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage()
  await p.goto('http://127.0.0.1:4330/'); await p.waitForTimeout(600)
  const box = await p.locator('.app-bg').first().boundingBox()
  console.log(`${name.padEnd(14)} window ${w}x${h} → app frame ${Math.round(box.width)}x${Math.round(box.height)}`)
  await p.screenshot({ path: `C:/Users/SoniaY/AppData/Local/Temp/claude/s/151016811167/scratchpad/size-${w}.png` })
}
await b.close(); server.close()
