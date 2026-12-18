import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { ArrivalScene } from '../art/scenes'
import { AUTH_CONFIGURED, DEMO_ONLY, PHONE_AUTH_ENABLED } from '../config/appConfig'
import { useVoiceOptions } from '../components/nav'
import { Btn, Card, Choice, Chip, Field, H1, PinPad, Screen, Tag, SceneSlot } from '../components/ui'
import { DEMO_ACCOUNT, parseContact, sendCode, signInWithGoogle, toAccount, verifyCode, type Contact } from '../services/auth'
import { hashPin, checkPin } from '../services/pin'
import { bioAvailable, bioCheck, bioKind, bioRegister, PRETEND_ID } from '../services/biometric'
import { speak } from '../services/voice'
import { useStore } from '../state/store'
import { STRINGS } from '../i18n/strings'

const AGE_BANDS = ['18-24', '25-34', '35-44', '45-54', '55-64', '65+']

function Wordmark() {
  return (
    <div className="flex items-center gap-2 justify-center">
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden><g transform="translate(13 13)">{[0, 45, 90, 135, 180, 225, 270, 315].map((r) => <ellipse key={r} rx="4" ry="8" transform={`rotate(${r}) translate(0 -4)`} fill="#F2A93B" opacity="0.9" />)}<circle r="4" fill="#D9861A" /></g></svg>
      <span className="font-serif text-[length:calc(28px*var(--ts))] font-semibold text-teal-dark">Sahchari</span>
      <span className="font-serif text-[length:calc(20px*var(--ts))] text-teal" lang="hi">सहचरी</span>
    </div>
  )
}

function GoogleIcon() {
  return <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" /><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" /></svg>
}

/** Screen 1a: language first, asked aloud in English and Hindi. Once she picks one, Sahchari asks
 *  in that language whether to speak always (Voice on) or only when she taps (Tap only). */
export function LangScreen() {
  const { t, prefs, setPrefs, go } = useStore()
  // tapped: she picked a language during this visit (then the voice asks Voice on / Tap only).
  // chosen: she has picked one before (kept after reload), so her saved choices stay shown.
  const [tapped, setTapped] = useState(false)
  const picked = tapped || !!prefs.langChosen
  const pick = (lang: 'en' | 'hi') => { setTapped(true); setPrefs({ lang, langChosen: true }) }
  useVoiceOptions(picked ? [STRINGS.en.voiceOn, STRINGS.en.voiceOff, STRINGS.hi.voiceOn, STRINGS.hi.voiceOff] : ['English', 'Hindi', 'इंग्लिश', 'हिंदी'],
    (i) => (picked ? setPrefs({ voice: i % 2 === 0 }) : pick(i % 2 === 0 ? 'en' : 'hi')), { numbered: false })
  const caption = tapped ? t.capTalk : `${STRINGS.en.capChoose} · ${STRINGS.hi.capChoose}`
  const lines: [string, 'en' | 'hi'][] | undefined = tapped ? undefined : [[STRINGS.en.capChoose, 'en'], [STRINGS.hi.capChoose, 'hi']]
  return (
    <Screen hideTop caption={caption} captionLines={lines} actions={<Btn disabled={!picked} onClick={() => go('greet')}>{t.next}</Btn>}>
      <div className="pt-8 flex flex-col gap-5">
        <Wordmark />
        <H1>{prefs.lang === 'hi' && picked ? 'अपनी भाषा चुनें' : 'Choose your language'}<span className="block text-[length:calc(18px*var(--ts))] text-teal mt-1">{prefs.lang === 'hi' && picked ? 'Choose your language' : 'अपनी भाषा चुनें'}</span></H1>
        <div role="radiogroup" aria-label={t.chooseLang} className="flex flex-col gap-3">
          {([['en', 'English', 'Choose English'], ['hi', 'हिंदी', 'हिंदी चुनें']] as const).map(([code, label, spoken]) => (
            <div key={code} className="flex gap-2 items-center">
              <div className="flex-1"><Choice selected={picked && prefs.lang === code} onClick={() => pick(code)}><span lang={code}>{label}</span></Choice></div>
              <button onClick={() => speak(spoken, code)} aria-label={`${t.hearIt}: ${label}`} className="w-12 h-12 rounded-full bg-white shadow flex items-center justify-center text-teal-dark">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 5 6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /></svg>
              </button>
            </div>
          ))}
        </div>
        {!picked && <p className="text-ink-soft text-[length:calc(14px*var(--ts))] m-0">{t.speakerHint}</p>}
        {picked && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <p className="font-bold text-teal-dark mb-2 mt-0">{t.talkOrTap}</p>
            <div className="flex gap-2" role="radiogroup" aria-label={t.talkOrTap}>
              <Chip selected={prefs.voice} onClick={() => setPrefs({ voice: true })}>{t.voiceOn}</Chip>
              <Chip selected={!prefs.voice} onClick={() => setPrefs({ voice: false })}>{t.voiceOff}</Chip>
            </div>
          </motion.div>
        )}
      </div>
    </Screen>
  )
}

/** Screen 1b: animated greeting. She walks in; Sahchari says hello. Skippable. */
export function GreetScreen() {
  const { t, go } = useStore()
  const reduce = useReducedMotion()
  const [arrived, setArrived] = useState(!!reduce)
  useEffect(() => { if (reduce) return; const id = setTimeout(() => setArrived(true), 1700); return () => clearTimeout(id) }, [reduce])
  return (
    <Screen title="" caption={t.greeting} actions={<>
      <Btn onClick={() => go('signup')}>{t.start}</Btn>
      <Btn kind="ghost" onClick={() => go('signin')}>{t.haveAccount}</Btn>
    </>}>
      <SceneSlot className="rounded-[26px] overflow-hidden shadow-[0_10px_26px_rgba(14,107,107,0.14)]">
        <ArrivalScene alt={t.greeting} arrived={arrived} />
      </SceneSlot>
      {!arrived && <button onClick={() => setArrived(true)} className="self-end -mt-2 min-h-11 px-3 rounded-full bg-white text-[length:calc(13px*var(--ts))] font-semibold text-teal-dark shadow">{t.skipAnim}</button>}
      <motion.p className="font-serif text-[length:calc(24px*var(--ts))] text-teal-dark leading-snug m-0" initial={{ opacity: 0, y: reduce ? 0 : 8 }} animate={{ opacity: arrived ? 1 : 0.0, y: 0 }} transition={{ duration: 0.4 }}>{t.greeting}</motion.p>
    </Screen>
  )
}

/** Google + email/phone code + demo. Shared by sign up (screen 2) and sign in (screen 18). */
function AuthForm({ mode }: { mode: 'signup' | 'signin' }) {
  const { t, go, signedIn, toast } = useStore()
  const [contact, setContact] = useState('')
  const [adult, setAdult] = useState(false)
  const [err, setErr] = useState<string>()
  const [busy, setBusy] = useState(false)

  // Demo builds (Claude preview): Google and phone run as a labelled preview that opens the demo account.
  const preview = DEMO_ONLY && !AUTH_CONFIGURED
  const google = async () => {
    if (mode === 'signup' && !adult) { setErr(t.under18); return }
    if (preview) { await signedIn(DEMO_ACCOUNT); return }
    setBusy(true)
    try { await signInWithGoogle() } catch { toast(t.authError, 'error'); setBusy(false) }
  }
  const send = async () => {
    if (mode === 'signup' && !adult) { setErr(t.under18); return }
    const c = parseContact(contact)
    if (!c || !('phone' in c)) { setErr(t.badPhone); return }
    if (preview) { go('code', { contact: JSON.stringify(c), mode, demo: '1' }); return }
    if (!PHONE_AUTH_ENABLED) { setErr(t.phoneOff); return }
    setErr(undefined); setBusy(true)
    try { await sendCode(c, mode === 'signup'); go('code', { contact: JSON.stringify(c), mode }) }
    catch (e) { setErr((e as Error).message || t.authError) }
    finally { setBusy(false) }
  }
  const demo = async () => {
    if (mode === 'signup' && !adult) { setErr(t.under18); return }
    await signedIn(DEMO_ACCOUNT)
  }

  return (
    <div className="flex flex-col gap-4">
      {mode === 'signup' && (
        <label className="flex items-center gap-3 min-h-12 bg-white rounded-2xl px-4 border-2 border-[#C9D8D4]">
          <input type="checkbox" checked={adult} onChange={(e) => { setAdult(e.target.checked); setErr(undefined) }} className="w-6 h-6 accent-[#0E6B6B]" />
          <span className="font-semibold">{t.age18}</span>
        </label>
      )}
      {AUTH_CONFIGURED || preview ? (
        <>
          <Btn kind="secondary" onClick={google} disabled={busy}><GoogleIcon />{t.google}</Btn>
          {/* Phone + code. Until SMS is switched on (VITE_PHONE_AUTH=true), Send code stays off with a "coming soon" note. */}
          <p className="text-center text-ink-soft text-[length:calc(14px*var(--ts))] m-0">{t.orPhone}</p>
          <Field id="contact" label={t.phoneLbl} value={contact} onChange={(v) => { setContact(v); setErr(undefined) }} placeholder={t.phonePh} inputMode="tel" autoComplete="tel-national" />
          <Btn onClick={send} disabled={busy || !contact || (!preview && !PHONE_AUTH_ENABLED)}>{t.sendCode}</Btn>
          {preview && <p className="text-[length:calc(13px*var(--ts))] text-ink-soft m-0">{t.demoAuthNote}</p>}
          {!preview && !PHONE_AUTH_ENABLED && <p className="text-[length:calc(13px*var(--ts))] text-ink-soft m-0">{t.phoneOff}</p>}
        </>
      ) : (
        <Card tone="marigold"><p className="m-0 text-[length:calc(14.5px*var(--ts))]">{t.authNotConfigured}</p></Card>
      )}
      {err && <p role="alert" className="text-danger font-semibold m-0">⚠ {err}</p>}
      {(DEMO_ONLY || !AUTH_CONFIGURED || import.meta.env.DEV) && (
        <div className="flex flex-col gap-2 border-t border-dashed border-[#C9D8D4] pt-4">
          <Tag>{t.demoBadge}</Tag>
          <Btn kind={AUTH_CONFIGURED ? 'secondary' : 'primary'} onClick={demo}>{t.demoSignIn}</Btn>
          <p className="text-[length:calc(13px*var(--ts))] text-ink-soft m-0">{t.demoNote}</p>
        </div>
      )}
    </div>
  )
}

export function SignUpScreen() {
  const { t, go } = useStore()
  return (
    <Screen title={t.signUp} step="2 · 1/4" caption={t.capSignup} actions={<Btn kind="ghost" onClick={() => go('signin', {}, { replace: true })}>{t.haveAccount}</Btn>}>
      <H1>{t.signUpH}</H1>
      <AuthForm mode="signup" />
      <p className="text-[length:calc(14px*var(--ts))] text-ink-soft m-0">🔒 {t.promise}</p>
    </Screen>
  )
}

export function SignInScreen() {
  const { t, go } = useStore()
  const [last, setLast] = useState<string>()
  useEffect(() => { import('../services/local').then((m) => m.lastAccount()).then((a) => a?.name && setLast(a.name)) }, [])
  return (
    <Screen title={t.signInTitle} caption={t.capSignup} actions={<Btn kind="ghost" onClick={() => go('signup', {}, { replace: true })}>{t.newHere}</Btn>}>
      <H1>{last ? t.welcomeBack(last) : t.signInH}</H1>
      <AuthForm mode="signin" />
      <p className="text-[length:calc(14px*var(--ts))] text-ink-soft m-0">🔒 {t.promise}</p>
    </Screen>
  )
}

export function CodeScreen() {
  const { t, params, signedIn, toast } = useStore()
  const c = JSON.parse(params.contact || '{}') as Contact
  const [code, setCode] = useState('')
  const [err, setErr] = useState<string>()
  const [busy, setBusy] = useState(false)
  const where = 'email' in c ? c.email : (c as { phone: string }).phone
  const check = async () => {
    setBusy(true); setErr(undefined)
    if (params.demo === '1') { if (code.trim() === '123456') await signedIn(DEMO_ACCOUNT); else setErr(t.wrongCode); setBusy(false); return }
    try { const s = await verifyCode(c, code.trim()); if (s) await signedIn(toAccount(s)) }
    catch { setErr(t.wrongCode) } finally { setBusy(false) }
  }
  return (
    <Screen title={t.signUp} step="2 · 2/4" caption={t.capCode} actions={<>
      <Btn onClick={check} disabled={busy || code.trim().length < 6}>{t.checkCode}</Btn>
      <Btn kind="ghost" onClick={async () => { if (params.demo === '1') { toast(t.codeResent); return } try { await sendCode(c, params.mode === 'signup'); toast(t.codeResent) } catch { toast(t.authError, 'error') } }}>{t.resend}</Btn>
    </>}>
      <H1>{t.codeH}</H1>
      <p className="m-0">{t.codeSentTo} <b>{where}</b></p>
      {params.demo === '1' && <Card tone="marigold"><p className="m-0 text-[length:calc(14px*var(--ts))]">{t.demoCodeHint}</p></Card>}
      <Field id="otp" label={t.codeH} value={code} onChange={(v) => setCode(v.replace(/\D/g, '').slice(0, 8))} inputMode="numeric" autoComplete="one-time-code" error={err} />
    </Screen>
  )
}

/** Screen 2c: name (any name or nickname) and age band are required; doctors optional; no Skip. */
export function AboutScreen() {
  const { t, data, update, go, award, account, prefs } = useStore()
  const [name, setName] = useState(data.profile?.name ?? '')
  const [age, setAge] = useState(data.profile?.ageBand ?? '')
  const [docs, setDocs] = useState(data.profile?.doctors ?? '')
  const [tried, setTried] = useState(false)
  useVoiceOptions(AGE_BANDS, (i) => setAge(AGE_BANDS[i]), { onText: (x) => !name && setName(x.slice(0, 40)), numbered: false })
  const next = async () => {
    setTried(true)
    if (!name.trim() || !age) return
    update((d) => ({ ...d, profile: { ...(d.profile ?? { doctors: '' }), name: name.trim(), ageBand: age, doctors: docs.trim() } }))
    if (account && account.kind !== 'demo') {
      const { pushProfile } = await import('../services/remote')
      pushProfile(account.id, { name: name.trim(), ageBand: age, doctors: docs.trim() }, prefs, data.sub).catch(() => {})
    }
    award('m_first')
    go('pin')
  }
  return (
    <Screen title={t.signUp} step="2 · 3/4" caption={t.capAbout} noBack actions={<Btn onClick={next}>{t.next}</Btn>}>
      <H1>{t.aboutH}</H1>
      <p className="m-0 text-ink-soft">{t.aboutSub}</p>
      <Field id="name" label={t.name + ' *'} value={name} onChange={setName} autoComplete="nickname" error={tried && !name.trim() ? t.needName : undefined} />
      <fieldset className="border-0 p-0 m-0">
        <legend className="text-[length:calc(14px*var(--ts))] font-semibold text-ink-soft mb-2">{t.ageBand} *</legend>
        <div className="grid grid-cols-3 gap-2" role="radiogroup">{AGE_BANDS.map((b) => <Chip key={b} selected={age === b} onClick={() => setAge(b)}>{b}</Chip>)}</div>
        {tried && !age && <p role="alert" className="text-danger text-[length:calc(14px*var(--ts))] mt-1">⚠ {t.needAge}</p>}
      </fieldset>
      <Field id="docs" label={t.doctors} value={docs} onChange={setDocs} placeholder={t.doctorsPh} />
    </Screen>
  )
}

/** Screen 2d: 4-digit PIN, entered twice. */
export function PinScreen() {
  const { t, update, go, params } = useStore()
  const [first, setFirst] = useState<string>()
  const [v, setV] = useState('')
  const [err, setErr] = useState<string>()
  useEffect(() => {
    if (v.length < 4) return
    if (!first) { setFirst(v); setV(''); return }
    if (v !== first) { setErr(t.pinMismatch); setFirst(undefined); setV(''); return }
    hashPin(v).then(async ({ hash, salt }) => {
      update((d) => ({ ...d, profile: d.profile && { ...d.profile, pinHash: hash, pinSalt: salt } }))
      if (params.from === 'profile') go('profile')
      else if (await bioAvailable()) go('bio', {}, { replace: true })
      else go('home', {}, { reset: true })
    })
  }, [v]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Screen title={params.from === 'profile' ? t.changePin : t.signUp} step={params.from === 'profile' ? undefined : '2 · 4/4'} caption={t.capPin}>
      <H1>{first ? t.pinAgain : t.pinH}</H1>
      <p className="m-0 text-ink-soft">{t.pinSub}</p>
      {err && <p role="alert" className="text-danger font-semibold m-0">⚠ {err}</p>}
      <PinPad value={v} onChange={(x) => { setErr(undefined); setV(x) }} label={first ? t.pinAgain : t.pinH} />
    </Screen>
  )
}

/** Screen 2e: offer fingerprint or face unlock after the PIN. Optional: "Not now" goes straight home. */
export function BioScreen() {
  const { t, data, update, go, toast } = useStore()
  const [err, setErr] = useState(false)
  const [busy, setBusy] = useState(false)
  const [pretend, setPretend] = useState(false)
  useEffect(() => { bioKind().then((k) => setPretend(k === 'pretend')) }, [])
  const turnOn = async () => {
    setBusy(true); setErr(false)
    try {
      const id = await bioRegister(data.profile?.name ?? '')
      update((d) => ({ ...d, profile: d.profile && { ...d.profile, bioId: id } }))
      toast(t.bioOnToast)
      go('home', {}, { reset: true })
    } catch { setErr(true) } finally { setBusy(false) }
  }
  return (
    <Screen title={t.signUp} noBack caption={t.capBio} actions={<>
      <Btn onClick={turnOn} disabled={busy}>{t.bioOn}</Btn>
      <Btn kind="ghost" onClick={() => go('home', {}, { reset: true })}>{t.bioLater}</Btn>
    </>}>
      <div className="flex justify-center pt-4" aria-hidden><FingerprintIcon size={88} /></div>
      <H1>{t.bioH}</H1>
      <p className="m-0 text-ink-soft">{t.bioSub}</p>
      {pretend && <Card tone="marigold"><p className="m-0 text-[length:calc(14px*var(--ts))]">{t.bioPretend}</p></Card>}
      {err && <p role="alert" className="text-danger font-semibold m-0">⚠ {t.bioFail}</p>}
    </Screen>
  )
}

export function FingerprintIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#0E6B6B" strokeWidth="1.6" strokeLinecap="round">
      <path d="M12 11v3a6 6 0 0 1-1.2 3.6" /><path d="M8.6 19.3A9 9 0 0 0 9 14v-2a3 3 0 0 1 6 0v1" /><path d="M15 16.5c0 1.6-.3 3.1-.8 4.5" />
      <path d="M5.5 16.5A8.9 8.9 0 0 0 6 14v-2a6 6 0 0 1 10-4.5" /><path d="M18 11.5V14c0 .7 0 1.4-.1 2" /><path d="M3.5 12.5a8.5 8.5 0 0 1 14.7-6.4" />
    </svg>
  )
}

export function LockScreen() {
  const { t, data, unlock, signOut } = useStore()
  const [v, setV] = useState('')
  const [err, setErr] = useState(false)
  const [bioErr, setBioErr] = useState(false)
  const bioId = data.profile?.bioId
  const useBio = async () => { setBioErr(false); if (bioId && await bioCheck(bioId)) unlock(); else setBioErr(true) }
  useEffect(() => {
    if (v.length < 4) return
    checkPin(v, data.profile?.pinHash, data.profile?.pinSalt).then((ok) => { if (ok) unlock(); else { setErr(true); setV('') } })
  }, [v]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Screen hideTop>
      <div className="pt-12 flex flex-col gap-4 items-center text-center">
        <Wordmark />
        <H1>{t.lockH}</H1>
        <p className="m-0 text-ink-soft">{t.lockSub}</p>
        {err && <p role="alert" className="text-danger font-semibold m-0">⚠ {t.lockWrong}</p>}
        {bioId && <Btn kind="secondary" onClick={useBio}><FingerprintIcon />{t.bioUnlock}</Btn>}
        {bioId === PRETEND_ID && <p className="text-[length:calc(13px*var(--ts))] text-ink-soft m-0">{t.bioPretend}</p>}
        {bioErr && <p role="alert" className="text-danger font-semibold m-0">⚠ {t.bioFail}</p>}
        <PinPad value={v} onChange={(x) => { setErr(false); setV(x) }} label={t.lockH} />
        <Btn kind="ghost" onClick={signOut}>{t.forgotPin}</Btn>
      </div>
    </Screen>
  )
}

export function AuthWaitScreen() {
  const { t } = useStore()
  return <div className="h-full flex flex-col items-center justify-center gap-4" role="status"><motion.span className="w-12 h-12 rounded-full border-4 border-mint border-t-teal" animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} /><p className="font-semibold text-teal-dark">{t.authLoading}</p></div>
}
