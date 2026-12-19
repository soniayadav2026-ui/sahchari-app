// Live site sign-up screen: Google plus a phone-number field. While SMS codes are off, the field shows
// with a "coming soon" note and Send code stays off. Run: node tests/live-signup.mjs [url]
import { chromium } from 'playwright-core'
const url = process.argv[2] || 'https://sahchari-app.vercel.app/'
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] })
const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage()
await p.goto(url, { waitUntil: 'networkidle' })
await p.getByRole('radio', { name: 'English' }).click(); await p.getByRole('button', { name: 'Next' }).click(); await p.waitForTimeout(2000)
await p.getByRole('button', { name: 'Let’s start' }).click(); await p.waitForTimeout(500)
let fails = 0; const check = (n, ok) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}`) }
check('Google button shown', (await p.getByRole('button', { name: 'Continue with Google' }).count()) === 1)
check('Phone number field shown', (await p.getByLabel('Phone number (+91)').count()) === 1)
if (await p.getByLabel('Phone number (+91)').count()) await p.getByLabel('Phone number (+91)').fill('98765 43210')
check('"Coming soon" note shown', (await p.getByText('Codes by SMS are coming soon. Please use Google for now.').count()) === 1)
const send = p.getByRole('button', { name: 'Send code' })
check('Send code is off while SMS is not set up', (await send.count()) === 1 && await send.isDisabled())
check('Voice caption no longer mentions email', !(await p.getByText(/email/i).count()))
await p.screenshot({ path: 'tests/shots/live-signup.png' })
console.log(fails ? `${fails} FAILED` : 'ALL PASS')
await b.close()
