import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Btn, Card, Chip, H1, Screen, Tag } from '../components/ui'
import { saveBlob } from '../services/local'
import { readImageText } from '../services/ocr'
import { parseRx } from '../logic/rxread'
import { useStore, uid } from '../state/store'
import type { PlanItem } from '../state/types'

type Kind = PlanItem['kind']
type Line = { id: string; kind: Kind; text: string }

/** Example lines, used only when the photo could not be read (PDF, unclear photo, no network for the first download). */
const exampleLines = (lang: 'en' | 'hi'): Line[] => lang === 'hi'
  ? [
      { id: uid(), kind: 'med', text: 'आयरन की गोली, दिन में 1 बार खाने के बाद, 3 महीने' },
      { id: uid(), kind: 'test', text: 'ख़ून की जाँच (हीमोग्लोबिन), 4 हफ़्ते में' },
      { id: uid(), kind: 'visit', text: '3 महीने बाद फिर दिखाएँ' },
    ]
  : [
      { id: uid(), kind: 'med', text: 'Iron tablet, 1 a day after food, for 3 months' },
      { id: uid(), kind: 'test', text: 'Blood test (haemoglobin) in 4 weeks' },
      { id: uid(), kind: 'visit', text: 'Come back in 3 months' },
    ]

const same = (a: string, b: string) => a.trim().toLowerCase().replace(/\s+/g, ' ') === b.trim().toLowerCase().replace(/\s+/g, ' ')

/** Stage 6, "Upload medical records": photo of the prescription → checked lines → added to the care plan. */
export function RxScreen() {
  const { t, prefs, update, go, toast, event } = useStore()
  const reduce = useReducedMotion()
  const [file, setFile] = useState<File | null>(null)
  const [url, setUrl] = useState<string>()
  const [lines, setLines] = useState<Line[]>([])
  const [busy, setBusy] = useState(false)
  /** reading: Tesseract is working · real: lines come from her photo · example: reading failed, example lines */
  const [source, setSource] = useState<'reading' | 'real' | 'example'>('example')
  useEffect(() => { if (!file) return; const u = URL.createObjectURL(file); setUrl(u); return () => URL.revokeObjectURL(u) }, [file])

  const pick = async (f?: File) => {
    if (!f) return
    setFile(f); setLines([]); setSource('reading')
    const read = parseRx(await readImageText(f)).lines
    if (read.length) { setLines(read.map((l) => ({ id: uid(), ...l }))); setSource('real') }
    else { setLines(exampleLines(prefs.lang)); setSource('example') }
  }
  const setLine = (id: string, p: Partial<Line>) => setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...p } : l)))
  const kept = lines.filter((l) => l.text.trim())

  const makePlan = async () => {
    if (!file || !kept.length) return
    setBusy(true)
    const imageId = uid()
    await saveBlob(imageId, file) // the photo stays on this phone
    const today = new Date().toISOString()
    const join = (k: Kind) => kept.filter((l) => l.kind === k).map((l) => l.text.trim()).join('; ')
    update((d) => {
      const add: PlanItem[] = kept
        .filter((l) => !d.plan.some((p) => p.kind === l.kind && same(p.title, l.text)))
        .map((l) => ({ id: 'rx-' + uid(), kind: l.kind, title: l.text.trim(), when: '', status: 'due' as const }))
      return {
        ...d,
        plan: [...d.plan, ...add],
        docs: [{ id: uid(), imageId, fileName: file.name, fields: { date: today.slice(0, 10), doctor: '', med: join('med'), test: join('test') }, savedAt: today, simulated: source !== 'real', kind: 'rx' as const }, ...d.docs],
        visit: { ...d.visit, rxSaved: true },
      }
    })
    event('document', t.rxEvent)
    toast(t.rxAdded)
    go('plan', {}, { replace: true })
  }

  const kindLabel: Record<Kind, string> = { med: t.kMed, test: t.kTest, visit: t.rxVisit }
  return (
    <Screen title={t.rxTitle} step="6" caption={file ? t.capRxCheck : t.capRx}
      actions={<>
        <Btn onClick={makePlan} disabled={!file || !kept.length || busy || source === 'reading'}>{t.rxMakePlan}</Btn>
        <Btn kind="ghost" onClick={() => go('plan', {}, { replace: true })}>{t.rxLater}</Btn>
      </>}>
      <H1>{t.rxH}</H1>
      <p className="m-0 text-ink-soft">{t.rxSub}</p>
      {!file ? (
        <div className="grid grid-cols-2 gap-3">
          <label className="min-h-[112px] rounded-2xl bg-teal text-white font-bold flex flex-col items-center justify-center gap-2 cursor-pointer text-center px-2">
            <span aria-hidden className="text-[length:calc(30px*var(--ts))]">📷</span>{t.takePhoto}
            <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
          </label>
          <label className="min-h-[112px] rounded-2xl bg-white border-2 border-teal text-teal-dark font-bold flex flex-col items-center justify-center gap-2 cursor-pointer text-center px-2">
            <span aria-hidden className="text-[length:calc(30px*var(--ts))]">🖼️</span>{t.rxGallery}
            <input type="file" accept="image/*,application/pdf" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
          </label>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-3">
            {file.type.startsWith('image/')
              ? <img src={url} alt={t.rxPhotoAlt} className="w-24 h-28 object-cover rounded-xl bg-white shadow" />
              : <Card className="w-24 h-28 flex items-center justify-center">📄</Card>}
            <div className="flex-1 flex flex-col gap-1.5 items-start">
              <b className="text-teal-dark">{t.rxPhotoAlt}</b>
              <button onClick={() => { setFile(null); setLines([]); setSource('example') }} className="min-h-11 text-teal-dark font-semibold underline">{t.rxChange}</button>
            </div>
          </div>
          {source === 'reading' && <motion.p role="status" className="m-0 font-semibold text-teal-dark" animate={{ opacity: reduce ? 1 : [0.4, 1, 0.4] }} transition={{ duration: 1.2, repeat: Infinity }}>{t.rxReading}</motion.p>}
          {source === 'real' && <><Tag tone="mint">✓ {t.rxReadReal}</Tag><Card tone="mint"><p className="m-0 text-[length:calc(14px*var(--ts))]">{t.rxReadNote}</p></Card></>}
          {source === 'example' && <><Tag>{t.simulated}</Tag><Card tone="marigold"><p className="m-0 text-[length:calc(14px*var(--ts))]">{file.type.startsWith('image/') ? t.rxReadFail : t.rxSimNote}</p></Card></>}
          <b className="text-teal-dark">{t.rxReadH}</b>
          <ul className="list-none m-0 p-0 flex flex-col gap-2.5" aria-label={t.rxReadH}>
            <AnimatePresence initial={false}>
              {lines.map((l, n) => (
                <motion.li key={l.id} layout={!reduce} initial={{ opacity: 0, y: reduce ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }}
                  className="bg-white rounded-2xl border-2 border-[#D9E3E0] p-3 flex flex-col gap-2">
                  <div className="flex gap-1.5 flex-wrap" role="radiogroup" aria-label={`${t.rxLine} ${n + 1}`}>
                    {(['med', 'test', 'visit'] as Kind[]).map((k) => <Chip key={k} selected={l.kind === k} onClick={() => setLine(l.id, { kind: k })}>{kindLabel[k]}</Chip>)}
                  </div>
                  <div className="flex gap-2 items-start">
                    <textarea aria-label={`${t.rxLine} ${n + 1}`} value={l.text} rows={2} onChange={(e) => setLine(l.id, { text: e.target.value })}
                      className="flex-1 rounded-xl border-2 border-[#C9D8D4] px-3 py-2 text-[length:calc(16px*var(--ts))] bg-cream focus:border-teal outline-none resize-none" />
                    <button onClick={() => setLines((ls) => ls.filter((x) => x.id !== l.id))} aria-label={`${t.rxRemove}: ${l.text}`} className="w-11 h-11 rounded-full bg-white border-2 border-[#D9E3E0] text-danger font-bold">✕</button>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <Btn kind="secondary" onClick={() => setLines((ls) => [...ls, { id: uid(), kind: 'med', text: '' }])}>+ {t.rxAddLine}</Btn>
          <p className="m-0 text-[length:calc(14px*var(--ts))] text-ink-soft">🔒 {t.rxPrivate}</p>
        </>
      )}
    </Screen>
  )
}
