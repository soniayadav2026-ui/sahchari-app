import { DEMO_ONLY } from '../config/appConfig'
import { useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { bioAvailable, bioRegister } from '../services/biometric'
import { askInstall, onInstallOffer } from '../services/install'
import { ANALYTICS_AVAILABLE } from '../services/analytics'
import { HomeScene } from '../art/scenes'
import { SUBSCRIPTION } from '../config/appConfig'
import { useVoiceOptions } from '../components/nav'
import { Btn, Caption, Card, Chip, Field, H1, Screen, Sheet, Tag, fmtDate, SceneSlot, VoiceToggle } from '../components/ui'
import type { ReactNode } from 'react'
import { SCENARIOS, evaluate } from '../logic/check'
import { useStore, uid } from '../state/store'
import { handDocToRecords } from './care'
import type { AppData, ScreenId } from '../state/types'

const RESUMABLE: Partial<Record<ScreenId, 1 | 2>> = { life: 1, check: 1, result: 1, share: 1, kit: 2, visit: 2, recask: 2, beforeleave: 2, quickcheck: 2, summary: 2, norec: 2, plan: 2, reminders: 2, rx: 2 }

/* Home tiles: an icon in a teal circle on top, short facts in small white pills, a label with an arrow at the bottom. */
const tileBase = 'relative rounded-[26px] p-3.5 flex flex-col gap-2.5 border border-white/80 shadow-[0_8px_22px_rgba(14,107,107,0.12)]'
const tileTone = { mint: 'bg-gradient-to-br from-[#E6F4F0] to-[#F4FAF8]', warm: 'bg-gradient-to-br from-[#FFF1D9] to-[#FFF9EE]' }
const pill = 'inline-block max-w-full truncate rounded-2xl bg-white px-3 py-1.5 text-[length:calc(14px*var(--ts))] font-bold text-ink shadow-[0_2px_8px_rgba(14,107,107,0.08)]'
const tileLabel = 'mt-auto flex items-center justify-between gap-2 text-[length:calc(12.5px*var(--ts))] font-bold uppercase tracking-wide text-teal-dark'

const ICONS = {
  folder: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  steth: <><path d="M6 3v6a4 4 0 0 0 8 0V3" /><path d="M10 13v2a5 5 0 0 0 10 0v-2" /><circle cx="20" cy="11" r="2" /></>,
  list: <><path d="M9 6h11M9 12h11M9 18h11" /><path d="m3 6 1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17" /></>,
  bell: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10 20a2 2 0 0 0 4 0" /></>,
  chart: <><path d="M3 20h18" /><path d="m4 15 5-5 4 4 7-7" /></>,
}
function TileIcon({ name, tone = 'teal' }: { name: keyof typeof ICONS; tone?: 'teal' | 'marigold' }) {
  return (
    <span aria-hidden className={`w-11 h-11 rounded-full flex items-center justify-center shadow-[0_4px_10px_rgba(14,107,107,0.25)] ${tone === 'teal' ? 'bg-teal text-white' : 'bg-marigold text-[#3D2400]'}`}>
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{ICONS[name]}</svg>
    </span>
  )
}
const Arrow = () => <span aria-hidden className="text-[length:calc(18px*var(--ts))]">→</span>

/** Home tile 1: her medical history. Only the actions: Camera, Gallery, and See all. */
function HistorySection() {
  const { t, data, go } = useStore()
  const pick = (f?: File) => { if (!f) return; handDocToRecords(f); go('doc') }
  return (
    <section aria-labelledby="hist-h" className={`${tileBase} ${tileTone.mint}`}>
      <div className="flex items-start justify-between">
        <TileIcon name="folder" />
        {data.docs.length > 0 && <button onClick={() => go('doc')} className="min-h-11 px-2 flex items-center gap-1 font-bold text-teal-dark text-[length:calc(14px*var(--ts))]">{t.seeAll} <Arrow /></button>}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <label className="min-h-12 rounded-full bg-teal text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer">📷 {t.histCamera}<input type="file" accept="image/*" capture="environment" className="sr-only" aria-label={`${t.histH}: ${t.histCamera}`} onChange={(e) => pick(e.target.files?.[0])} /></label>
        <label className="min-h-12 rounded-full bg-white border-2 border-teal text-teal-dark font-bold flex items-center justify-center gap-1.5 cursor-pointer">🖼️ {t.histGallery}<input type="file" accept="image/*,application/pdf" className="sr-only" aria-label={`${t.histH}: ${t.histGallery}`} onChange={(e) => pick(e.target.files?.[0])} /></label>
      </div>
      <h2 id="hist-h" className={`m-0 ${tileLabel}`}>{t.histH}</h2>
    </section>
  )
}

/** A tappable half-width tile. */
function Tile({ icon, iconTone, tone = 'mint', label, onClick, disabled, children }: { icon: keyof typeof ICONS; iconTone?: 'teal' | 'marigold'; tone?: keyof typeof tileTone; label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button onClick={onClick} disabled={disabled} className={`${tileBase} ${tileTone[tone]} text-left min-h-[150px]`}>
      <TileIcon name={icon} tone={iconTone} />
      <span className="flex flex-col items-start gap-1.5 min-w-0 w-full">{children}</span>
      <span className={tileLabel}>{label}{!disabled && <Arrow />}</span>
    </button>
  )
}

/** Home tile 2: the latest doctor visit. Opens the summary, or the visit kit if there was no visit yet. */
function LastVisitSection() {
  const { t, data, go, prefs } = useStore()
  const v = data.visit
  const had = !!(v.recordingId || v.noRec?.done || v.summaryConfirmed)
  const target: ScreenId = !had ? 'kit' : v.noRec?.done && !v.recordingId ? 'plan' : 'summary'
  const when = v.date || v.savedAt
  return (
    <Tile icon="steth" label={t.tileVisit} onClick={() => go(target)}>
      <span className={pill}>{had && when ? fmtDate(when, prefs.lang) : t.tileVisitNone}</span>
    </Tile>
  )
}

/** Home tile 3: anything pending. Tapping it goes to the first thing to do. */
function TodoSection({ resume }: { resume?: ScreenId }) {
  const { t, data, go } = useStore()
  const v = data.visit
  const now = new Date().toISOString()
  const due = data.plan.filter((p) => p.status !== 'done' && p.remindAt && p.remindAt <= now).length
  const items: { text: string; to: ScreenId }[] = []
  if (resume) items.push({ text: t.tileResume, to: resume })
  if (v.recordingId && !v.summaryConfirmed) items.push({ text: t.tileSummary, to: 'summary' })
  if ((v.summaryConfirmed || v.noRec?.done) && !v.rxSaved) items.push({ text: t.tileRx, to: 'rx' })
  if (due) items.push({ text: t.tileDue(due), to: 'reminders' })
  const first = items[0]
  return (
    <Tile icon="list" iconTone="marigold" tone="warm" label={first ? `${t.tileTodo} · ${items.length}` : t.tileTodo} onClick={() => first && go(first.to)} disabled={!first}>
      <span className={pill}>{first ? first.text : `✓ ${t.tileTodoNone}`}</span>
    </Tile>
  )
}

export function HomeScreen() {
  const { t, data, go, prefs, setPrefs } = useStore()
  const [askUsage, setAskUsage] = useState(ANALYTICS_AVAILABLE && prefs.analytics === undefined)
  const answerUsage = (yes: boolean) => { setPrefs({ analytics: yes }); setAskUsage(false) }
  const reduce = useReducedMotion()
  const [open, setOpen] = useState<1 | 2>()
  const name = data.profile?.name ?? ''
  const enter = (d: 1 | 2) => {
    if (open) return
    setOpen(d)
    setTimeout(() => go(d === 1 ? 'life' : 'kit'), reduce ? 0 : 750)
  }
  useVoiceOptions(['check', 'normal', 'doctor', 'जाँच', 'सामान्य', 'डॉक्टर'], (i) => enter(i % 3 === 2 ? 2 : 1), { numbered: false })
  const resume = data.lastScreen && RESUMABLE[data.lastScreen] ? data.lastScreen : undefined
  const urgentOpen = data.check.result === 'urgent' && !data.visit.savedAt
  const nextRem = data.plan.filter((p) => p.status !== 'done' && p.remindAt).sort((a, b) => (a.remindAt! < b.remindAt! ? -1 : 1))[0]
  const doneCount = Object.keys(data.milestones).length

  return (
    <div className="h-full flex flex-col relative">
      <main className="flex-1 overflow-y-auto px-5 pt-4 pb-3 flex flex-col gap-3 [&>*]:shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <p className="m-0 text-[length:calc(15px*var(--ts))] font-semibold text-ink-soft truncate">{t.hello(name)}</p>
            <H1>{t.exploreBody}</H1>
          </div>
          {DEMO_ONLY && <span className="px-2 py-1 rounded-full bg-marigold-soft text-marigold-deep text-[length:calc(11px*var(--ts))] font-bold shrink-0">DEMO</span>}
          <VoiceToggle />
          <button onClick={() => go('profile')} aria-label={t.tabProfile} className="w-12 h-12 shrink-0 rounded-full border-2 border-marigold bg-gradient-to-br from-[#FFF3DA] to-white text-teal-dark font-bold text-[length:calc(18px*var(--ts))] shadow-[0_4px_12px_rgba(242,169,59,0.35)]">
            {name.slice(0, 1).toUpperCase()}
          </button>
        </div>
        {urgentOpen && (
          <button onClick={() => go('result')} className="text-left">
            <Card tone="danger" className="flex gap-3 items-center"><span aria-hidden className="w-9 h-9 rounded-full bg-danger text-white flex items-center justify-center font-bold">!</span><span><b className="block text-[#7A1A14]">{t.urgentH}</b><span className="text-[length:calc(14px*var(--ts))] text-[#7A1A14]">{t.resultTitle} · {fmtDate(data.check.at, prefs.lang)}</span></span></Card>
          </button>
        )}
        <SceneSlot className="rounded-[26px] overflow-hidden shadow-[0_10px_26px_rgba(14,107,107,0.14)]">
          <HomeScene open={open} onDoor={enter} labels={[t.door1, t.door2]} alt={t.sceneHome} />
        </SceneSlot>
        <div className="grid grid-cols-2 gap-3" aria-label={t.directNav}>
          <Btn onClick={() => enter(1)} className="!rounded-[24px] min-h-16 flex-col !gap-0"><span>{t.door1}</span><span className="text-[length:calc(12.5px*var(--ts))] font-semibold opacity-85">{t.door1Sub}</span></Btn>
          <Btn kind="door2" onClick={() => enter(2)} className="!rounded-[24px] min-h-16 flex-col !gap-0"><span>{t.door2}</span><span className="text-[length:calc(12.5px*var(--ts))] font-semibold opacity-85">{t.door2Sub}</span></Btn>
        </div>
        <HistorySection />
        <div className="grid grid-cols-2 gap-3">
          <LastVisitSection />
          <TodoSection resume={resume} />
          <Tile icon="bell" iconTone="marigold" tone="warm" label={t.tileRem} onClick={() => go('reminders')}>
            <span className={pill}>{nextRem ? nextRem.title : t.tileRemNone}</span>
            {nextRem && <span className="px-1 text-[length:calc(12.5px*var(--ts))] font-semibold text-ink-soft">{fmtDate(nextRem.remindAt, prefs.lang)}</span>}
          </Tile>
          <Tile icon="chart" label={t.tileProgress} onClick={() => go('progress')}>
            <span className={pill}>{doneCount} / 5 ✿</span>
          </Tile>
        </div>
      </main>
      <div className="px-5 pb-2"><Caption text={t.capHome} /></div>
      <Sheet open={askUsage} onClose={() => answerUsage(false)} label={t.anaTitle}>
        <h2 className="font-serif text-[length:calc(22px*var(--ts))] text-teal-dark m-0">{t.anaTitle}</h2>
        <p className="text-[length:calc(15px*var(--ts))]">{t.anaBody}</p>
        <p className="text-[length:calc(14px*var(--ts))] text-ink-soft mt-0">{t.anaChange}</p>
        <div className="flex flex-col gap-2.5">
          <Btn onClick={() => answerUsage(true)}>{t.anaYes}</Btn>
          <Btn kind="secondary" onClick={() => answerUsage(false)}>{t.anaNo}</Btn>
        </div>
      </Sheet>
    </div>
  )
}

const daysBetween = (a: Date, b: Date) => Math.ceil((+b - +a) / 86400000)
export function subInfo(d: AppData) {
  const start = new Date(d.sub.startedAt)
  const end = new Date(start)
  if (d.sub.plan === 'trial') end.setDate(end.getDate() + SUBSCRIPTION.trialDays)
  else end.setMonth(end.getMonth() + SUBSCRIPTION.plans[d.sub.plan].months)
  return { end, left: Math.max(0, daysBetween(new Date(), end)) }
}

export function ProfileScreen() {
  const { t, data, prefs, setPrefs, update, go, account, toast } = useStore()
  const [edit, setEdit] = useState<'name' | 'age' | 'docs' | null>(null)
  const [val, setVal] = useState('')
  const [confirm, setConfirm] = useState(false)
  const [bioOk, setBioOk] = useState(false)
  useEffect(() => { bioAvailable().then(setBioOk) }, [])
  const [canInstall, setCanInstall] = useState(false)
  useEffect(() => onInstallOffer(setCanInstall), [])
  const { signOut } = useStore()
  const p = data.profile
  const s = subInfo(data)
  const row = (k: string, v: string, onClick?: () => void) => (
    <button onClick={onClick} disabled={!onClick} className="w-full min-h-14 flex items-center justify-between gap-3 px-4 border-b border-[#EDF2F0] last:border-0 text-left">
      <span className="text-ink-soft text-[length:calc(14.5px*var(--ts))]">{k}</span><span className="font-semibold text-right flex items-center gap-2">{v}{onClick && <span aria-hidden className="text-teal">›</span>}</span>
    </button>
  )
  const saveEdit = () => {
    if (!edit) return
    if (edit !== 'docs' && !val.trim()) return
    update((d) => ({ ...d, profile: d.profile && { ...d.profile, [edit === 'name' ? 'name' : edit === 'age' ? 'ageBand' : 'doctors']: val.trim() } }))
    setEdit(null)
  }
  return (
    <Screen title={t.profileTitle}>
      <div className="flex items-center gap-3">
        <span className="w-14 h-14 rounded-full border-2 border-marigold bg-marigold-soft flex items-center justify-center font-bold text-[length:calc(22px*var(--ts))] text-teal-dark">{p?.name.slice(0, 1).toUpperCase()}</span>
        <div className="min-w-0"><b className="block text-[length:calc(20px*var(--ts))] [overflow-wrap:anywhere]">{p?.name}</b><span className="text-[length:calc(13.5px*var(--ts))] text-ink-soft">{t.signedWith}: {account?.kind === 'demo' ? t.demoBadge : account?.label}</span></div>
      </div>
      <button onClick={() => go('plans')} className="text-left">
        <Card tone={data.sub.plan === 'trial' ? 'marigold' : 'mint'} className="flex items-center gap-3">
          <span className="flex-1"><span className="text-[length:calc(13px*var(--ts))] font-semibold text-ink-soft">{t.kSub}</span>
            <b className="block">{t[data.sub.plan]} · {t.example}</b>
            <span className="text-[length:calc(13.5px*var(--ts))]">{data.sub.plan === 'trial' ? `${t.endsOn} ${fmtDate(s.end.toISOString(), prefs.lang)} · ${t.daysLeft(s.left)}` : `${t.expires} ${fmtDate(s.end.toISOString(), prefs.lang)}`}</span></span>
          <Tag tone={data.sub.plan === 'trial' ? 'marigold' : 'mint'}>{data.sub.plan === 'trial' ? t.trial : t.subscribed}</Tag>
        </Card>
      </button>
      <Card className="!p-0 overflow-hidden">
        {row(t.kName, p?.name ?? '', () => { setVal(p?.name ?? ''); setEdit('name') })}
        {row(t.kAge, p?.ageBand ?? '', () => { setVal(p?.ageBand ?? ''); setEdit('age') })}
        {row(t.kDocs, p?.doctors || '—', () => { setVal(p?.doctors ?? ''); setEdit('docs') })}
        {row(t.kLang, prefs.lang === 'hi' ? 'हिंदी' : 'English', () => setPrefs({ lang: prefs.lang === 'hi' ? 'en' : 'hi' }))}
        {row(t.kRead, prefs.voice ? t.onLbl : t.offLbl, () => { setPrefs({ voice: !prefs.voice }); toast(prefs.voice ? t.voiceMutedToast : t.voiceOnToast) })}
        {row(t.kText, t.textSizes[prefs.textSize ?? 'm'], () => setPrefs({ textSize: ({ m: 'l', l: 'xl', xl: 'm' } as const)[prefs.textSize ?? 'm'] }))}
        {row(t.kMic, prefs.mic !== false ? t.onLbl : t.offLbl, () => setPrefs({ mic: prefs.mic === false }))}
        {row(t.changePin, '', () => go('pin', { from: 'profile' }))}
        {ANALYTICS_AVAILABLE && row(t.anaRow, prefs.analytics ? t.onLbl : t.offLbl, () => { setPrefs({ analytics: !prefs.analytics }); toast(prefs.analytics ? t.anaOffToast : t.anaOnToast) })}
        {canInstall && row(t.kInstall, t.installAdd, async () => { if (await askInstall()) toast(t.installedToast) })}
        {bioOk && row(t.kBio, data.profile?.bioId ? t.onLbl : t.offLbl, async () => {
          if (data.profile?.bioId) { update((d) => ({ ...d, profile: d.profile && { ...d.profile, bioId: undefined } })); toast(t.bioOffToast); return }
          try { const id = await bioRegister(data.profile?.name ?? ''); update((d) => ({ ...d, profile: d.profile && { ...d.profile, bioId: id } })); toast(t.bioOnToast) } catch { toast(t.bioFail, 'error') }
        })}
        {row(t.myRecords, String(data.docs.length), () => go('doc'))}
      </Card>
      <Btn kind="secondary" className="!border-danger !text-danger" onClick={() => setConfirm(true)}>⇥ {t.signOut}</Btn>
      <p className="text-[length:calc(14px*var(--ts))] text-ink-soft m-0">🔒 {t.promise}</p>
      <Btn kind="ghost" onClick={() => go('testing')}>{t.testing}</Btn>

      <Sheet open={!!edit} onClose={() => setEdit(null)} label={t.edit}>
        {edit === 'age' ? (
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={t.kAge}>{['18-24', '25-34', '35-44', '45-54', '55-64', '65+'].map((b) => <Chip key={b} selected={val === b} onClick={() => setVal(b)}>{b}</Chip>)}</div>
        ) : (
          <Field id="pedit" label={edit === 'name' ? t.kName : t.kDocs} value={val} onChange={setVal} />
        )}
        <div className="flex gap-3 mt-4"><Btn kind="secondary" className="flex-1" onClick={() => setEdit(null)}>{t.cancel}</Btn><Btn className="flex-1" onClick={saveEdit} disabled={edit !== 'docs' && !val.trim()}>{t.saveChanges}</Btn></div>
      </Sheet>
      <Sheet open={confirm} onClose={() => setConfirm(false)} label={t.signOutH}>
        <h2 className="font-serif text-[length:calc(22px*var(--ts))] text-teal-dark m-0">{t.signOutH}</h2>
        <p className="text-[length:calc(15px*var(--ts))]">{t.signOutBody}</p>
        <div className="flex flex-col gap-2.5">
          <Btn kind="danger" onClick={() => { setConfirm(false); signOut() }}>{t.yesSignOut}</Btn>
          <Btn kind="secondary" onClick={() => setConfirm(false)}>{t.staySignedIn}</Btn>
        </div>
      </Sheet>
    </Screen>
  )
}

/** Screen 17: free trial, monthly and yearly plans. No payments: choosing only changes the test state. */
export function PlansScreen() {
  const { t, data, update, toast, prefs, account } = useStore()
  const s = subInfo(data)
  const plans = (['trial', 'monthly', 'yearly'] as const)
  const choose = (plan: typeof plans[number]) => {
    update((d) => ({ ...d, sub: { plan, startedAt: new Date().toISOString() } }))
    if (account && account.kind !== 'demo' && data.profile) import('../services/remote').then((m) => m.pushProfile(account.id, data.profile!, prefs, { plan, startedAt: new Date().toISOString() }).catch(() => {}))
    toast(t.planSwitched)
  }
  return (
    <Screen title={t.choosePlan}>
      <Card tone="marigold"><p className="m-0 text-[length:calc(14.5px*var(--ts))]">{t.planPriceNote}</p></Card>
      {plans.map((p) => {
        const current = data.sub.plan === p
        const price = p === 'trial' ? `${SUBSCRIPTION.trialDays} ${prefs.lang === 'hi' ? 'दिन' : 'days'} · ${t.example}` : prefs.lang === 'hi' ? SUBSCRIPTION.plans[p].priceLabelHi : SUBSCRIPTION.plans[p].priceLabel
        return (
          <Card key={p} tone={current ? 'mint' : 'white'} className={current ? 'border-2 border-teal' : ''}>
            <div className="flex items-center justify-between gap-2"><b className="text-[length:calc(18px*var(--ts))]">{t[p]}</b>{current && <Tag tone="mint">✓ {p === 'trial' ? t.trial : t.subscribed}</Tag>}</div>
            <p className="m-0 mt-1 text-ink-soft">{price}</p>
            {current && <p className="m-0 mt-1 text-[length:calc(14px*var(--ts))]">{p === 'trial' ? `${t.endsOn} ${fmtDate(s.end.toISOString(), prefs.lang)} · ${t.daysLeft(s.left)}` : `${t.expires} ${fmtDate(s.end.toISOString(), prefs.lang)}`}</p>}
            {!current && <Btn kind="secondary" className="mt-3 w-full" onClick={() => choose(p)}>{t.selectPlan}</Btn>}
          </Card>
        )
      })}
    </Screen>
  )
}

/** Testing tools: separate from the normal experience. Fictional scenarios + reset. */
export function TestingScreen() {
  const { t, update, resetAll, go, event } = useStore()
  const [confirm, setConfirm] = useState(false)
  const load = (k: keyof typeof SCENARIOS) => {
    const sc = SCENARIOS[k]
    const c = { life: sc.life, age: sc.age, answers: { ...sc.answers }, step: 0 } as AppData['check']
    const r = evaluate(c)
    update((d) => ({ ...d, check: { ...c, result: r.level, signs: r.signs, at: new Date().toISOString() } }))
    event('check', r.level)
    go('result')
  }
  const visitScenario = (withPlan: boolean) => {
    update((d) => ({
      ...d,
      visit: { concern: 'Heavy periods (fictional)', questions: [{ id: uid(), text: 'Why are my periods so heavy?' }, { id: uid(), text: 'Do I need a blood test?' }], date: new Date(Date.now() + 4 * 86400000).toISOString().slice(0, 10), savedAt: new Date().toISOString(), stage: 'kit' },
      plan: withPlan ? [
        { id: uid(), kind: 'test', title: 'Blood test (haemoglobin)', when: 'By 22 December', remindAt: new Date(Date.now() + 60000).toISOString(), status: 'due' },
        { id: uid(), kind: 'med', title: 'Iron tablet, once a day', when: '3 months', remindAt: new Date(Date.now() + 3600000).toISOString(), status: 'due' },
      ] : d.plan,
    }))
    go(withPlan ? 'plan' : 'kit')
  }
  return (
    <Screen title={t.testing}>
      <Tag>{t.demoBadge}</Tag>
      <h3 className="m-0 font-bold text-teal-dark">{t.loadScenario}</h3>
      <Btn kind="secondary" onClick={() => load('usual')}>1 · {t.usualH}</Btn>
      <Btn kind="secondary" onClick={() => load('worth')}>2 · {t.worthH}</Btn>
      <Btn kind="secondary" onClick={() => load('urgent')}>3 · {t.urgentH}</Btn>
      <Btn kind="secondary" onClick={() => visitScenario(false)}>4 · {t.kitTitle}</Btn>
      <Btn kind="secondary" onClick={() => visitScenario(true)}>5 · {t.planTitle}</Btn>
      <Btn kind="secondary" onClick={() => go('doc')}>6 · {t.docTitle}</Btn>
      <Btn kind="danger" onClick={() => setConfirm(true)}>{t.resetDemo}</Btn>
      <Sheet open={confirm} onClose={() => setConfirm(false)} label={t.resetDemo}>
        <p className="text-[length:calc(15px*var(--ts))] mt-0">{t.resetConfirm}</p>
        <div className="flex gap-3"><Btn kind="secondary" className="flex-1" onClick={() => setConfirm(false)}>{t.cancel}</Btn><Btn kind="danger" className="flex-1" onClick={() => { setConfirm(false); resetAll() }}>{t.resetDemo}</Btn></div>
      </Sheet>
    </Screen>
  )
}
