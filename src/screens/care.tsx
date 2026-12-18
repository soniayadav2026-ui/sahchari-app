import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { CabinetScene, CompleteScene, GrowthScene, LibraryScene } from '../art/scenes'
import { Btn, Card, Chip, Field, H1, Screen, Sheet, Tag, fmtDate , SceneSlot } from '../components/ui'
import { VOICE_NO, VOICE_YES, useVoiceOptions } from '../components/nav'
import { saveBlob, loadBlob } from '../services/local'
import { renderCard, saveFiles, shareFiles } from '../services/share'
import { readImageText } from '../services/ocr'
import { parseRx } from '../logic/rxread'
import { useStore, uid } from '../state/store'
import type { MilestoneId, PlanItem } from '../state/types'

const kindLabel = (t: ReturnType<typeof useStore>['t'], k: PlanItem['kind']) => ({ test: t.planTests, med: t.planMeds, visit: t.planVisits }[k])
const toLocalInput = (iso?: string) => (iso ? new Date(new Date(iso).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '')

/** Screen 12: tests, medicines and follow-up visits, all editable, each with a reminder. */
export function PlanScreen() {
  const { t, data, update, go, award, prefs, toast } = useStore()
  const [edit, setEdit] = useState<PlanItem | null>(null)
  const [report, setReport] = useState(false)
  const [busy, setBusy] = useState(false)
  /** A picture of her care plan, to send to family or keep. */
  const reportFile = async () => {
    const when = (p: PlanItem) => (/^\d{4}-\d{2}-\d{2}$/.test(p.when) ? fmtDate(p.when, prefs.lang) : p.when)
    const lines = data.plan.map((p) => `${kindLabel(t, p.kind)}: ${p.title}${when(p) ? ` · ${when(p)}` : ''}${p.status === 'done' ? ` · ✓ ${t.doneLbl}` : ''}`)
    const png = await renderCard({ title: t.reportH, intro: `${data.profile?.name ?? ''} · ${fmtDate(new Date().toISOString(), prefs.lang)}`, signs: lines, body: '', helps: '', foot: t.safety, urgent: false })
    return new File([png], 'sahchari-report.png', { type: 'image/png' })
  }
  const sendReport = async (how: 'share' | 'save') => {
    setBusy(true)
    try {
      const f = await reportFile()
      const r = how === 'share' ? await shareFiles([f], t.reportH) : await saveFiles([f])
      if (r === 'failed') { toast(t.shareFailed, 'error'); return }
      toast(r === 'cancelled' ? t.shareCancelled : r === 'shared' ? t.summarySaved : t.downloadedH)
      if (r !== 'cancelled') setReport(false)
    } finally { setBusy(false) }
  }
  useEffect(() => { if (data.plan.length) award('m_plan') }, [data.plan.length, award])
  const save = (it: PlanItem) => {
    if (!it.title.trim()) return
    update((d) => ({ ...d, plan: d.plan.some((p) => p.id === it.id) ? d.plan.map((p) => (p.id === it.id ? it : p)) : [...d.plan, it] }))
    setEdit(null)
  }
  return (
    <Screen title={t.planTitle} step="12" caption={t.capPlan} actions={<>
      <Btn onClick={() => go('reminders')} disabled={!data.plan.length}>{t.toReminders}</Btn>
      <Btn kind="secondary" onClick={() => go('doc')}>{t.addDoc}</Btn>
      <Btn kind="secondary" onClick={() => setReport(true)} disabled={!data.plan.length}>{t.reportBtn}</Btn>
    </>}>
      <SceneSlot><CabinetScene alt={t.planTitle} items={data.plan.length} /></SceneSlot>
      {!data.plan.length && <Card tone="mint"><p className="m-0">{t.planEmpty}</p></Card>}
      {(['test', 'med', 'visit'] as const).map((k) => {
        const items = data.plan.filter((p) => p.kind === k)
        if (!items.length) return null
        return (
          <section key={k}>
            <h3 className="m-0 mb-2 text-[length:calc(13px*var(--ts))] font-bold uppercase tracking-wide text-teal">{kindLabel(t, k)}</h3>
            <div className="flex flex-col gap-2">
              {items.map((p) => (
                <button key={p.id} onClick={() => setEdit(p)} className="text-left">
                  <Card className="flex items-center gap-3">
                    <span aria-hidden className={`w-3 h-10 rounded-full ${k === 'test' ? 'bg-teal' : k === 'med' ? 'bg-marigold' : 'bg-mint'}`} />
                    <span className="flex-1"><b className={`block ${p.status === 'done' ? 'line-through text-ink-soft' : ''}`}>{p.title}</b>
                      <span className="text-[length:calc(13.5px*var(--ts))] text-ink-soft">{/^\d{4}-\d{2}-\d{2}$/.test(p.when) ? fmtDate(p.when, prefs.lang) : p.when || ''}{p.remindAt ? ` · ⏰ ${fmtDate(p.remindAt, prefs.lang)}` : ` · ${t.reminderOff}`}</span></span>
                    {p.status === 'done' ? <Tag tone="mint">✓ {t.doneLbl}</Tag> : <span aria-hidden className="text-teal">✎</span>}
                  </Card>
                </button>
              ))}
            </div>
          </section>
        )
      })}
      <Btn kind="secondary" onClick={() => setEdit({ id: uid(), kind: 'test', title: '', when: '', status: 'due', remindAt: new Date(Date.now() + 86400000).toISOString() })}>+ {t.addItem}</Btn>
      <Sheet open={!!edit} onClose={() => setEdit(null)} label={t.addItem}>
        {edit && <PlanEditor item={edit} onSave={save} onRemove={() => { update((d) => ({ ...d, plan: d.plan.filter((p) => p.id !== edit.id) })); setEdit(null) }} />}
      </Sheet>
      <Sheet open={report} onClose={() => setReport(false)} label={t.reportH}>
        <h2 className="font-serif text-[length:calc(22px*var(--ts))] text-teal-dark m-0">{t.reportH}</h2>
        <p className="text-[length:calc(15px*var(--ts))]">{t.reportSub}</p>
        <div className="flex flex-col gap-2.5">
          <Btn onClick={() => sendReport('share')} disabled={busy}>{t.shareLbl}</Btn>
          <Btn kind="secondary" onClick={() => sendReport('save')} disabled={busy}>{t.downloadLbl}</Btn>
        </div>
      </Sheet>
    </Screen>
  )
}

function PlanEditor({ item, onSave, onRemove }: { item: PlanItem; onSave: (p: PlanItem) => void; onRemove: () => void }) {
  const { t } = useStore()
  const [it, setIt] = useState(item)
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2" role="radiogroup">{(['test', 'med', 'visit'] as const).map((k) => <Chip key={k} selected={it.kind === k} onClick={() => setIt({ ...it, kind: k })}>{kindLabel(t, k)}</Chip>)}</div>
      <Field id="pt" label={t.itemPh} value={it.title} onChange={(v) => setIt({ ...it, title: v })} />
      <Field id="pw" label={t.whenPh} value={it.when} onChange={(v) => setIt({ ...it, when: v })} />
      <label className="flex items-center gap-3 min-h-12"><input type="checkbox" className="w-6 h-6 accent-[#0E6B6B]" checked={!!it.remindAt} onChange={(e) => setIt({ ...it, remindAt: e.target.checked ? new Date(Date.now() + 86400000).toISOString() : undefined })} /><span className="font-semibold">{it.remindAt ? t.reminderOn : t.reminderOff}</span></label>
      {it.remindAt && <input type="datetime-local" aria-label={t.reminderOn} value={toLocalInput(it.remindAt)} onChange={(e) => e.target.value && setIt({ ...it, remindAt: new Date(e.target.value).toISOString(), status: 'due' })} className="min-h-12 rounded-2xl border-2 border-[#C9D8D4] px-4 bg-white" />}
      <Btn onClick={() => onSave(it)} disabled={!it.title.trim()}>{t.save}</Btn>
      <Btn kind="ghost" className="!text-danger" onClick={onRemove}>{t.remove}</Btn>
    </div>
  )
}

/** Screen 13: Done and Snooze change the saved reminder state. */
export function RemindersScreen() {
  const { t, data, update, go, event, prefs } = useStore()
  const [perm, setPerm] = useState(typeof Notification !== 'undefined' ? Notification.permission : 'denied')
  const items = data.plan.filter((p) => p.remindAt).sort((a, b) => (a.remindAt! < b.remindAt! ? -1 : 1))
  const act = (id: string, kind: 'done' | 'snooze') => {
    update((d) => ({ ...d, plan: d.plan.map((p) => (p.id !== id ? p : kind === 'done' ? { ...p, status: 'done', doneAt: new Date().toISOString() } : { ...p, status: 'snoozed', remindAt: new Date(Date.now() + 3600000).toISOString() })) }))
    const it = data.plan.find((p) => p.id === id)
    if (it) event('reminder', `${kind}|${it.title}`)
  }
  return (
    <Screen title={t.remTitle} step="13" caption={t.notifyLimit} actions={<Btn onClick={() => go('progress')}>{t.toProgress}</Btn>}>
      {perm === 'default' && <Card tone="mint"><p className="m-0 mb-2 text-[length:calc(14.5px*var(--ts))]">{t.notifyAsk}</p><Btn kind="secondary" onClick={async () => setPerm(await Notification.requestPermission())}>{t.notifyBtn}</Btn></Card>}
      {!items.length && <Card><p className="m-0">{t.remEmpty}</p></Card>}
      {items.map((p) => (
        <motion.div key={p.id} layout>
          <Card tone={p.status === 'done' ? 'mint' : new Date(p.remindAt!) < new Date() ? 'marigold' : 'white'}>
            <div className="flex items-center justify-between gap-2"><b className={p.status === 'done' ? 'line-through text-ink-soft' : ''}>{p.title}</b>
              <Tag tone={p.status === 'done' ? 'mint' : p.status === 'snoozed' ? 'marigold' : 'danger'}>{p.status === 'done' ? '✓ ' + t.doneLbl : p.status === 'snoozed' ? t.snoozed : t.due}</Tag></div>
            <p className="m-0 text-[length:calc(14px*var(--ts))] text-ink-soft">⏰ {fmtDate(p.remindAt, prefs.lang)} {new Date(p.remindAt!).toLocaleTimeString(prefs.lang === 'hi' ? 'hi-IN' : 'en-IN', { hour: '2-digit', minute: '2-digit' })}</p>
            {p.status !== 'done' && <div className="flex gap-2 mt-3"><Btn className="flex-1" onClick={() => act(p.id, 'done')}>✓ {t.markDone}</Btn><Btn kind="secondary" className="flex-1" onClick={() => act(p.id, 'snooze')}>{t.snooze}</Btn></div>}
          </Card>
        </motion.div>
      ))}
    </Screen>
  )
}

const MS: MilestoneId[] = ['m_first', 'm_understand', 'm_prepared', 'm_plan', 'm_visit']

/** Screen 14: month and quarter views, timeline, milestones, and a garden that grows. */
export function ProgressScreen() {
  const { t, data, go, prefs } = useStore()
  const [view, setView] = useState<'month' | 'quarter' | 'timeline'>('month')
  const reduce = useReducedMotion()
  const level = MS.filter((m) => data.milestones[m]).length
  const allDone = data.plan.length > 0 && data.plan.every((p) => p.status === 'done')
  const now = new Date()
  const buckets = view === 'quarter' ? [2, 1, 0].map((n) => new Date(now.getFullYear(), now.getMonth() - n, 1)) : [new Date(now.getFullYear(), now.getMonth(), 1)]
  const count = (from: Date, kind?: string) => data.timeline.filter((e) => { const d = new Date(e.at); return d.getFullYear() === from.getFullYear() && d.getMonth() === from.getMonth() && (!kind || e.kind === kind) }).length
  const max = Math.max(1, ...buckets.map((b) => count(b)))
  return (
    <Screen title={t.progTitle} step="14" caption={t.gardenAlt} actions={<Btn disabled={!allDone} onClick={() => go('complete')}>{t.allDone} →</Btn>}>
      <SceneSlot><GrowthScene level={level} alt={t.gardenAlt} /></SceneSlot>
      <div className="flex gap-2" role="tablist">{(['month', 'quarter', 'timeline'] as const).map((v) => <Chip key={v} selected={view === v} onClick={() => setView(v)}>{t[v]}</Chip>)}</div>
      {data.timeline.length === 0 && <Card tone="mint"><p className="m-0">{t.progEmpty}</p></Card>}
      {view !== 'timeline' && data.timeline.length > 0 && (
        <Card>
          <div className="flex items-end gap-4 h-32" role="img" aria-label={buckets.map((b) => `${b.toLocaleDateString(prefs.lang === 'hi' ? 'hi-IN' : 'en-IN', { month: 'long' })}: ${count(b)}`).join(', ')}>
            {buckets.map((b) => (
              <div key={+b} className="flex-1 flex flex-col items-center gap-1">
                <motion.div className="w-full max-w-14 rounded-t-xl bg-teal" initial={{ height: 0 }} animate={{ height: `${(count(b) / max) * 96}px` }} transition={{ duration: reduce ? 0 : 0.5 }} />
                <span className="text-[length:calc(13px*var(--ts))] font-semibold">{b.toLocaleDateString(prefs.lang === 'hi' ? 'hi-IN' : 'en-IN', { month: 'short' })}</span>
              </div>
            ))}
          </div>
          <ul className="m-0 mt-3 pl-5 text-[length:calc(14px*var(--ts))]">
            <li>{t.periodCheck}: {buckets.reduce((s, b) => s + count(b, 'check'), 0)}</li>
            <li>{t.kitTitle}: {buckets.reduce((s, b) => s + count(b, 'visit'), 0)}</li>
            <li>{t.remTitle}: {buckets.reduce((s, b) => s + count(b, 'reminder'), 0)}</li>
          </ul>
        </Card>
      )}
      {view === 'timeline' && (
        <ol className="list-none m-0 p-0 border-l-2 border-mint ml-2">
          {data.timeline.map((e, i) => (
            <li key={i} className="pl-4 pb-3 relative"><span aria-hidden className={`absolute -left-[7px] top-1.5 w-3 h-3 rounded-full ${e.kind === 'milestone' ? 'bg-marigold' : 'bg-teal'}`} />
              <span className="text-[length:calc(12.5px*var(--ts))] text-ink-soft">{fmtDate(e.at, prefs.lang)}</span>
              <span className="block">{e.kind === 'milestone' ? '✿ ' + (t as unknown as Record<string, string>)[e.text] : e.kind === 'check' ? `${t.periodCheck}: ${{ usual: t.usualH, worth: t.worthH, urgent: t.urgentH }[e.text as 'usual']}` : e.kind === 'reminder' && e.text.includes('|') ? `${e.text.startsWith('done|') ? t.doneLbl : t.snoozed}: ${e.text.split('|').slice(1).join('|')}` : e.text}</span></li>
          ))}
        </ol>
      )}
      <section>
        <h3 className="m-0 mb-2 font-bold text-teal-dark">{t.milestones}</h3>
        <div className="flex flex-col gap-2">
          {MS.map((m) => (
            <div key={m} className={`flex items-center gap-3 rounded-2xl px-3 py-2 ${data.milestones[m] ? 'bg-marigold-soft' : 'bg-white/70'}`}>
              <span aria-hidden className={`w-8 h-8 rounded-full flex items-center justify-center ${data.milestones[m] ? 'bg-marigold text-[#3D2400]' : 'bg-[#E3EAE8] text-ink-soft'}`}>{data.milestones[m] ? '✿' : '·'}</span>
              <span className={`flex-1 ${data.milestones[m] ? 'font-semibold' : 'text-ink-soft'}`}>{t[m]}</span>
              {data.milestones[m] && <span className="sr-only">{t.stageDone}</span>}
            </div>
          ))}
        </div>
      </section>
    </Screen>
  )
}

/** Screen 15: gentle celebration; share the visit summary; close. */
export function CompleteScreen() {
  const { t, data, go, award, toast } = useStore()
  useEffect(() => { award('m_visit') }, [award])
  const share = async () => {
    const lines = data.visit.summary?.map((l) => `${(t as unknown as Record<string, string>)[l.key]}: ${l.text}`) ?? data.plan.map((p) => p.title)
    const png = await renderCard({ title: t.summaryH, intro: `${data.profile?.name} · ${t.example}`, signs: lines, body: '', helps: '', foot: t.safety, urgent: false })
    const r = await shareFiles([new File([png], 'sahchari-visit-summary.png', { type: 'image/png' })], t.summaryH)
    if (r === 'failed') toast(t.shareFailed, 'error'); else toast(r === 'cancelled' ? t.shareCancelled : r === 'shared' ? t.summarySaved : t.downloadedH)
  }
  useVoiceOptions([...VOICE_YES, ...VOICE_NO], (i) => (i < VOICE_YES.length ? share() : go('home', {}, { reset: true })), { numbered: false })
  return (
    <Screen title="" caption={t.capComplete} actions={<>
      <Btn onClick={share}>{t.shareSummary}</Btn>
      <Btn kind="secondary" onClick={() => go('home', {}, { reset: true })}>{t.close}</Btn>
    </>}>
      <SceneSlot><CompleteScene alt={t.completeH} /></SceneSlot>
      <H1>{t.completeH}</H1>
      <p className="m-0">✿ {t.m_visit}</p>
    </Screen>
  )
}

/** Screen 16: photo or file → preview → reading on the phone (example values if it can't be read) → correct → save to records. */
/** A file picked on Home ("My medical history") waits here for the records screen. */
let pendingDoc: File | null = null
export const handDocToRecords = (f: File) => { pendingDoc = f }

export function DocScreen() {
  const { t, data, update, toast, event, prefs } = useStore()
  const [file, setFile] = useState<File | null>(null)
  const [url, setUrl] = useState<string>()
  const [fields, setFields] = useState({ date: '', doctor: '', med: '', test: '' })
  const [source, setSource] = useState<'reading' | 'real' | 'example'>('example')
  useEffect(() => { if (!file) return; const u = URL.createObjectURL(file); setUrl(u); return () => URL.revokeObjectURL(u) }, [file])
  useEffect(() => { if (pendingDoc) { pick(pendingDoc); pendingDoc = null } }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const pick = async (f?: File) => {
    if (!f) return
    setFile(f); setSource('reading')
    const date = new Date().toISOString().slice(0, 10)
    const { lines, doctor } = parseRx(await readImageText(f))
    const join = (k: string) => lines.filter((l) => l.kind === k).map((l) => l.text).join('; ')
    if (lines.length || doctor) { setFields({ date, doctor, med: join('med'), test: [join('test'), join('visit')].filter(Boolean).join('; ') }); setSource('real') }
    // Could not read it: example values for her to correct, clearly marked as an example.
    else { setFields({ date, doctor: 'Dr. (name), City Hospital', med: 'Iron tablet, once a day, 3 months', test: 'Blood test (haemoglobin)' }); setSource('example') }
  }
  const save = async () => {
    if (!file) return
    const id = uid()
    await saveBlob(id, file)
    update((d) => ({ ...d, docs: [{ id: uid(), imageId: id, fileName: file.name, fields, savedAt: new Date().toISOString(), simulated: source !== 'real', kind: 'history' as const }, ...d.docs] }))
    event('document', fields.test || fields.med || file.name)
    toast(t.docSaved)
    setFile(null); setUrl(undefined)
  }
  const open = async (imageId?: string) => { if (!imageId) return; const b = await loadBlob(imageId); if (b) window.open(URL.createObjectURL(b), '_blank') }
  return (
    <Screen title={t.docTitle} step="16" actions={file ? <Btn onClick={save} disabled={source === 'reading'}>{t.saveRecords}</Btn> : undefined}>
      <SceneSlot><LibraryScene alt={t.myRecords} count={data.docs.length} /></SceneSlot>
      {!file && (
        <div className="grid grid-cols-2 gap-3">
          <label className="min-h-14 rounded-full bg-teal text-white font-bold flex items-center justify-center cursor-pointer">📷 {t.takePhoto}<input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} /></label>
          <label className="min-h-14 rounded-full bg-white border-2 border-teal text-teal-dark font-bold flex items-center justify-center cursor-pointer">⇪ {t.upload}<input type="file" accept="image/*,application/pdf" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} /></label>
        </div>
      )}
      {file && (
        <>
          <b className="text-teal-dark">{t.docPreview}</b>
          {file.type.startsWith('image/') ? <img src={url} alt={t.docPreview} className="w-full max-h-56 object-contain rounded-2xl bg-white" /> : <Card>📄 {file.name}</Card>}
          {source === 'reading' && <p role="status" className="m-0 font-semibold text-teal-dark">{t.rxReading}</p>}
          {source === 'real' && <><Tag tone="mint">✓ {t.rxReadReal}</Tag><Card tone="mint"><p className="m-0 text-[length:calc(14px*var(--ts))]">{t.rxReadNote}</p></Card></>}
          {source === 'example' && <><Tag>{t.simulated}</Tag><Card tone="marigold"><p className="m-0 text-[length:calc(14px*var(--ts))]">{t.extractSim}</p></Card></>}
          <b className="text-teal-dark">{t.readH}</b>
          <p className="m-0 text-[length:calc(14px*var(--ts))] text-ink-soft">{t.pleaseCheck}</p>
          <Field id="dd" label={t.kDate} value={fields.date} onChange={(v) => setFields({ ...fields, date: v })} type="date" />
          <Field id="ddoc" label={t.kDoc} value={fields.doctor} onChange={(v) => setFields({ ...fields, doctor: v })} />
          <Field id="dmed" label={t.kMed} value={fields.med} onChange={(v) => setFields({ ...fields, med: v })} />
          <Field id="dtest" label={t.kTest} value={fields.test} onChange={(v) => setFields({ ...fields, test: v })} />
        </>
      )}
      <section>
        <h3 className="m-0 mb-2 font-bold text-teal-dark">{t.myRecords}</h3>
        {!data.docs.length && <p className="m-0 text-ink-soft">{t.recordsEmpty}</p>}
        <div className="flex flex-col gap-2">{data.docs.map((d) => (
          <button key={d.id} onClick={() => open(d.imageId)} className="text-left"><Card className="flex items-center gap-3"><span aria-hidden className="w-10 h-12 rounded-lg bg-marigold-soft flex items-center justify-center">📄</span><span className="flex-1"><b className="block">{d.fields.test || d.fields.med || d.fileName}</b><span className="text-[length:calc(13px*var(--ts))] text-ink-soft">{fmtDate(d.fields.date || d.savedAt, prefs.lang)} · {d.fields.doctor}</span></span></Card></button>
        ))}</div>
      </section>
    </Screen>
  )
}
