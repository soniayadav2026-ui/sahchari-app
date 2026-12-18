// Live site sign-up screen: Google only while SMS codes are off.
// Run: node tests/live-signup.mjs [url]   (default https://sahchari-app.vercel.app/)
import { chromium } from 'playwright-core'
const url = process.argv[2] || 'https://sahchari-app.vercel.app/'
const b = await chromium.launch({ channel: 'chrome', headless: true })
const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage()
await p.goto(url, { waitUntil: 'networkidle' })
await p.getByRole('radio', { name: 'English' }).click(); await p.getByRole('button', { name: 'Next' }).click(); await p.waitForTimeout(2000)
await p.getByRole('button', { name: 'Let’s start' }).click(); await p.waitForTimeout(500)
const google = await p.getByRole('button', { name: 'Continue with Google' }).count()
const phone = await p.getByLabel('Phone number (+91)').count() + await p.getByText('or use your phone number').count() + await p.getByText('Codes by SMS are not switched on yet', { exact: false }).count() + await p.getByRole('button', { name: 'Send code' }).count()
console.log(`${google === 1 ? 'PASS' : 'FAIL'}  Google button shown`)
console.log(`${phone === 0 ? 'PASS' : 'FAIL'}  No phone option (phone parts found: ${phone})`)
await b.close()
