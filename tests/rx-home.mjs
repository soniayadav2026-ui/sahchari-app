// Home sections (medical history, latest visit, to do) and stage 6 "Upload medical records".
// Run: npm run build:artifact && node tests/rx-home.mjs [width height]
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
const html = readFileSync('dist-artifact/index.html')
const server = createServer((_q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html) })
await new Promise((r) => server.listen(4327, '127.0.0.1', r))
const [W = '390', H = '844'] = process.argv.slice(2)
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] })
const ctx = await b.newContext({ viewport: { width: +W, height: +H }, permissions: ['microphone'] })
const p = await ctx.newPage()
const errs = []; p.on('pageerror', (e) => errs.push(e.message))
const photo = { name: 'prescription.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64') }
const tap = async (n, exact) => { await p.getByRole('button', { name: n, exact }).first().click(); await p.waitForTimeout(400) }
const home = async () => { await p.getByRole('button', { name: 'Home', exact: true }).first().click(); await p.waitForTimeout(600) }
const has = async (loc) => { try { await loc.first().waitFor({ state: 'visible', timeout: 3000 }); return true } catch { return false } }
let fails = 0; const check = (n, ok, x = '') => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${x ? '  — ' + x : ''}`) }
try {
  await p.goto('http://127.0.0.1:4327/'); await p.getByRole('radio', { name: 'English' }).click(); await p.getByRole('radio', { name: 'Tap only' }).click()
  await tap('Next'); await p.waitForTimeout(1800); await tap('Let’s start')
  await p.getByRole('checkbox').check(); await tap('Use demo account')
  await p.locator('#name').fill('Asha'); await p.getByRole('radio', { name: '25-34' }).click(); await tap('Next')
  for (const d of '11111111') await tap(d, true)
  const nn = p.getByRole('button', { name: 'Not now' }); await nn.waitFor({ timeout: 3000 }).then(() => nn.click()).catch(() => {})
  await p.waitForTimeout(900)
  // ---- Home: three sections on a new account
  check('Section 1 "My medical history" with Camera and Gallery', await has(p.getByRole('heading', { name: 'My medical history' })) && (await p.getByLabel('My medical history: Camera').count()) === 1 && (await p.getByLabel('My medical history: Gallery').count()) === 1)
  const visitTile = () => p.getByRole('button', { name: /Last visit/ }).first()
  const todoTile = () => p.getByRole('button', { name: /To do/ }).first()
  check('Section 1 has no long text and no See all yet', !(await p.getByText('Add old prescriptions', { exact: false }).count()) && !(await p.getByRole('button', { name: /See all/ }).count()))
  check('Tile "Last visit": Get ready', /Get ready/.test(await visitTile().innerText()))
  check('Tile "To do": all done, not tappable', /All done/.test(await todoTile().innerText()) && await todoTile().isDisabled())
  await p.screenshot({ path: `tests/shots/home-sections-new-${W}.png`, fullPage: true })
  // history upload from Home (gallery)
  await p.getByLabel('My medical history: Gallery').setInputFiles(photo); await p.waitForTimeout(700)
  check('Gallery photo opens the records screen with a preview', await has(p.getByRole('img', { name: 'Your document' })))
  await tap('Save to my records'); await home()
  check('Home shows See all at the top of Section 1', await has(p.getByRole('button', { name: /See all/ })))
  // latest visit (none) → visit kit
  await visitTile().click(); await p.waitForTimeout(700)
  check('No visit yet → opens the visit kit', await has(p.getByRole('button', { name: 'Save my visit' })))
  // ---- visit → summary → stage 6
  await tap('Save my visit'); await tap('Start recording'); await tap('Yes', true); await p.waitForTimeout(1500)
  await tap(/Stop$/); await p.waitForTimeout(1600)
  await p.getByRole('radio', { name: '3 months' }).click(); await p.waitForTimeout(600)
  check('Summary now leads to "Next: add my prescription"', await has(p.getByRole('button', { name: 'Next: add my prescription' })))
  await tap('Next: add my prescription')
  check('Stage 6 screen "Add your prescription" with camera and gallery', await has(p.getByRole('heading', { name: 'Add your prescription' })) && await has(p.getByText('Take a photo')) && await has(p.getByText('Choose from gallery')))
  check('"Make my care plan" is off until a photo is added', await p.getByRole('button', { name: 'Make my care plan' }).isDisabled())
  // Home "To do" now points at the prescription
  await home()
  check('Tile "To do" has something pending', /Add prescription|Continue/.test(await todoTile().innerText()) && !(await todoTile().isDisabled()), await todoTile().innerText())
  check('Tile "Last visit" shows a date, not Get ready', !/Get ready/.test(await visitTile().innerText()), await visitTile().innerText())
  await p.locator('main').evaluate((m) => m.scrollTo(0, m.scrollHeight)); await p.waitForTimeout(400); await p.screenshot({ path: `tests/shots/home-sections-after-${W}.png` })
  await visitTile().click(); await p.waitForTimeout(700)
  check('Latest visit → opens the summary', await has(p.getByRole('button', { name: 'See full transcript' })))
  await home(); await todoTile().click(); await p.waitForTimeout(700)
  check('To do → goes back to the prescription step', await has(p.getByRole('heading', { name: 'Add your prescription' })))
  // camera upload, check lines, make the plan
  await p.locator('input[capture="environment"]').setInputFiles(photo); await p.waitForTimeout(700)
  await p.getByText('could not be read clearly', { exact: false }).first().waitFor({ timeout: 90000 }).catch(() => {}) // the photo is read on the phone first
  check('Unreadable photo: example lines, clearly marked as an example', await has(p.getByText('could not be read clearly', { exact: false })) && await has(p.getByText('Simulated · example only')) && (await p.getByRole('textbox', { name: /^Line \d$/ }).count()) === 3)
  await p.screenshot({ path: `tests/shots/rx-check-${W}.png`, fullPage: true })
  await p.getByRole('textbox', { name: 'Line 1' }).fill('Iron tablet, twice a day, 2 months')
  await p.getByRole('button', { name: /^Remove: Come back/ }).click(); await p.waitForTimeout(500)
  await tap('+ Add a line'); await p.getByRole('textbox', { name: 'Line 3' }).fill('Folic acid, once a day')
  await tap('Make my care plan'); await p.waitForTimeout(900)
  check('Plan shows her corrected prescription line', await has(p.getByText('Iron tablet, twice a day, 2 months')))
  check('Plan shows the added line', await has(p.getByText('Folic acid, once a day')))
  check('Removed line is not in the plan', !(await p.getByText('Come back in 3 months', { exact: true }).count()))
  check('Plan still has the visit summary items (both sources)', (await p.locator('main').innerText()).includes('Let’s do a blood test'))
  await p.screenshot({ path: `tests/shots/rx-plan-${W}.png`, fullPage: true })
  // stages
  await p.getByRole('button', { name: 'Stages' }).first().click(); await p.waitForTimeout(600)
  const stageNames = await p.getByRole('dialog').locator('li').allInnerTexts()
  check('Journey has 9 stages with "Upload medical records" 6th, done', stageNames.length === 9 && /Upload medical records/.test(stageNames[5]) && /Done/.test(stageNames[5]), stageNames.map((s) => s.replace(/\s+/g, ' ')).join(' | '))
  await p.keyboard.press('Escape'); await p.waitForTimeout(400); await home()
  check('Home: Section 1 keeps only See all, Camera and Gallery', await has(p.getByRole('button', { name: /See all/ })) && !(await p.getByText('Ongoing treatment', { exact: false }).count()) && !(await p.getByText('records saved', { exact: false }).count()))
} catch (e) { check('run finished: ' + e.message.split('\n')[0], false) }
check('No page errors', errs.length === 0, errs.join(' | '))
console.log(fails ? `${fails} FAILED` : 'ALL PASS')
await b.close(); server.close()
