// Screenshots the developer scene gallery (needs: npx vite --port 4400 running).
import { chromium } from 'playwright-core'
const b = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio'] })
const p = await (await b.newContext({ viewport: { width: 1476, height: 1250 }, reducedMotion: 'reduce' })).newPage()
await p.goto('http://127.0.0.1:4400/dev/gallery.html'); await p.waitForTimeout(2500)
await p.screenshot({ path: process.argv[2] || 'tests/gallery.png', fullPage: true })
await p.goto('http://127.0.0.1:4400/dev/gallery.html?woman=1'); await p.waitForTimeout(1500)
await p.screenshot({ path: process.argv[3] || 'tests/gallery-woman.png', clip: { x: 0, y: 0, width: 1200, height: 525 } })
await b.close()
