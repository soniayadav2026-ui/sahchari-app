// Checks the real build: Google button present, and it hands off to Supabase -> Google (no fake form).
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFileSync, existsSync } from 'node:fs'
import { extname, join } from 'node:path'
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }
const server = createServer((q, r) => { let f = join('dist', q.url.split('?')[0]); if (!existsSync(f) || f.endsWith('dist') || f.endsWith('dist\\')) f = 'dist/index.html'; r.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)) })
await new Promise((r) => server.listen(4319, '127.0.0.1', r))
const b = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio'] })
const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage()
await p.goto('http://127.0.0.1:4319/')
await p.getByRole('radio', { name: 'English' }).click(); await p.getByRole('button', { name: 'Next' }).click(); await p.waitForTimeout(2200)
await p.getByRole('button', { name: 'Let’s start' }).click(); await p.waitForTimeout(500)
const google = await p.getByRole('button', { name: /Google/ }).count()
const demo = await p.getByRole('button', { name: /demo/i }).count()
await p.getByRole('checkbox').check()
const [req] = await Promise.all([p.waitForRequest((r) => r.url().includes('/auth/v1/authorize') || r.url().includes('accounts.google.com'), { timeout: 10000 }).catch(() => null), p.getByRole('button', { name: /Google/ }).click()])
await p.waitForTimeout(2500)
const u = new URL(p.url())
console.log('Google button:', google, '| demo button shown:', demo)
console.log('Went to:', req ? new URL(req.url()).host + new URL(req.url()).pathname : 'nothing', '| PKCE:', req ? new URL(req.url()).searchParams.get('code_challenge_method') : '-')
console.log('Landed on:', u.host + u.pathname)
console.log('Page says:', (await p.locator('body').innerText()).slice(0, 160).replace(/\s+/g, ' '))
await b.close(); server.close()
