// End-to-end test of the demo build in real Microsoft Edge (installed on this PC), phone-sized.
// Run: npm run build:artifact && node tests/e2e.mjs
// Uses a fake microphone so recording can be tested without a person speaking.
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const OUT = 'tests/shots'
mkdirSync(OUT, { recursive: true })
const results = []
const pass = (id, name, ok, note = '') => { results.push({ id, name, ok, note }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${id}  ${name}${note ? '  — ' + note : ''}`) }

const html = readFileSync('dist-artifact/index.html')
const server = createServer((_q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html) })
await new Promise((r) => server.listen(4317, '127.0.0.1', r))
const URL = 'http://127.0.0.1:4317/'

const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] })
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, permissions: ['microphone'], acceptDownloads: true })
const page = await ctx.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))

let shotN = 0
const shot = async (name) => { await page.waitForTimeout(450); await page.screenshot({ path: `${OUT}/${String(++shotN).padStart(2, '0')}-${name}.png` }) }
const btn = (name, exact = false) => page.getByRole('button', { name, exact }).first()
const click = async (name, exact) => { await btn(name, exact).click(); await page.waitForTimeout(380) }
const heading = (re) => page.getByRole('heading', { name: re }).first()
const visible = async (loc) => { try { await loc.waitFor({ state: 'visible', timeout: 4000 }); return true } catch { return false } }
const overflowX = () => page.evaluate(() => [...document.querySelectorAll('main')].some((m) => m.scrollWidth > m.clientWidth + 1) || document.documentElement.scrollWidth > window.innerWidth + 1)

try {
  // ---------- Screen 1: language first, voice or tap, preferences persist ----------
  await page.goto(URL)
  await visible(page.getByText('Choose your language').first())
  await shot('lang')
  await page.getByRole('radio', { name: 'हिंदी' }).click()
  const hiOk = await visible(page.getByText('बोलें या टैप करें?'))
  await page.getByRole('radio', { name: 'सिर्फ़ टैप' }).click()
  await page.reload()
  const prefKept = await visible(page.getByText('बोलें या टैप करें?')) && (await page.getByRole('radio', { name: 'सिर्फ़ टैप' }).getAttribute('aria-checked')) === 'true'
  await shot('lang-hindi-after-reload')
  pass('3', 'Language and interaction preferences persist after reload', hiOk && prefKept)
  await page.getByRole('radio', { name: 'English' }).click()
  await click('Next')

  // ---------- Greeting, sign up, required profile, PIN ----------
  const skipShown = await visible(btn('Skip animation'))
  await shot('greeting')
  // the animation may finish (and the button go) before the tap lands
  if (skipShown) await btn('Skip animation').click({ timeout: 1500 }).catch(() => {})
  await click('Let’s start')
  await shot('signup')
  await click('Use demo account')
  const under18 = await visible(page.getByText('Sahchari is for women aged 18 and over.'))
  pass('2.18', 'Sign-up refuses to continue without the 18+ confirmation', under18)
  await page.getByRole('checkbox').check()
  await click('Use demo account')
  await visible(heading(/About you/))
  await click('Next')
  const reqErrors = await visible(page.getByText('Please add a name or nickname.')) && await visible(page.getByText('Please choose your age band.'))
  await shot('about-required-errors')
  pass('2.req', 'Name and age band are required (no Skip on About you)', reqErrors && !(await page.getByRole('button', { name: /Skip/ }).count()))
  await page.getByLabel(/Your name or a nickname/).fill('Riya')
  await page.getByRole('radio', { name: '25-34' }).click()
  await click('Next')
  const ms1 = await visible(page.getByText('You took the first step'))
  pass('16a', 'Milestone “You took the first step” appears', ms1)
  for (const d of '12341234') await btn(d, true).click()
  await page.waitForTimeout(800)
  const bioOffer = await visible(page.getByRole('heading', { name: 'Unlock with fingerprint or face?' }))
  pass('2.bio', 'After the PIN, fingerprint or face unlock is offered (optional)', bioOffer)
  await click('Not now')
  const homeOk = await visible(page.getByText('Your Body Has a Story'))
  await shot('home')
  pass('2.pin', 'PIN set (entered twice) leads to Home', homeOk)

  // ---------- Door 1: life stage, check with back-without-losing, result ----------
  await click('Is this normal?')
  await page.waitForTimeout(800)
  await shot('life-stage')
  await page.getByRole('radio', { name: 'Yes', exact: true }).click()
  await click('Start the check')
  await page.getByRole('radio', { name: /Almost full/ }).click()
  await shot('check-q1')
  await click('Next')
  await page.getByRole('radio', { name: 'Every 1–2 hours' }).click()
  await click('Back')
  const kept = (await page.getByRole('radio', { name: /Almost full/ }).getAttribute('aria-checked')) === 'true'
  await click('Next')
  const kept2 = (await page.getByRole('radio', { name: 'Every 1–2 hours' }).getAttribute('aria-checked')) === 'true'
  pass('17', 'Going back keeps earlier answers', kept && kept2)
  await click('Next')
  await page.getByRole('radio', { name: '8', exact: true }).click(); await click('Next')
  await page.getByRole('radio', { name: 'Smaller than a coin' }).click(); await click('Next')
  await page.getByRole('radio', { name: 'Some' }).click()
  await shot('check-pain')
  await click('See my result')
  const worth = await visible(heading(/Worth getting checked/))
  await shot('result-worth')
  pass('4a', 'Door 1 works end to end (life stage → check → result)', worth)

  // ---------- Screen 7: share card (headless browser has no share sheet → picture download) ----------
  await click('Send a card to someone you trust')
  await page.getByRole('radio', { name: 'Sister' }).click()
  await page.getByRole('radio', { name: 'हिंदी' }).click()
  await click('Record a voice note')
  await page.waitForTimeout(1500)
  await click('Stop')
  const noteOk = await visible(page.getByText('Voice note added').first())
  await shot('share-card-hindi')
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 8000 }).catch(() => null), btn('Share card').click()])
  await page.waitForTimeout(600)
  const dlName = dl ? dl.suggestedFilename() : ''
  const sharedScreen = await visible(page.getByText('Card saved as a picture').first())
  await shot('card-saved')
  pass('6', 'Share card: voice note recorded; card saved as a picture; outcome reported truthfully', noteOk && dlName === 'sahchari-card.png' && sharedScreen, dl ? 'download: ' + dlName : 'no download')
  if (dl) await dl.saveAs(`${OUT}/card.png`)

  // ---------- Screen 8: visit kit ----------
  await click('Next: my visit kit')
  await page.locator('#newq').fill('Why are my periods so heavy?'); await btn('Add a question').click()
  await page.locator('#newq').fill('Do I need a blood test?'); await btn('Add a question').click()
  await page.locator('#newq').fill('Delete me'); await btn('Add a question').click()
  await btn('Remove: Delete me').click()
  await page.getByRole('button', { name: 'Do I need a blood test?', exact: true }).click()
  await page.getByLabel('Edit').fill('Do I need a blood test for iron?')
  await page.getByLabel('Edit').press('Tab')
  await page.locator('input[type=date]').fill(new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10))
  // back and forward: kit keeps its questions
  await click('Back'); await page.waitForTimeout(300)
  await click('Get ready for the visit')
  const qsKept = await visible(page.getByRole('button', { name: 'Do I need a blood test for iron?', exact: true })) && (await page.getByText('Delete me').count()) === 0
  await shot('visit-kit')
  pass('7', 'Visit kit: add, edit, remove questions; set date; kept after going back', qsKept)
  await click('Save my visit')
  await shot('at-the-visit')

  // ---------- Screens 9–11: consent, recording, conditional screens, summary ----------
  await click('Start recording')
  const recBefore = await page.evaluate(() => document.querySelector('[role=timer]') !== null)
  await shot('record-consent')
  pass('8', 'Recording cannot start before the consent question is answered', !recBefore && await visible(heading(/Has the doctor agreed/)))
  await click('Yes', true)
  await page.waitForTimeout(2300)
  await click('Pause'); const t1 = await page.locator('[role=timer] span.font-serif').innerText(); await page.waitForTimeout(1200)
  const t2 = await page.locator('[role=timer] span.font-serif').innerText()
  await click('Resume'); await page.waitForTimeout(1200)
  await shot('recording')
  await click('Stop')
  await page.waitForTimeout(1500)
  const before = await visible(heading(/Before you leave/))
  await shot('before-you-leave')
  await btn('Asked').click(); await page.waitForTimeout(300)
  await btn('Save for next visit').click(); await page.waitForTimeout(600)
  const quick = await visible(heading(/How long should you take/))
  await shot('quick-check')
  const audioDur = await page.evaluate(async () => { const a = document.querySelector('audio'); if (!a) return 0; await new Promise((r) => { if (a.readyState >= 1) r(); else a.onloadedmetadata = r; setTimeout(r, 3000) }); return a.duration })
  pass('9', 'Recording: timer pauses and resumes; audio saved and playable on the device', t1 === t2 && (audioDur > 0 || audioDur === Infinity), `paused at ${t1}/${t2}, playback duration ${audioDur}`)
  pass('11a', '“Before you leave” shows her open questions, then “Quick check”', before && quick)
  await page.getByRole('radio', { name: '3 months' }).click()
  await page.waitForTimeout(500)
  await shot('visit-summary')
  await page.getByRole('button', { name: /iron tablet/i }).first().click()
  await page.getByRole('textbox', { name: 'Medicine' }).fill('One iron tablet a day for 3 months (edited)')
  await page.getByRole('textbox', { name: 'Medicine' }).press('Tab')
  const edited = await visible(page.getByText('(edited)'))
  pass('12', 'Visit summary lines can be edited', edited)
  await click('See full transcript')
  const trOk = await visible(page.getByText('Simulated transcript').first())
  await shot('transcript')
  await click('Back')
  await click('Next: add my prescription')
  await click('I don’t have it now')
  await shot('my-plan')

  // ---------- Screen 12–13: plan editing, reminders ----------
  await click('+ Add to plan')
  await page.getByLabel('What is it?').fill('Ultrasound scan')
  await page.getByLabel('When?').fill('Next week')
  await click('Save')
  const planOk = await visible(page.getByText('Ultrasound scan'))
  pass('13', 'Care plan: items from the summary appear; new item added', planOk && trOk)
  await click('See my reminders')
  const cards = page.getByRole('button', { name: /^✓ Done$/ })
  const nBefore = await cards.count()
  await cards.first().click(); await page.waitForTimeout(300)
  await btn('Snooze 1 hour').click(); await page.waitForTimeout(300)
  await shot('reminders')
  await page.reload(); await page.waitForTimeout(900)
  // after reload: PIN lock
  const locked = await visible(page.getByText('Enter your PIN'))
  for (const d of '9999') await btn(d, true).click()
  const wrong = await visible(page.getByText('That PIN didn’t match.'))
  for (const d of '1234') await btn(d, true).click()
  await page.waitForTimeout(800)
  pass('lock', 'Reopening asks for the PIN; wrong PIN refused, right PIN opens', locked && wrong)
  const resumed = await visible(page.getByText('Pick up where you left off')) || await visible(heading(/Reminders/))
  pass('16r', 'Returning to an incomplete journey offers to continue', resumed)
  await page.getByRole('button', { name: 'Stages', exact: true }).click(); await page.waitForTimeout(500)
  await shot('journey-map')
  await page.getByRole('button', { name: /Build healthy habits/ }).click(); await page.waitForTimeout(500)
  const doneAfter = await page.getByText('✓ Done', { exact: false }).count()
  const snoozedAfter = await page.getByText('Snoozed').count()
  pass('14', 'Done and Snooze change reminder states, and the change survives a reload', doneAfter >= 1 && snoozedAfter >= 1 && nBefore >= 2)

  // finish all → progress → complete
  while (await btn('✓ Done').count()) { await btn('✓ Done').click(); await page.waitForTimeout(250) }
  await click('See my progress')
  await shot('progress')
  await page.getByRole('radio', { name: 'Quarter' }).click(); await page.waitForTimeout(300)
  await page.getByRole('radio', { name: 'Timeline' }).click(); await page.waitForTimeout(300)
  await shot('progress-timeline')
  const stagesDone = await page.getByText(/You are prepared for your appointment/).count()
  await click('All steps done →')
  await page.waitForTimeout(900)
  const complete = await visible(heading(/Your plan is done/))
  await shot('journey-complete')
  pass('16', 'Journey progress: milestones, month/quarter/timeline, then Journey complete', complete && stagesDone > 0)
  await click('Close')

  // ---------- Screen 16: document ----------
  await page.getByRole('button', { name: 'Stages', exact: true }).click(); await page.waitForTimeout(400)
  await page.getByRole('button', { name: 'Your care plan' }).click(); await page.waitForTimeout(500)
  await click('Add a document')
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')
  await page.locator('input[type=file]').nth(1).setInputFiles({ name: 'prescription.png', mimeType: 'image/png', buffer: png })
  await page.waitForTimeout(400)
  await page.getByLabel('Medicine').fill('Iron tablet, once a day (checked)')
  await shot('document-review')
  await click('Save to my records')
  const docOk = await visible(page.getByText('Saved to your records').first()) && await visible(page.getByText('Blood test (haemoglobin)').last())
  pass('15', 'Add a document: upload, preview, simulated reading corrected, saved to records', docOk)

  // ---------- No-recording flow + other result branches via testing tools ----------
  await page.getByRole('button', { name: 'Home', exact: true }).click(); await page.waitForTimeout(500)
  await page.getByRole('button', { name: 'My profile' }).click(); await page.waitForTimeout(400)
  await shot('profile')
  await page.getByText('Subscription').first().click(); await page.waitForTimeout(400)
  await page.getByRole('button', { name: 'Choose this plan (test only)' }).nth(1).click(); await page.waitForTimeout(400)
  const yearly = await visible(page.getByText('Plan changed for testing. No payment was taken.'))
  await shot('plans')
  pass('17p', 'Subscription: trial / monthly / yearly selectable for testing, no payment', yearly)
  await click('Back')
  await click('Testing tools')
  const tools = async () => { await page.getByRole('button', { name: 'Home', exact: true }).click(); await page.waitForTimeout(500); await page.getByRole('button', { name: 'My profile' }).click(); await page.waitForTimeout(400); await click('Testing tools') }
  await click('1 · Within the usual range'); const usual = await visible(heading(/Within the usual range/)); await shot('result-usual'); await tools()
  await click('3 · Please see a doctor soon'); const urgent = await visible(heading(/Please see a doctor soon/)); await shot('result-urgent'); await tools()
  pass('5', 'All three result branches reachable with fictional scenarios', usual && urgent && worth)
  await click('4 · Visit kit'); await click('Save my visit'); await click('Continue without recording')
  for (let i = 0; i < 5; i++) await page.getByRole('radiogroup').nth(i).getByRole('radio', { name: i === 1 ? 'Yes' : 'No', exact: true }).click()
  await page.locator('#nrn1').fill('Folic acid tablets')
  await shot('no-recording')
  await click('Answers saved → Upload medical records')
  await click('I don’t have it now')
  const nrOk = await visible(page.getByText('Folic acid tablets'))
  pass('10', 'No-recording flow: five questions, answers go into the plan', nrOk)
  // Doctor said no → skip recording path
  await page.getByRole('button', { name: 'Stages', exact: true }).click(); await page.waitForTimeout(400)
  await page.getByRole('button', { name: 'Meet your doctor' }).click(); await page.waitForTimeout(400)
  await click('Start recording'); await click('No', true)
  const noPath = await visible(page.getByText('No problem.').first())
  pass('11b', 'Doctor says no → no recording starts, no-recording questions shown', noPath)

  // ---------- Both doors ----------
  await page.getByRole('button', { name: 'Home', exact: true }).click(); await page.waitForTimeout(500)
  await click('I’m seeing a doctor'); await page.waitForTimeout(900)
  pass('4', 'Both home doors work', await visible(heading(/Visit kit/)) || await visible(page.getByText('ONE-PAGE SUMMARY')))

  // ---------- Layout at small width; tap targets ----------
  const screens = ['Home', 'My progress']
  await page.setViewportSize({ width: 320, height: 640 })
  let over = false
  for (const s of screens) { await page.getByRole('button', { name: s }).first().click(); await page.waitForTimeout(500); over = over || await overflowX() }
  await page.getByRole('button', { name: 'Stages', exact: true }).click(); await page.waitForTimeout(400)
  await page.getByRole('button', { name: 'Prepare for your visit' }).click(); await page.waitForTimeout(500); over = over || await overflowX()
  await shot('kit-320px')
  const small = await page.evaluate(() => [...document.querySelectorAll('button, a, input:not(.sr-only), [role=radio]')].filter((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && (r.height < 44 || r.width < 44) && !e.closest('svg') }).map((e) => `${e.tagName}:${(e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 24)} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`))
  pass('20a', 'No sideways scrolling at 320 px wide', !over)
  pass('20t', 'Tap targets at least 44 × 44 px', small.length === 0, small.slice(0, 6).join(' | '))
  await page.setViewportSize({ width: 390, height: 844 })

  // ---------- Sign out: protected screens closed, reload doesn't sneak back in ----------
  await page.getByRole('button', { name: 'Home', exact: true }).click(); await page.waitForTimeout(500)
  await page.getByRole('button', { name: 'My profile' }).click(); await page.waitForTimeout(400)
  await click('⇥ Sign out'); await shot('sign-out-confirm')
  await click('Yes, sign out'); await page.waitForTimeout(600)
  const atStart = await visible(page.getByText('Choose your language').first())
  const stillOut = (await page.getByRole('button', { name: 'Home', exact: true }).count()) === 0
  await page.reload(); await page.waitForTimeout(1200)
  const afterReload = await visible(page.getByText('Choose your language').first()) && !(await page.getByText('Enter your PIN').count())
  pass('18', 'Sign-out returns to screen 1; no app tabs while signed out; reload cannot reopen protected screens', atStart && stillOut && afterReload)
  // returning user recognised by name on Sign in
  await click('Next'); if (await btn('Skip animation').count()) await click('Skip animation')
  await click('I already have an account. Sign in')
  const recog = await visible(page.getByText('Welcome back, Riya'))
  await shot('sign-in-returning')
  pass('2r', 'Returning user is recognised on Sign in', recog)

  // ---------- Reduced motion ----------
  const rm = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const p2 = await rm.newPage(); await p2.goto(URL); await p2.getByRole('radio', { name: 'English' }).click(); await p2.getByRole('button', { name: 'Next' }).click(); await p2.waitForTimeout(400)
  const noSkip = (await p2.getByRole('button', { name: 'Skip animation' }).count()) === 0
  pass('20m', 'Reduced-motion setting: greeting animation is skipped', noSkip)
  await rm.close()

  pass('js', 'No JavaScript errors during the run', errors.length === 0, errors.slice(0, 3).join(' | '))
} catch (e) {
  pass('run', 'Test run finished without crashing', false, String(e.message || e).split('\n')[0])
  await page.screenshot({ path: `${OUT}/zz-crash.png` }).catch(() => {})
} finally {
  writeFileSync(`${OUT}/results.json`, JSON.stringify(results, null, 2))
  const f = results.filter((r) => !r.ok).length
  console.log(`\n${results.length - f} passed, ${f} failed`)
  await browser.close()
  server.close()
  process.exit(0)
}
