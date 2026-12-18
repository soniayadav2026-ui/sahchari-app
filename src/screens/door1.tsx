import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { GardenPathScene, ResultScene } from '../art/scenes'
import { VOICE_NO, VOICE_YES, useVoiceOptions } from '../components/nav'
import { Btn, Card, Choice, Chip, H1, Screen, Tag, Waveform , SceneSlot } from '../components/ui'
import { evaluate, questionsFor } from '../logic/check'
import { STRINGS, type Lang } from '../i18n/strings'
import { openRecorder, recordingSupported, type Recorder } from '../services/recorder'
import { renderCard, saveFiles, shareFiles } from '../services/share'
import { saveBlob, loadBlob } from '../services/local'
import { useStore, uid } from '../state/store'

const AGES = ['18-24', '25-34', '35-44', '45-54', '55-64', '65+']

/** Screen 4: life stage. */
export function LifeScreen() {
  const { t, data, update, go } = useStore()
  const c = data.check
  const opts = [['yes', t.lifeYes], ['stopped', t.lifeStopped], ['notsure', t.notSure]] as const
  const setLife = (life: typeof opts[number][0]) => update((d) => ({ ...d, check: { ...d.check, life, step: 0, answers: d.check.life === life ? d.check.answers : {} } }))
  useVoiceOptions(opts.map((o) => o[1]), (i) => setLife(opts[i][0]))
  const age = c.age ?? data.profile?.ageBand
  return (
    <Screen title={t.lifeTitle} step="4" caption={t.capLife} actions={<Btn disabled={!c.life} onClick={() => { update((d) => ({ ...d, check: { ...d.check, age, result: undefined } })); go('check') }}>{t.startCheck}</Btn>}>
      <H1>{t.lifeQ}</H1>
      <div role="radiogroup" aria-label={t.lifeQ} className="flex flex-col gap-2.5">
        {opts.map(([k, label]) => <Choice key={k} selected={c.life === k} onClick={() => setLife(k)}>{label}</Choice>)}
      </div>
      <fieldset className="border-0 p-0 m-0">
        <legend className="font-bold text-teal-dark mb-2">{t.ageQ}</legend>
        <div className="grid grid-cols-3 gap-2" role="radiogroup">{AGES.map((a) => <Chip key={a} selected={age === a} onClick={() => update((d) => ({ ...d, check: { ...d.check, age: a } }))}>{a}</Chip>)}</div>
      </fieldset>
    </Screen>
  )
}

function PadPic({ level }: { level: number }) {
  const h = [10, 22, 34, 44][level]
  return (
    <svg width="44" height="60" viewBox="0 0 44 60" aria-hidden>
      <rect x="6" y="4" width="32" height="52" rx="16" fill="#FFFFFF" stroke="#C9D8D4" strokeWidth="2" />
      <clipPath id={'pc' + level}><rect x="6" y="4" width="32" height="52" rx="16" /></clipPath>
      <rect x="6" y={56 - h} width="32" height={h} fill="#B3261E" opacity="0.85" clipPath={`url(#pc${level})`} />
    </svg>
  )
}
function Face({ n, size = 40 }: { n: number; size?: number }) {
  const mouth = ['M15 30 Q22 36 29 30', 'M15 31 Q22 34 29 31', 'M15 32 L29 32', 'M15 34 Q22 29 29 34', 'M15 35 Q22 27 29 35'][n]
  return <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden><circle cx="22" cy="22" r="19" fill={['#CBEBE3', '#E6F4F0', '#FFF1D9', '#FFD9B0', '#FDECEA'][n]} stroke="#0A4F4F" strokeWidth="1.5" /><circle cx="15" cy="18" r="2" fill="#0A4F4F" /><circle cx="29" cy="18" r="2" fill="#0A4F4F" /><path d={mouth} stroke="#0A4F4F" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
}
function Coin({ n }: { n: number }) {
  return <svg width="44" height="30" viewBox="0 0 44 30" aria-hidden><circle cx="13" cy="15" r="9" fill="#E7C66A" stroke="#B8952F" /><text x="13" y="19" fontSize="9" textAnchor="middle" fill="#6B5414">₹</text>{n > 0 && <circle cx="33" cy="15" r={[0, 5, 9, 13][n]} fill="#8E1F1A" opacity="0.85" />}</svg>
}

/** Screen 5: one question at a time; answers are kept when going back. */
export function CheckScreen() {
  const { t, data, update, go, back, event, award, prefs } = useStore()
  const reduce = useReducedMotion()
  const c = data.check
  const qs = questionsFor(c)
  const step = Math.min(c.step, qs.length - 1)
  const q = qs[step]
  const ans = c.answers[q.id]
  const opts: string[] = q.kind === 'days' ? ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10+'] : q.kind === 'yesno' ? [t.yes, t.no, t.notSure] : (t as unknown as Record<string, string[]>)[q.opts!]
  const setAns = (i: number) => update((d) => ({ ...d, check: { ...d.check, answers: { ...d.check.answers, [q.id]: q.kind === 'days' ? i + 1 : i } } }))
  const selected = q.kind === 'days' ? (ans ? ans - 1 : undefined) : ans
  // The chosen option pops out for about a second (not with reduced motion)
  const [pop, setPop] = useState<{ i: number; n: number }>()
  const pick = (i: number) => { setAns(i); if (!reduce) setPop({ i, n: Date.now() }) }
  useEffect(() => setPop(undefined), [q.id])
  useVoiceOptions(opts, pick)
  const next = () => {
    if (step < qs.length - 1) { update((d) => ({ ...d, check: { ...d.check, step: step + 1 } })); return }
    const r = evaluate(c)
    update((d) => ({ ...d, check: { ...d.check, result: r.level, signs: r.signs, at: new Date().toISOString() } }))
    event('check', r.level)
    award('m_understand')
    go('result', {}, { replace: true })
  }
  const prev = () => (step > 0 ? update((d) => ({ ...d, check: { ...d.check, step: step - 1 } })) : back())
  const qText = (t as unknown as Record<string, string>)[q.q]
  const stop = prefs.lang === 'hi' ? '।' : '.'
  const speech = q.kind === 'days' ? qText : `${qText} ${opts.map((o, i) => `${i + 1}, ${o}${stop}`).join(' ')}`
  return (
    <Screen title={c.life === 'stopped' ? t.menoCheck : t.periodCheck} step={t.qOf(step + 1, qs.length)} onBack={prev} caption={(t as unknown as Record<string, string>)[q.h] ?? t.capQ} speech={speech}
      actions={<Btn disabled={selected === undefined} onClick={next}>{step < qs.length - 1 ? t.next : t.seeResult}</Btn>}>
      <SceneSlot><GardenPathScene step={step} total={qs.length} alt={t.periodCheck} /></SceneSlot>
      <AnimatePresence mode="wait">
        <motion.div key={q.id} initial={{ opacity: 0, x: reduce ? 0 : 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: reduce ? 0 : -24 }} transition={{ duration: 0.25 }} className={`flex flex-col gap-3 ${q.kind === 'pain' ? 'flex-1 !shrink' : ''}`}>
          <H1>{(t as unknown as Record<string, string>)[q.q]}</H1>
          <div role="radiogroup" aria-label={(t as unknown as Record<string, string>)[q.q]} className={q.kind === 'pics' ? 'grid grid-cols-2 gap-2.5' : q.kind === 'days' ? 'grid grid-cols-5 gap-2' : q.kind === 'pain' ? 'grid grid-cols-5 gap-1.5' : 'flex flex-col gap-2.5'}>
            {opts.map((o, i) => {
              const sel = selected === i
              const popping = pop?.i === i
              return (
                <motion.div key={popping ? `${i}-${pop.n}` : i} data-pop className={`relative ${popping ? 'z-10' : ''}`}
                  animate={popping ? { scale: [1, 1.12, 1.12, 1] } : { scale: 1 }} transition={popping ? { duration: 1, times: [0, 0.2, 0.75, 1], ease: 'easeOut' } : { duration: 0 }}>
                  {option(o, i, sel)}
                </motion.div>)
            })}
          </div>
          {q.kind === 'pics' && <p className="text-[length:calc(12.5px*var(--ts))] text-ink-soft m-0">{t.picNote}</p>}
          <Tag>{t.demoRules}</Tag>
          {q.kind === 'pain' && selected !== undefined && <BigFace n={selected} label={`${qText} ${opts[selected]}`} reduce={!!reduce} />}
        </motion.div>
      </AnimatePresence>
    </Screen>
  )
  function option(o: string, i: number, sel: boolean) {
              if (q.kind === 'pics') return (
                <button key={i} role="radio" aria-checked={sel} onClick={() => pick(i)} className={`w-full min-h-[112px] rounded-2xl border-2 flex flex-col items-center justify-center gap-1 ${sel ? 'border-teal bg-mint-soft' : 'border-[#D9E3E0] bg-white'}`}>
                  <PadPic level={i} /><span className="font-semibold text-[length:calc(14.5px*var(--ts))]">{i + 1} · {o}</span>{sel && <span className="sr-only">✓</span>}
                </button>)
              if (q.kind === 'days') return <button key={i} role="radio" aria-checked={sel} onClick={() => pick(i)} className={`w-full h-12 rounded-xl border-2 font-bold ${sel ? 'bg-teal text-white border-teal' : 'bg-white border-[#D9E3E0]'}`}>{o}</button>
              if (q.kind === 'pain') return (
                <button key={i} role="radio" aria-checked={sel} onClick={() => pick(i)} className={`w-full min-h-[84px] rounded-xl border-2 flex flex-col items-center justify-center gap-1 px-0.5 ${sel ? 'border-teal bg-mint-soft' : 'border-[#D9E3E0] bg-white'}`}><Face n={i} /><span className="text-[length:calc(11.5px*var(--ts))] font-semibold leading-tight text-center">{o}</span></button>)
              return <Choice key={i} selected={sel} onClick={() => pick(i)} icon={q.id === 'clots' ? <Coin n={i} /> : undefined}>{o}</Choice>
  }
}

/** Last question: the chosen face, as large as the open space below the question allows. */
function BigFace({ n, label, reduce }: { n: number; label: string; reduce: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState(0)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const fit = () => setSize(Math.max(0, Math.min(el.clientWidth, el.clientHeight, 280) - 8))
    fit()
    const ro = new ResizeObserver(fit); ro.observe(el)
    return () => ro.disconnect()
  }, [])
  // On small phones there is no open space: scroll gently so the big face is in view
  const face = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const id = setTimeout(() => face.current?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }), 150)
    return () => clearTimeout(id)
  }, [n, reduce])
  return (
    <div ref={box} className="flex-1 min-h-[120px] flex items-center justify-center">
      <motion.div ref={face} key={n} data-testid="pain-big" role="img" aria-label={label}
        initial={reduce ? false : { scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        className="rounded-full drop-shadow-[0_10px_24px_rgba(14,107,107,0.22)]">
        {size > 0 && <Face n={n} size={size} />}
      </motion.div>
    </div>
  )
}

/** Screen 6: three results. Calm wording, the signs that matched, and where to go. */
export function ResultScreen() {
  const { t, data, go } = useStore()
  const r = data.check.result ?? 'usual'
  const head = { usual: t.usualH, worth: t.worthH, urgent: t.urgentH }[r]
  const cap = { usual: t.capUsual, worth: t.capWorth, urgent: t.capUrgent }[r]
  const source = { usual: t.sourceUsual, worth: t.sourceWorth, urgent: t.sourceUrgent }[r]
  const signs = (data.check.signs ?? []).map((k) => (t as unknown as Record<string, string>)[k])
  useVoiceOptions(r === 'worth' ? [...VOICE_YES, ...VOICE_NO] : [], (i) => (i < VOICE_YES.length ? go('share') : go('home', {}, { reset: true })), { numbered: false })
  return (
    <Screen title={t.resultTitle} step="6" caption={cap} onBack={() => go('check', {}, { replace: true })}
      actions={r === 'usual' ? <Btn onClick={() => go('home', {}, { reset: true })}>{t.backHome}</Btn> : <>
        <Btn onClick={() => go('share')}>{t.sendCard}</Btn>
        <Btn kind="secondary" onClick={() => go('kit')}>{t.prepareVisit}</Btn>
        {r === 'worth' && <Btn kind="ghost" onClick={() => go('home', {}, { reset: true })}>{t.skip}</Btn>}
      </>}>
      <SceneSlot><ResultScene level={r} alt={head} /></SceneSlot>
      <Card tone={r === 'urgent' ? 'danger' : r === 'worth' ? 'marigold' : 'mint'}>
        <div className="flex items-center gap-2"><span aria-hidden className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${r === 'urgent' ? 'bg-danger' : r === 'worth' ? 'bg-marigold-deep' : 'bg-teal'}`}>{r === 'usual' ? '✓' : '!'}</span><H1>{head}</H1></div>
        <p className="m-0 mt-1 font-semibold">{t.notDx}</p>
      </Card>
      <Card>
        <b className="text-teal-dark">{r === 'usual' ? t.weChecked : t.signsMatched}</b>
        <ul className="m-0 mt-2 pl-5 flex flex-col gap-1">{(r === 'usual' ? [t.usualSigns] : signs).map((s) => <li key={s}>{s}</li>)}</ul>
        {r !== 'usual' && <p className="m-0 mt-3"><b>{t.whereH}</b> {r === 'urgent' ? t.whereUrgent : t.whereWorth}</p>}
        <p className="m-0 mt-3 text-[length:calc(13px*var(--ts))] text-ink-soft">{source}</p>
      </Card>
      <Tag>{t.demoRules}</Tag>
    </Screen>
  )
}

export function cardContent(lang: Lang, name: string, level: 'worth' | 'urgent' | 'usual', signs: string[]) {
  const s = STRINGS[lang]
  return { title: level === 'urgent' ? s.cardTitleUrgent : s.cardTitleWorth, intro: s.cardIntro(name), signs: signs.map((k) => (s as unknown as Record<string, string>)[k]), body: s.cardBody, helps: s.cardHelps, foot: s.cardFoot, urgent: level === 'urgent' }
}

/** Screen 7: share card. The phone's own share sheet sends it; we report what really happened. */
export function ShareScreen() {
  const { t, data, update, go, toast, prefs } = useStore()
  const sh = data.share
  const who = sh.who ?? 0
  const cardLang = sh.lang ?? prefs.lang
  const level = data.check.result ?? 'worth'
  const card = cardContent(cardLang, data.profile?.name ?? '', level, data.check.signs ?? [])
  const [rec, setRec] = useState<Recorder | null>(null)
  const [lvl, setLvl] = useState(0)
  const [busy, setBusy] = useState(false)
  const raf = useRef(0)
  useVoiceOptions(t.who, (i) => update((d) => ({ ...d, share: { ...d.share, who: i } })))
  useEffect(() => () => { cancelAnimationFrame(raf.current); rec?.cancel() }, [rec])
  const startNote = async () => {
    try {
      const r = await openRecorder(); r.start(); setRec(r)
      const tick = () => { setLvl(r.level()); raf.current = requestAnimationFrame(tick) }; tick()
    } catch { toast(t.micDenied, 'error') }
  }
  const stopNote = async () => {
    if (!rec) return
    cancelAnimationFrame(raf.current)
    const b = await rec.stop(); setRec(null)
    const id = uid(); await saveBlob(id, b)
    update((d) => ({ ...d, share: { ...d.share, noteId: id } }))
    toast(t.noteSaved)
  }
  const send = async () => {
    setBusy(true)
    try {
      const png = await renderCard(card)
      const files = [new File([png], 'sahchari-card.png', { type: 'image/png' })]
      if (sh.noteId) { const b = await loadBlob(sh.noteId); if (b) files.push(new File([b], 'voice-note.' + (b.type.includes('mp4') ? 'm4a' : 'webm'), { type: b.type })) }
      const outcome = await shareFiles(files, card.title)
      if (outcome === 'cancelled') { toast(t.shareCancelled); return }
      if (outcome === 'failed') { toast(t.shareFailed, 'error'); return }
      update((d) => ({ ...d, share: { ...d.share, outcome: outcome === 'shared' ? 'shared' : 'downloaded', at: new Date().toISOString() } }))
      go('shared', {}, { replace: true })
    } finally { setBusy(false) }
  }
  /** Download only the card picture, and stay on this screen. */
  const saveCard = async () => {
    setBusy(true)
    try {
      const png = await renderCard(card)
      const outcome = await saveFiles([new File([png], 'sahchari-card.png', { type: 'image/png' })])
      if (outcome === 'failed') toast(t.shareFailed, 'error')
      else toast(outcome === 'cancelled' ? t.shareCancelled : t.downloadedH)
    } finally { setBusy(false) }
  }
  return (
    <Screen title={t.shareTitle} step="7" caption={t.capShare} actions={<>
      <Btn onClick={send} disabled={busy}>{t.shareBtn}</Btn>
      <Btn kind="secondary" onClick={saveCard} disabled={busy}><span aria-hidden>⤓</span> {t.downloadCard}</Btn>
      <Btn kind="ghost" onClick={() => go('kit', {}, { replace: true })}>{t.skip}</Btn>
    </>}>
      <fieldset className="border-0 p-0 m-0"><legend className="font-bold text-teal-dark mb-2">{t.sendTo}</legend>
        <div className="flex flex-wrap gap-2" role="radiogroup">{t.who.map((w, i) => <Chip key={w} selected={who === i} onClick={() => update((d) => ({ ...d, share: { ...d.share, who: i } }))}>{w}</Chip>)}</div></fieldset>
      <fieldset className="border-0 p-0 m-0"><legend className="font-bold text-teal-dark mb-2">{t.cardLang}</legend>
        <div className="flex gap-2" role="radiogroup">{(['en', 'hi'] as const).map((l) => <Chip key={l} selected={cardLang === l} onClick={() => update((d) => ({ ...d, share: { ...d.share, lang: l } }))}>{l === 'en' ? 'English' : 'हिंदी'}</Chip>)}</div></fieldset>
      <Card tone="mint">
        <b className="text-teal-dark">{t.voiceNote}</b>
        {recordingSupported() ? (rec
          ? <><Waveform level={lvl} active /><Btn kind="danger" className="w-full" onClick={stopNote}>■ {t.stopNote}</Btn></>
          : <Btn kind="secondary" className="w-full mt-2" onClick={startNote}>● {sh.noteId ? t.noteSaved + ' · ' + t.recordNote : t.recordNote}</Btn>)
          : <p className="m-0 text-[length:calc(14px*var(--ts))]">{t.recUnsupported}</p>}
      </Card>
      <div>
        <b className="text-teal-dark">{t.previewH}</b>
        <div lang={cardLang} className="mt-2 rounded-2xl bg-cream border border-[#E6DCC9] p-4 shadow-inner">
          <div className={`h-1.5 rounded-full mb-3 ${card.urgent ? 'bg-danger' : 'bg-teal'}`} />
          <b className={`block font-serif text-[length:calc(20px*var(--ts))] ${card.urgent ? 'text-[#7A1A14]' : 'text-teal-dark'}`}>{card.title}</b>
          <p className="text-[length:calc(14px*var(--ts))] mb-1">{card.intro}</p>
          <ul className="m-0 pl-5 text-[length:calc(14px*var(--ts))]">{card.signs.map((s) => <li key={s}>{s}</li>)}</ul>
          <p className="text-[length:calc(14px*var(--ts))]">{card.body}</p>
          <p className="text-[length:calc(14px*var(--ts))] font-semibold">{card.helps}</p>
          <p className="text-[length:calc(12.5px*var(--ts))] text-ink-soft m-0">{card.foot}</p>
        </div>
      </div>
    </Screen>
  )
}

export function SharedScreen() {
  const { t, data, go } = useStore()
  const w = t.who[data.share.who ?? 0]
  const downloaded = data.share.outcome === 'downloaded'
  return (
    <Screen title={t.shareTitle} step="7" caption={downloaded ? t.downloadedH : t.sharedH(w)} actions={<Btn onClick={() => go('kit', {}, { replace: true })}>{t.toKit}</Btn>}>
      <div className="flex flex-col items-center text-center gap-3 pt-8">
        <motion.span className="w-20 h-20 rounded-full bg-teal text-white flex items-center justify-center text-[length:calc(38px*var(--ts))]" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 12 }} aria-hidden>✓</motion.span>
        <H1>{downloaded ? t.downloadedH : t.sharedH(w)}</H1>
        <p className="m-0">{t.sharedBody}</p>
      </div>
    </Screen>
  )
}
