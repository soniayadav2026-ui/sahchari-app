import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { ConsultScene } from '../art/scenes'
import { useVoiceOptions } from '../components/nav'
import { Btn, Card, Choice, Field, H1, Screen, Sheet, Tag, Waveform, fmtDate , SceneSlot } from '../components/ui'
import { liveTranscribe } from '../services/voice'
import { loadBlob, saveBlob } from '../services/local'
import { openRecorder, recordingSupported, type Recorder } from '../services/recorder'
import { useStore, uid } from '../state/store'
import { suggestQuestions } from '../logic/suggest'
import type { PlanItem, SummaryLine } from '../state/types'

// The recorder must survive moving from "Record?" to "Recording", so it lives outside React.
let activeRecorder: Recorder | null = null

/** Screen 8: one-page summary, questions, visit date. */
export function KitScreen() {
  const { t, data, update, go, award, toast, event, prefs } = useStore()
  const v = data.visit
  const [q, setQ] = useState('')
  const [editing, setEditing] = useState<string | null>(null)
  const signs = (data.check.signs ?? []).map((k) => (t as unknown as Record<string, string>)[k])
  const setV = (patch: Partial<typeof v>) => update((d) => ({ ...d, visit: { ...d.visit, ...patch } }))
  const addQ = () => { if (!q.trim()) return; setV({ questions: [...v.questions, { id: uid(), text: q.trim() }] }); setQ('') }
  const save = () => {
    const at = new Date().toISOString()
    update((d) => {
      const others = d.plan.filter((p) => p.id !== 'visit-date')
      const visitItem: PlanItem[] = d.visit.date ? [{ id: 'visit-date', kind: 'visit', title: t.visitDate, when: d.visit.date, remindAt: new Date(d.visit.date + 'T09:00').toISOString(), status: 'due' }] : []
      return { ...d, visit: { ...d.visit, savedAt: at, stage: 'kit' }, plan: [...visitItem, ...others] }
    })
    event('visit', 'kit')
    award('m_prepared')
    toast(t.visitSaved)
    go('visit')
  }
  useVoiceOptions(['save', 'सेव', 'सेव करें'], () => save(), { onText: (x) => setQ(x), numbered: false })
  return (
    <Screen title={t.kitTitle} step="8" caption={t.capKit} actions={<Btn onClick={save}>{t.saveVisit}</Btn>}>
      <Card className="border-l-4 border-teal">
        <span className="text-[length:calc(12.5px*var(--ts))] font-bold tracking-wide text-teal">{t.oneSummary}</span>
        <b className="block mt-1">{data.profile?.name}, {data.profile?.ageBand}</b>
        {data.check.result ? (
          <>
            <p className="m-0 mt-1">{t.periodCheck}, {fmtDate(data.check.at, prefs.lang)}: <b>{{ usual: t.usualH, worth: t.worthH, urgent: t.urgentH }[data.check.result]}</b></p>
            {signs.length > 0 && <ul className="m-0 mt-1 pl-5 text-[length:calc(14.5px*var(--ts))]">{signs.map((s) => <li key={s}>{s}</li>)}</ul>}
          </>
        ) : (
          <>
            <p className="m-0 mt-1 text-ink-soft text-[length:calc(14px*var(--ts))]">{t.noCheck}</p>
            <Field id="concern" label="" value={v.concern ?? ''} onChange={(x) => setV({ concern: x })} placeholder={t.concernPh} />
          </>
        )}
        {data.docs.length > 0 && <p className="m-0 mt-2 text-[length:calc(14px*var(--ts))]">📄 {data.docs.length} · {t.myRecords}</p>}
      </Card>
      <div>
        <b className="text-teal-dark">{t.myQs}</b>
        <ul className="list-none m-0 p-0 mt-2 flex flex-col gap-2">
          {v.questions.map((x, n) => (
            <li key={x.id} className="bg-white rounded-2xl px-3 py-2 flex items-center gap-2 shadow-sm">
              <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#FFD58A] to-marigold text-[#3D2400] font-bold flex items-center justify-center text-[length:calc(13px*var(--ts))]">{n + 1}</span>
              {editing === x.id
                ? <input autoFocus aria-label={t.edit} defaultValue={x.text} onBlur={(e) => { setV({ questions: v.questions.map((y) => (y.id === x.id ? { ...y, text: e.target.value.trim() || y.text } : y)) }); setEditing(null) }} className="flex-1 min-h-11 rounded-xl border-2 border-teal px-2" />
                : <button className="flex-1 text-left min-h-11" onClick={() => setEditing(x.id)}>{x.text}</button>}
              <button onClick={() => setV({ questions: v.questions.filter((y) => y.id !== x.id) })} aria-label={`${t.remove}: ${x.text}`} className="w-11 h-11 rounded-full text-danger text-[length:calc(20px*var(--ts))]">×</button>
            </li>
          ))}
        </ul>
        <div className="flex gap-2 mt-2 items-end">
          <div className="flex-1"><Field id="newq" label={t.addQ} value={q} onChange={setQ} placeholder={t.qPh} /></div>
          <Btn kind="secondary" onClick={addQ} disabled={!q.trim()} aria-label={t.addQ}>+</Btn>
        </div>
      </div>
      <label className="block">
        <span className="block text-[length:calc(14px*var(--ts))] font-semibold text-ink-soft mb-1">{t.visitDate}</span>
        <input type="date" value={v.date ?? ''} onChange={(e) => setV({ date: e.target.value })} className="w-full min-h-12 rounded-2xl border-2 border-[#C9D8D4] px-4 bg-white" />
      </label>
    </Screen>
  )
}

/** Screen 9: the doctor-friendly summary, and the choice to record. */
export function VisitScreen() {
  const { t, data, go } = useStore()
  const signs = (data.check.signs ?? []).map((k) => (t as unknown as Record<string, string>)[k])
  useVoiceOptions(['record', 'रिकॉर्ड', 'without', 'बिना'], (i) => go(i < 2 ? 'recask' : 'norec'), { numbered: false })
  return (
    <Screen title={t.atVisitTitle} step="9" caption={t.capVisit} actions={<>
      <Btn onClick={() => go('recask')}>● {t.startRec}</Btn>
      <Btn kind="secondary" onClick={() => go('norec')}>{t.noRecBtn}</Btn>
    </>}>
      <SceneSlot><ConsultScene alt={t.atVisitTitle} /></SceneSlot>
      <Card className="border-2 border-teal">
        <span className="text-[length:calc(12.5px*var(--ts))] font-bold tracking-wide text-teal">{t.forDoctor}</span>
        <dl className="m-0 mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[length:calc(15px*var(--ts))]">
          <dt className="text-ink-soft">{t.kName}</dt><dd className="m-0 font-semibold">{data.profile?.name} · {data.profile?.ageBand}</dd>
          {data.check.result && <><dt className="text-ink-soft">{t.resultTitle}</dt><dd className="m-0 font-semibold">{{ usual: t.usualH, worth: t.worthH, urgent: t.urgentH }[data.check.result]}</dd></>}
          {signs.length > 0 && <><dt className="text-ink-soft">{t.signsMatched}</dt><dd className="m-0">{signs.join('; ')}</dd></>}
          {data.visit.concern && <><dt className="text-ink-soft">✎</dt><dd className="m-0">{data.visit.concern}</dd></>}
        </dl>
        {data.visit.questions.length > 0 && <><b className="block mt-3 text-teal-dark">{t.myQs}</b><ol className="m-0 pl-5">{data.visit.questions.map((q) => <li key={q.id}>{q.text}</li>)}</ol></>}
      </Card>
    </Screen>
  )
}

/** Screen 10a: consent first. Nothing records until she taps Yes. */
export function RecAskScreen() {
  const { t, update, go, toast } = useStore()
  const [busy, setBusy] = useState(false)
  const supported = recordingSupported()
  const yes = async () => {
    setBusy(true)
    try {
      activeRecorder = await openRecorder()
      activeRecorder.start()
      update((d) => ({ ...d, visit: { ...d.visit, consent: true, stage: 'visit' } }))
      go('recording', {}, { replace: true })
    } catch { toast(t.micDenied, 'error') } finally { setBusy(false) }
  }
  const no = () => { update((d) => ({ ...d, visit: { ...d.visit, consent: false } })); go('norec', {}, { replace: true }) }
  useVoiceOptions([t.yes, t.no], (i) => (i === 0 ? yes() : no()), { numbered: false })
  return (
    <Screen title={t.recTitle} step="10" caption={t.capAsk} actions={supported ? <>
      <Btn onClick={yes} disabled={busy}>{t.yes}</Btn>
      <Btn kind="secondary" onClick={no}>{t.no}</Btn>
    </> : <Btn onClick={no}>{t.noRecBtn}</Btn>}>
      <H1>{t.askH}</H1>
      <p className="m-0">{t.askSub}</p>
      {!supported && <Card tone="marigold"><p className="m-0">{t.recUnsupported}</p></Card>}
      <p className="text-[length:calc(14px*var(--ts))] text-ink-soft m-0">🔒 {t.savedTo}</p>
    </Screen>
  )
}

const mmss = (ms: number) => `${String(Math.floor(ms / 60000)).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`

/** Screen 10b: recording with timer, live waveform, pause/resume and stop. */
/** Below this confidence a live-word line counts as unclear. */
const UNCLEAR_BELOW = 0.6

export function RecordingScreen() {
  const { t, update, go, event, prefs } = useStore()
  // Live words: off until she turns them on and agrees to the speech service (it may send sound to its servers)
  const [live, setLive] = useState(false)
  const [ask, setAsk] = useState(false)
  const [lines, setLines] = useState<string[]>([])
  const [interim, setInterim] = useState('')
  const [liveErr, setLiveErr] = useState<string>()
  const stopLive = useRef<(() => void) | null>(null)
  const linesRef = useRef<string[]>([])
  linesRef.current = lines
  const unclearRef = useRef<string[]>([])
  const listBox = useRef<HTMLDivElement>(null)
  const startWords = () => {
    stopLive.current?.()
    // Listens in Hindi mode whatever her app language, so Hindi from her or the doctor is caught.
    // Limit: English words may come out in Hindi letters or be missed. Writing each language in its own
    // script needs a speech service with language detection (planned next step).
    stopLive.current = liveTranscribe(prefs.lang, (text, final, conf) => {
      if (final) { setLines((l) => [...l, text]); setInterim(''); if (conf !== undefined && conf < UNCLEAR_BELOW) unclearRef.current.push(text) } else setInterim(text)
    }, (err) => { setLiveErr(err === 'denied' ? t.liveDenied : t.liveFail); setLive(false); stopLive.current = null }, { mixed: true })
  }
  const endWords = () => { stopLive.current?.(); stopLive.current = null; setInterim('') }
  useEffect(() => () => { stopLive.current?.() }, [])
  useEffect(() => { listBox.current?.scrollTo({ top: listBox.current.scrollHeight }) }, [lines, interim])
  const [ms, setMs] = useState(0)
  const [lvl, setLvl] = useState(0)
  const [paused, setPaused] = useState(false)
  const [saving, setSaving] = useState(false)
  const acc = useRef({ total: 0, since: Date.now() })
  useEffect(() => {
    if (!activeRecorder) { go('recask', {}, { replace: true }); return }
    let raf = 0
    const tick = () => {
      const r = activeRecorder
      if (r) { setLvl(r.state() === 'recording' ? r.level() : 0); setMs(acc.current.total + (r.state() === 'recording' ? Date.now() - acc.current.since : 0)) }
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [go])
  const togglePause = () => {
    const r = activeRecorder!
    if (r.state() === 'recording') { acc.current.total += Date.now() - acc.current.since; r.pause(); setPaused(true); if (live) endWords() }
    else { acc.current.since = Date.now(); r.resume(); setPaused(false); if (live) startWords() }
  }
  const stop = async () => {
    const r = activeRecorder!
    setSaving(true)
    const dur = acc.current.total + (r.state() === 'recording' ? Date.now() - acc.current.since : 0)
    endWords()
    const blob = await r.stop()
    activeRecorder = null
    const id = uid()
    await saveBlob(id, blob)
    update((d) => ({ ...d, visit: { ...d.visit, recordingId: id, durationMs: dur, simulated: true, liveText: linesRef.current.length ? linesRef.current : undefined, liveUnclear: unclearRef.current.length ? [...unclearRef.current] : undefined, stage: 'recorded', summary: undefined, summaryConfirmed: false, quickAnswer: undefined } }))
    event('visit', 'recorded')
    setTimeout(() => go(data_hasQuestions() ? 'beforeleave' : 'quickcheck', {}, { replace: true }), 900)
  }
  const { data } = useStore()
  const data_hasQuestions = () => data.visit.questions.some((q) => !q.asked && !q.saved)
  return (
    <Screen title={t.recTitle} step="10" caption={saving ? t.preparing : t.capRec} noBack actions={saving ? undefined : <div className="flex gap-3">
      <Btn kind="secondary" className="flex-1" onClick={togglePause}>{paused ? '▶ ' + t.resumeRec : 'Ⅱ ' + t.pause}</Btn>
      <Btn kind="danger" className="flex-1" onClick={stop}>■ {t.stop}</Btn>
    </div>}>
      <SceneSlot><ConsultScene alt={t.recording} recording={!paused} /></SceneSlot>
      <div className="flex flex-col items-center gap-1" role="timer" aria-live="off">
        <Tag tone={paused ? 'marigold' : 'danger'}>{paused ? t.paused : '● ' + t.recording}</Tag>
        <span className="font-serif text-[length:calc(48px*var(--ts))] text-teal-dark tabular-nums" aria-label={mmss(ms)}>{mmss(ms)}</span>
        <Waveform level={lvl} active={!paused} />
      </div>
      {saving && <motion.p className="text-center font-semibold text-teal-dark" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.2, repeat: Infinity }}>{t.preparing}</motion.p>}
      <p className="text-[length:calc(14px*var(--ts))] text-ink-soft m-0 text-center">🔒 {t.savedTo}</p>
      {!saving && (live ? (
        <section aria-label={t.liveH} className="flex-1 !shrink min-h-[160px] flex flex-col gap-2 bg-white/90 border border-[#D9E3E0] rounded-2xl p-3 shadow-[0_4px_14px_rgba(14,107,107,0.08)]">
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${paused ? 'bg-marigold' : 'bg-danger animate-pulse'}`} aria-hidden />
            <b className="flex-1 text-teal-dark text-[length:calc(15px*var(--ts))]">{t.liveH}</b>
            <button onClick={() => { endWords(); setLive(false) }} className="min-h-11 px-3 rounded-full text-[length:calc(13px*var(--ts))] font-semibold text-teal-dark underline">{t.liveOff}</button>
          </div>
          <div ref={listBox} data-testid="live-words" aria-live="polite" className="flex-1 min-h-0 max-h-[40vh] overflow-y-auto flex flex-col gap-1.5 text-[length:calc(15.5px*var(--ts))] leading-snug">
            {lines.length === 0 && !interim && <p className="m-0 text-ink-soft">{paused ? t.livePaused : t.liveEmpty}</p>}
            {lines.map((l, i) => <p key={i} className="m-0">{l}</p>)}
            {interim && <p className="m-0 text-ink-soft italic">{interim}</p>}
            {paused && lines.length > 0 && <p className="m-0 text-marigold-deep text-[length:calc(13px*var(--ts))] font-semibold">{t.livePaused}</p>}
          </div>
          <p className="m-0 text-[length:calc(12.5px*var(--ts))] text-ink-soft">{t.liveNote}</p>
        </section>
      ) : (
        <div className="flex flex-col items-center gap-2">
          <Btn kind="secondary" onClick={() => { setLiveErr(undefined); setAsk(true) }}>{t.liveOn}</Btn>
          {liveErr && <p role="alert" className="m-0 text-center text-danger font-semibold text-[length:calc(14px*var(--ts))]">⚠ {liveErr}</p>}
        </div>
      ))}
      <Sheet open={ask} onClose={() => setAsk(false)} label={t.liveAskH}>
        <H1>{t.liveAskH}</H1>
        <p className="m-0">{t.liveAskBody}</p>
        <div className="flex flex-col gap-2 mt-3">
          <Btn onClick={() => { setAsk(false); setLive(true); setLines([]); unclearRef.current = []; if (!paused) startWords() }}>{t.liveAgree}</Btn>
          <Btn kind="ghost" onClick={() => setAsk(false)}>{t.liveNo}</Btn>
        </div>
      </Sheet>
    </Screen>
  )
}

/** Screen 11a: up to two of her questions, only if some are still open. */
export function BeforeLeaveScreen() {
  const { t, data, update, go } = useStore()
  const open = data.visit.questions.filter((q) => !q.asked && !q.saved).slice(0, 2)
  useEffect(() => { if (open.length === 0) go('quickcheck', {}, { replace: true }) }, [open.length, go])
  const mark = (id: string, k: 'asked' | 'saved') => update((d) => ({ ...d, visit: { ...d.visit, questions: d.visit.questions.map((q) => (q.id === id ? { ...q, [k]: true } : q)) } }))
  return (
    <Screen title={t.atVisitTitle} step="11" caption={t.capBefore} actions={<Btn kind="secondary" onClick={() => go('quickcheck', {}, { replace: true })}>{t.next}</Btn>}>
      <H1>{t.beforeLeaveH}</H1>
      <p className="m-0 text-ink-soft">{t.beforeLeaveSub}</p>
      {open.map((q, n) => (
        <Card key={q.id} tone="marigold">
          <div className="flex gap-2 items-start"><span className="w-7 h-7 rounded-full bg-marigold text-[#3D2400] font-bold flex items-center justify-center">{n + 1}</span><b className="flex-1 text-[length:calc(17px*var(--ts))]">{q.text}</b></div>
          <div className="flex gap-2 mt-3"><Btn className="flex-1" onClick={() => mark(q.id, 'asked')}>✓ {t.asked}</Btn><Btn kind="secondary" className="flex-1" onClick={() => mark(q.id, 'saved')}>{t.saveForLater}</Btn></div>
        </Card>
      ))}
    </Screen>
  )
}

/** Screen 11b: clarify one unclear item. Simulated: real speech-to-text is not connected. */
export function QuickCheckScreen() {
  const { t, data, update, go } = useStore()
  const pick = (i: number) => { update((d) => ({ ...d, visit: { ...d.visit, quickAnswer: i, summary: undefined } })); go('summary', {}, { replace: true }) }
  useVoiceOptions(t.quickOpts, pick)
  return (
    <Screen title={t.quickH} step="11" caption={t.capQuick}>
      <Suggestions />
      <Tag>{t.simulated}</Tag>
      <p className="m-0 text-ink-soft">{t.quickSub}</p>
      <H1>{t.quickQ}</H1>
      <div role="radiogroup" className="flex flex-col gap-2.5">{t.quickOpts.map((o, i) => <Choice key={o} selected={data.visit.quickAnswer === i} onClick={() => pick(i)}>{o}</Choice>)}</div>
      <PlayRecording />
    </Screen>
  )
}

/** Questions to ask before leaving, worked out on the phone from the live words (see logic/suggest.ts). */
function Suggestions() {
  const { t, data, update } = useStore()
  const v = data.visit
  const { keys, again } = suggestQuestions(v.liveText, v.liveUnclear)
  const asked = (text: string) => v.questions.some((q) => q.text === text)
  const add = (text: string) => { if (!asked(text)) update((d) => ({ ...d, visit: { ...d.visit, questions: [...d.visit.questions, { id: uid(), text }] } })) }
  const row = (text: string) => (
    <li key={text} className="bg-white rounded-2xl p-3 flex flex-col gap-2">
      <b className="text-[length:calc(15.5px*var(--ts))]">{text}</b>
      {asked(text)
        ? <span className="text-[length:calc(13.5px*var(--ts))] font-semibold text-ok">✓ {t.sugAdded}</span>
        : <Btn kind="secondary" className="!min-h-11 self-start !px-4 text-[length:calc(14px*var(--ts))]" aria-label={`${t.sugAdd}: ${text}`} onClick={() => add(text)}>+ {t.sugAdd}</Btn>}
    </li>
  )
  return (
    <section aria-labelledby="sug-h">
      <Card tone="mint" className="flex flex-col gap-2.5">
        <h2 id="sug-h" className="m-0 font-serif text-[length:calc(20px*var(--ts))] text-teal-dark">{t.sugH}</h2>
        {!v.liveText?.length ? <p className="m-0 text-ink-soft">{t.sugNone}</p> : <>
          <p className="m-0 text-[length:calc(14px*var(--ts))] text-ink-soft">{t.sugSub}</p>
          {again.length > 0 && <>
            <b className="text-marigold-deep text-[length:calc(13px*var(--ts))] uppercase tracking-wide">{t.sugUnclearH}</b>
            <ul className="list-none m-0 p-0 flex flex-col gap-2">{again.map((a) => row(t.sugAgain(a)))}</ul>
          </>}
          {keys.length > 0
            ? <ul className="list-none m-0 p-0 flex flex-col gap-2">{keys.map((k) => row(t[k]))}</ul>
            : again.length === 0 && <p className="m-0">{t.sugAllClear}</p>}
        </>}
      </Card>
    </section>
  )
}

function PlayRecording() {
  const { t, data } = useStore()
  const [url, setUrl] = useState<string>()
  useEffect(() => {
    let u: string | undefined
    if (data.visit.recordingId) loadBlob(data.visit.recordingId).then((b) => { if (b) { u = URL.createObjectURL(b); setUrl(u) } })
    return () => { if (u) URL.revokeObjectURL(u) }
  }, [data.visit.recordingId])
  if (!url) return null
  return <div><b className="text-teal-dark text-[length:calc(14px*var(--ts))]">▶ {t.play} · {mmss(data.visit.durationMs ?? 0)}</b><audio controls src={url} className="w-full mt-1" aria-label={t.play} /></div>
}

function draftSummary(t: ReturnType<typeof useStore>['t'], quick?: number): SummaryLine[] {
  const dur = quick === undefined || quick === 2 ? t.notSure : t.quickOpts[quick]
  // Built only from what the doctor says in the (fictional) transcript: even-numbered turns.
  const [when, ...sooner] = t.turns[6].split(/(?<=[.।])\s+/)
  return [
    { key: 'sCause', text: t.sNoCause },
    { key: 'sMed', text: `${t.turns[4].split(/[,،]/)[0]} · ${dur}` },
    { key: 'sTests', text: t.turns[2] },
    { key: 'sNext', text: when },
    { key: 'sWarn', text: sooner.join(' ') },
  ]
}

/** Screen 11c: the visit summary Sahchari prepared. Every line can be corrected. */
export function SummaryScreen() {
  const { t, data, update, go, award, toast, event } = useStore()
  const v = data.visit
  const lines = v.summary ?? draftSummary(t, v.quickAnswer)
  const [edit, setEdit] = useState<number | null>(null)
  const setLines = (l: SummaryLine[]) => update((d) => ({ ...d, visit: { ...d.visit, summary: l } }))
  const toPlan = () => {
    update((d) => {
      const has = d.plan.some((p) => p.id.startsWith('sum-'))
      const items: PlanItem[] = has ? [] : [
        { id: 'sum-test', kind: 'test', title: lines[2].text, when: '', remindAt: new Date(Date.now() + 2 * 86400000).toISOString(), status: 'due' },
        { id: 'sum-med', kind: 'med', title: lines[1].text, when: '', remindAt: new Date(Date.now() + 86400000).toISOString(), status: 'due' },
        { id: 'sum-visit', kind: 'visit', title: lines[3].text, when: '', remindAt: new Date(Date.now() + 28 * 86400000).toISOString(), status: 'due' },
      ]
      return { ...d, visit: { ...d.visit, summary: lines, summaryConfirmed: true, stage: 'summarised' }, plan: [...d.plan, ...items] }
    })
    event('visit', 'summary')
    award('m_plan')
    toast(t.summarySaved)
    go('rx')
  }
  return (
    <Screen title={t.summaryH} step="11" caption={t.capSummary} actions={<>
      <Btn onClick={toPlan}>{t.nextRx}</Btn>
      <Btn kind="secondary" onClick={() => go('transcript')}>{t.seeTranscript}</Btn>
    </>}>
      <Tag>{t.simulated}</Tag>
      <p className="m-0 text-ink-soft">{t.summarySub}</p>
      <Card className="!p-0 overflow-hidden">
        {lines.map((l, i) => (
          <div key={l.key} className="px-4 py-3 border-b border-[#EDF2F0] last:border-0">
            <span className="text-[length:calc(12.5px*var(--ts))] font-bold text-teal uppercase tracking-wide">{(t as unknown as Record<string, string>)[l.key]}</span>
            {edit === i
              ? <textarea autoFocus aria-label={(t as unknown as Record<string, string>)[l.key]} defaultValue={l.text} rows={2} onBlur={(e) => { setLines(lines.map((x, j) => (j === i ? { ...x, text: e.target.value, edited: true } : x))); setEdit(null) }} className="w-full mt-1 rounded-xl border-2 border-teal p-2" />
              : <button onClick={() => setEdit(i)} className="w-full text-left min-h-11 flex items-start gap-2"><span className="flex-1">{l.text}</span><span aria-hidden className="text-teal">✎</span>{l.edited && <Tag tone="mint">{t.edit}</Tag>}</button>}
          </div>
        ))}
      </Card>
      <Card tone="marigold"><p className="m-0 text-[length:calc(14px*var(--ts))] font-semibold">{t.safety}</p></Card>
      <PlayRecording />
    </Screen>
  )
}

export function TranscriptScreen() {
  const { t, data } = useStore()
  const liveText = data.visit.liveText
  return (
    <Screen title={t.trTitle} step="10" caption={t.trCheck}>
      {liveText && liveText.length > 0 && (
        <Card>
          <b className="block text-teal-dark mb-2">{t.liveSaved}</b>
          <div className="flex flex-col gap-1.5">{liveText.map((l, i) => <p key={i} className="m-0">{l}</p>)}</div>
          <p className="m-0 mt-2 text-[length:calc(12.5px*var(--ts))] text-ink-soft">{t.liveNote}</p>
        </Card>
      )}
      <Tag>{t.simulated}</Tag>
      <Card tone="marigold"><p className="m-0 text-[length:calc(14px*var(--ts))]">{t.trSim}</p></Card>
      <PlayRecording />
      <ol className="list-none m-0 p-0 flex flex-col gap-2">
        {t.turns.map((x, i) => (
          <li key={i} className={`rounded-2xl px-3 py-2 max-w-[88%] ${i % 2 ? 'self-end bg-mint-soft' : 'bg-white'}`}>
            <b className="block text-[length:calc(12.5px*var(--ts))] text-teal">{i % 2 ? t.you : t.doctor}</b>{x}
          </li>
        ))}
      </ol>
    </Screen>
  )
}

/** Screen 11 (no recording): five short questions instead. */
export function NoRecScreen() {
  const { t, data, update, go, award, event } = useStore()
  const reduce = useReducedMotion()
  const nr = data.visit.noRec ?? { answers: [], notes: [] }
  const set = (i: number, a?: number, note?: string) => update((d) => {
    const cur = d.visit.noRec ?? { answers: [], notes: [] }
    const answers = [...cur.answers]; const notes = [...cur.notes]
    if (a !== undefined) answers[i] = a
    if (note !== undefined) notes[i] = note
    return { ...d, visit: { ...d.visit, noRec: { ...cur, answers, notes } } }
  })
  const save = () => {
    update((d) => {
      const cur = d.visit.noRec ?? { answers: [], notes: [] }
      const kinds: PlanItem['kind'][] = ['med', 'med', 'test', 'visit', 'visit']
      const items: PlanItem[] = cur.notes.map((n, i) => (n && cur.answers[i] === 0 && i > 0 ? { id: 'nr-' + i, kind: kinds[i], title: n, when: '', status: 'due' as const } : null)).filter(Boolean) as PlanItem[]
      return { ...d, visit: { ...d.visit, noRec: { ...cur, done: true }, stage: 'summarised' }, plan: [...d.plan.filter((p) => !p.id.startsWith('nr-')), ...items] }
    })
    event('visit', 'norec')
    award('m_plan')
    go('rx', {}, { replace: true })
  }
  return (
    <Screen title={t.noRecTitle} step="11" caption={t.nq[0]} actions={<Btn onClick={save}>{t.answersSaved} → {t.rxTitle}</Btn>}>
      <Card tone="mint"><b>{t.noH}</b> <span>{t.noBody}</span><p className="m-0 text-[length:calc(13.5px*var(--ts))] text-ink-soft mt-1">{t.noRecSub}</p></Card>
      {t.nq.map((q, i) => (
        <motion.div key={i} initial={{ opacity: 0, y: reduce ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : i * 0.05 }}>
          <Card>
            <b className="block mb-2">{i + 1}. {q}</b>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={q}>
              {[t.yes, t.no, t.notSure].map((o, a) => <button key={o} role="radio" aria-checked={nr.answers[i] === a} onClick={() => set(i, a)} className={`min-h-11 rounded-full border-2 font-semibold ${nr.answers[i] === a ? 'bg-teal text-white border-teal' : 'bg-white border-[#C9D8D4]'}`}>{o}</button>)}
            </div>
            {nr.answers[i] === 0 && <div className="mt-2"><Field id={'nrn' + i} label={t.notePh} value={nr.notes[i] ?? ''} onChange={(x) => set(i, undefined, x)} /></div>}
          </Card>
        </motion.div>
      ))}
    </Screen>
  )
}
