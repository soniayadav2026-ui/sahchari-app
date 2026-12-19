// Sign-in (Google or phone + code) and unlock (PIN or fingerprint/face) in the demo build.
// Run A: Chrome with a stand-in fingerprint reader (Chrome's virtual authenticator) → the real WebAuthn check.
// Run B: no fingerprint reader → the labelled pretend check (demo builds only).
// Run: npm run build:artifact && node tests/auth-unlock.mjs
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
const html = readFileSync(process.argv[2] || 'dist-artifact/index.html')
const server = createServer((_q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html) })
await new Promise((r) => server.listen(4323, '127.0.0.1', r))
const URL = 'http://localhost:4323/'
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] })
let fails = 0
const check = (name, ok) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`) }
const has = async (p, loc) => { try { await loc.first().waitFor({ state: 'visible', timeout: 3000 }); return true } catch { return false } }

async function run(label, withReader) {
  console.log(`\n== ${label}`)
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } })
  // Run B: this PC may have Windows Hello, so hide it to act like a phone without a fingerprint reader
  if (!withReader) await ctx.addInitScript(() => { if (window.PublicKeyCredential) PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable = async () => false })
  const p = await ctx.newPage()
  const tap = async (n, exact) => { await p.getByRole('button', { name: n, exact }).first().click({ timeout: 5000 }); await p.waitForTimeout(350) }
  let cdp, authId
  if (withReader) {
    cdp = await ctx.newCDPSession(p); await cdp.send('WebAuthn.enable')
    ;({ authenticatorId: authId } = await cdp.send('WebAuthn.addVirtualAuthenticator', { options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } }))
  }
  try {
    await p.goto(URL); await p.getByRole('radio', { name: 'English' }).click(); await tap('Next'); await p.waitForTimeout(1800); await tap('Let’s start')
    check('Sign up offers Google', await has(p, p.getByRole('button', { name: 'Continue with Google' })))
    check('Sign up offers a phone number field', await has(p, p.getByLabel('Phone number (+91)')))
    check('No email field', !(await p.getByLabel(/email/i).count()))
    await p.getByRole('checkbox').check()
    await p.getByLabel('Phone number (+91)').fill('12345'); await tap('Send code')
    check('Short number is refused', await has(p, p.getByText('Please enter a 10-digit mobile number.')))
    await p.getByLabel('Phone number (+91)').fill('98765 43210'); await tap('Send code')
    check('Code screen shows the demo test-code note', await has(p, p.getByText('Demo: type 123456. No SMS was sent.')))
    await p.locator('#otp').fill('111111'); await tap('Check code')
    check('Wrong code is refused', await has(p, p.getByText('That code didn’t match', { exact: false })))
    await p.locator('#otp').fill('123456'); await tap('Check code')
    check('Right code signs in (About you)', await has(p, p.locator('#name')))
    await p.locator('#name').fill('Asha'); await p.getByRole('radio', { name: '25-34' }).click(); await tap('Next')
    for (const d of '11111111') await tap(d, true)
    check('After the PIN, fingerprint or face unlock is offered', await has(p, p.getByRole('heading', { name: 'Unlock with fingerprint or face?' })))
    check(withReader ? 'No pretend note when the phone can check' : 'Pretend check is labelled', withReader ? !(await p.getByText('Demo: this is a pretend check', { exact: false }).count()) : await has(p, p.getByText('Demo: this is a pretend check', { exact: false })))
    await tap('Turn on', true); await p.waitForTimeout(600)
    check('Turned on → Home', await has(p, p.getByText('Fingerprint or face unlock is on.')))
    if (withReader) check('A key was made on the fingerprint reader', (await cdp.send('WebAuthn.getCredentials', { authenticatorId: authId })).credentials.length === 1)
    await p.reload(); await p.waitForTimeout(1000)
    check('Reload → lock screen offers fingerprint unlock', await has(p, p.getByRole('button', { name: 'Unlock with fingerprint or face' })))
    if (withReader) {
      await cdp.send('WebAuthn.setUserVerified', { authenticatorId: authId, isUserVerified: false })
      await tap('Unlock with fingerprint or face'); await p.waitForTimeout(500)
      check('Failed fingerprint keeps it locked and says so', await has(p, p.getByText('That didn’t work. Try again, or use your PIN.')) && (await p.getByText('Enter your PIN').count()) > 0)
      await cdp.send('WebAuthn.setUserVerified', { authenticatorId: authId, isUserVerified: true })
    }
    await tap('Unlock with fingerprint or face'); await p.waitForTimeout(700)
    check('Fingerprint unlocks', !(await p.getByText('Enter your PIN').count()))
    await p.getByRole('button', { name: /Profile|My profile/ }).first().click(); await p.waitForTimeout(500)
    check('Profile shows fingerprint unlock On', await has(p, p.getByRole('button', { name: /Fingerprint or face unlock\s*On/ })))
    await p.getByRole('button', { name: /Fingerprint or face unlock/ }).click(); await p.waitForTimeout(400)
    await p.reload(); await p.waitForTimeout(1000)
    check('Turned off → lock screen shows PIN only', !(await p.getByRole('button', { name: 'Unlock with fingerprint or face' }).count()) && (await p.getByText('Enter your PIN').count()) > 0)
    for (const d of '1111') await tap(d, true)
    check('PIN still unlocks', !(await p.getByText('Enter your PIN').count()))
  } catch (e) { check('run finished: ' + e.message.split('\n')[0], false) }
  await ctx.close()
}
await run('A: phone can check fingerprint/face (real check)', true)
await run('B: no fingerprint reader (pretend check, demo only)', false)
// Google in the demo build opens the demo account (labelled preview)
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage()
  await p.goto(URL); await p.getByRole('radio', { name: 'English' }).click(); await p.getByRole('button', { name: 'Next' }).click(); await p.waitForTimeout(1800)
  await p.getByRole('button', { name: 'Let’s start' }).click(); await p.getByRole('checkbox').check()
  check('Demo note explains the preview', await has(p, p.getByText('Demo: Google and phone sign-in are shown as a preview', { exact: false })))
  await p.getByRole('button', { name: 'Continue with Google' }).click(); await p.waitForTimeout(700)
  check('Demo Google opens the demo account', await has(p, p.locator('#name')))
  await ctx.close()
}
console.log(fails ? `\n${fails} FAILED` : '\nALL PASS')
await b.close(); server.close()
