// Can Sahchari be added to the home screen like an app? Uses Chrome's own installability check.
// Run: node tests/installable.mjs [url]   (default https://sahchari-app.vercel.app/)
import { chromium } from 'playwright-core'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const url = process.argv[2] || 'https://sahchari-app.vercel.app/'
// A normal (not private) browser profile: Chrome never offers installs in private windows
const dir = mkdtempSync(join(tmpdir(), 'sahchari-install-'))
const ctx = await chromium.launchPersistentContext(dir, { channel: 'chrome', headless: true, args: ['--mute-audio'], viewport: { width: 390, height: 844 } })
const p = ctx.pages()[0] || await ctx.newPage()
await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(2500)
const cdp = await ctx.newCDPSession(p)
const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors')
const man = await cdp.send('Page.getAppManifest').catch(() => ({}))
let parsed = {}; try { parsed = JSON.parse(man.data || '{}') } catch {}
const sw = await p.evaluate(async () => !!(navigator.serviceWorker && await navigator.serviceWorker.getRegistration()))
let fails = 0; const check = (n, ok, x = '') => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${x ? '  — ' + x : ''}`) }
check('Chrome finds no installability errors', installabilityErrors.length === 0, installabilityErrors.map((e) => e.errorId).join(', '))
check('App name is Sahchari', parsed.name === 'Sahchari', parsed.name)
check('Opens full screen (standalone)', parsed.display === 'standalone', parsed.display)
check('Has 192 and 512 icons', ['192x192', '512x512'].every((s) => (parsed.icons || []).some((i) => i.sizes === s)))
check('Offline helper (service worker) running', sw)
// the app still works after the helper is installed (reload)
await p.reload({ waitUntil: 'networkidle' })
check('App still opens after reload', await p.getByText('Choose your language').first().isVisible())
await ctx.setOffline(true); await p.reload().catch(() => {}); await p.waitForTimeout(1500)
check('Opens with no internet (saved copy)', await p.getByText('Choose your language').first().isVisible().catch(() => false))
await ctx.setOffline(false)
console.log(fails ? `${fails} FAILED` : 'ALL PASS')
await ctx.close(); rmSync(dir, { recursive: true, force: true })
