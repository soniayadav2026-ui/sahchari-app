import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useRef, useState } from 'react'
import { STAGES } from '../config/appConfig'
import { useStore } from '../state/store'
import type { AppData, ScreenId } from '../state/types'
import { usingViewerVoice, listen, listenSupported, matchOption } from '../services/voice'
import { Btn, Sheet, VoiceToggle } from './ui'

/** Which of the stages are done, judged from what she has actually completed. */
export function stageDone(d: AppData): boolean[] {
  return [
    !!d.milestones.m_first,
    !!d.check.result,
    !!d.visit.savedAt,
    !!(d.visit.recordingId || d.visit.noRec?.done || d.visit.consent === false),
    !!(d.visit.summaryConfirmed || d.visit.noRec?.done),
    !!d.visit.rxSaved,
    d.plan.length > 0,
    d.plan.some((p) => p.status === 'done'),
    !!d.milestones.m_visit,
  ]
}

export function JourneyMap({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, prefs, data, go, screen } = useStore()
  const done = stageDone(data)
  const reduce = useReducedMotion()
  const doneCount = done.filter(Boolean).length
  return (
    <Sheet open={open} onClose={onClose} label={t.stagesH}>
      <h2 className="font-serif text-[length:calc(24px*var(--ts))] text-teal-dark m-0">{t.stagesH}</h2>
      <p className="text-ink-soft text-[length:calc(14.5px*var(--ts))] mt-1 mb-4">{t.stagesSub}</p>
      <div className="h-2.5 rounded-full bg-mint mb-4 overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={STAGES.length} aria-valuenow={doneCount} aria-label={`${doneCount} / ${STAGES.length}`}>
        <motion.div className="h-full bg-marigold rounded-full" initial={{ width: 0 }} animate={{ width: `${(doneCount / STAGES.length) * 100}%` }} transition={{ duration: reduce ? 0 : 0.6 }} />
      </div>
      <ol className="list-none m-0 p-0 flex flex-col">
        {STAGES.map((s, n) => {
          const here = s.screen === screen
          return (
            <li key={s.id} className="relative pl-12">
              {n < STAGES.length - 1 && <span aria-hidden className={`absolute left-[19px] top-10 w-[3px] h-[calc(100%-24px)] rounded ${done[n] ? 'bg-marigold' : 'bg-[#D7E4E0]'}`} />}
              <span aria-hidden className={`absolute left-0 top-2 w-10 h-10 rounded-full flex items-center justify-center font-bold text-[length:calc(15px*var(--ts))] ${done[n] ? 'bg-marigold text-[#3D2400]' : here ? 'bg-teal text-white' : 'bg-white text-teal-dark border-2 border-[#C9D8D4]'}`}>
                {done[n] ? '✓' : s.id}
              </span>
              <button onClick={() => { onClose(); go(s.screen as ScreenId) }} className="w-full min-h-14 text-left py-2 pr-2 flex items-center justify-between gap-2 rounded-xl">
                <span className="font-semibold text-[length:calc(16px*var(--ts))] text-ink">{prefs.lang === 'hi' ? s.hi : s.en}</span>
                <span className="text-[length:calc(12.5px*var(--ts))] font-bold text-teal">{done[n] ? t.stageDone : here ? t.stageNow : ''}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </Sheet>
  )
}

const NOTICE = 'sahchari:voiceNoticeSeen'

export function TabBar({ side = false }: { side?: boolean }) {
  const { t, go, screen, voiceTarget, prefs, toast, data } = useStore()
  const micOn = prefs.mic !== false
  const [stages, setStages] = useState(false)
  const [listening, setListening] = useState(false)
  const [notice, setNotice] = useState(false)
  const stopRef = useRef<() => void>(() => {})
  const reduce = useReducedMotion()

  const startListening = () => {
    if (!listenSupported()) { toast(t.voiceUnsupported, 'error'); return }
    setListening(true)
    stopRef.current = listen(prefs.lang, (text) => {
      const tgt = voiceTarget.current
      if (tgt) {
        const i = matchOption(text, tgt.options, tgt.numbered !== false)
        if (i !== null) { toast(`${t.heard}: “${text}”`); tgt.onPick(i); return }
        if (tgt.onText) { tgt.onText(text); return }
        toast(t.capMisheard, 'error'); return
      }
      const h = text.toLowerCase()
      if (/check|normal|जाँच|सामान्य/.test(h)) go('life')
      else if (/doctor|डॉक्टर|visit/.test(h)) go('kit')
      else if (/home|होम|घर/.test(h)) go('home')
      else if (/progress|प्रगति/.test(h)) go('progress')
      else toast(t.capMisheard, 'error')
    }, (err) => {
      setListening(false)
      if (err === 'denied') toast(t.micDenied, 'error')
      else if (err === 'unsupported') toast(t.voiceUnsupported, 'error')
    })
  }
  const onSpeak = () => {
    if (listening) { stopRef.current(); setListening(false); return }
    if (!localStorage.getItem(NOTICE)) { setNotice(true); return }
    startListening()
  }

  const tab = (id: string, label: string, icon: React.ReactNode, onClick: () => void, active: boolean) => (
    <button key={id} onClick={onClick} aria-current={active ? 'page' : undefined} className="flex-1 min-h-14 flex flex-col items-center justify-center gap-0.5 rounded-2xl">
      <span className={`w-12 h-8 rounded-full flex items-center justify-center ${active ? 'bg-mint text-teal-dark' : 'text-ink-soft'}`}>{icon}</span>
      <span className={`text-[length:calc(12.5px*var(--ts))] font-semibold ${active ? 'text-teal-dark' : 'text-ink-soft'}`}>{label}</span>
    </button>
  )

  const icons = {
    home: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></svg>,
    prog: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19V5M4 19h16M8 15l4-4 3 3 5-6" /></svg>,
    stages: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="5" cy="6" r="1.5" /><circle cx="5" cy="12" r="1.5" /><circle cx="5" cy="18" r="1.5" /><path d="M9 6h11M9 12h11M9 18h11" /></svg>,
    profile: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>,
    mic: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>,
  }
  const orbStyle = { background: 'radial-gradient(circle at 32% 26%, #FFE9C2 0%, #7CC9BB 24%, #1A8A84 56%, #0A4F4F 100%)', boxShadow: listening ? '0 0 0 4px #F2A93B, 0 8px 18px rgba(10,79,79,0.35)' : '0 0 0 4px #fff, 0 8px 18px rgba(10,79,79,0.3)' }

  if (side) {
    const item = (id: string, label: string, icon: React.ReactNode, onClick: () => void, active: boolean) => (
      <button key={id} onClick={onClick} aria-current={active ? 'page' : undefined} className={`w-full min-h-12 px-3 flex items-center gap-3 rounded-2xl text-left font-semibold text-[length:calc(15px*var(--ts))] ${active ? 'bg-mint text-teal-dark' : 'text-ink-soft hover:bg-white/70'}`}>
        <span aria-hidden className="w-6 flex justify-center shrink-0">{icon}</span><span className="truncate min-w-0">{label}</span>
      </button>
    )
    const name = data.profile?.name ?? ''
    return (
      <>
        <nav aria-label="Shortcuts" className="h-full flex flex-col gap-1.5 p-4">
          <div className="flex items-center gap-2.5 px-2 pt-1 pb-5">
            <span aria-hidden className="w-10 h-10 rounded-full" style={{ background: 'radial-gradient(circle at 32% 26%, #FFE9C2 0%, #7CC9BB 24%, #1A8A84 56%, #0A4F4F 100%)' }} />
            <span className="font-serif text-[length:calc(22px*var(--ts))] text-teal-dark">Sahchari</span>
          </div>
          {item('home', t.tabHome, icons.home, () => go('home', {}, { reset: true }), screen === 'home')}
          {item('prog', t.tabProgress, icons.prog, () => go('progress'), screen === 'progress')}
          {item('stages', t.tabStages, icons.stages, () => setStages(true), stages)}
          {item('profile', name ? `${t.tabProfile} · ${name}` : t.tabProfile, icons.profile, () => go('profile'), screen === 'profile')}
          <div className="flex-1" />
          <div className="rounded-3xl bg-white/80 p-3 flex flex-col gap-3 shadow-[0_6px_18px_rgba(14,107,107,0.10)]">
            <b className="text-[length:calc(13px*var(--ts))] text-teal-dark px-1">{t.voiceH}</b>
            {micOn && (
              <button onClick={onSpeak} aria-pressed={listening} aria-label={listening ? t.listening : t.tabSpeak} className="flex items-center gap-3 rounded-2xl text-left">
                <motion.span className="w-12 h-12 rounded-full flex items-center justify-center text-white shrink-0" style={orbStyle} animate={listening && !reduce ? { scale: [1, 1.08, 1] } : { scale: 1 }} transition={{ duration: 1, repeat: listening ? Infinity : 0 }}>{icons.mic}</motion.span>
                <span className="font-bold text-teal-dark">{listening ? t.listening : t.tabSpeak}</span>
              </button>
            )}
            <div className="flex items-center gap-3"><VoiceToggle /><span className="text-[length:calc(13.5px*var(--ts))] text-ink-soft">{prefs.voice ? t.muteVoice : t.unmuteVoice}</span></div>
          </div>
        </nav>
        <JourneyMap open={stages} onClose={() => setStages(false)} />
        <Sheet open={notice} onClose={() => setNotice(false)} label={t.tabSpeak}>
          <h2 className="font-serif text-[length:calc(22px*var(--ts))] text-teal-dark m-0 mb-2">{t.tabSpeak}</h2>
          <p className="text-[length:calc(15px*var(--ts))] leading-relaxed">{usingViewerVoice() ? t.voicePrivacyViewer : t.voicePrivacy}</p>
          <div className="flex gap-3 mt-4">
            <Btn kind="secondary" className="flex-1" onClick={() => setNotice(false)}>{t.cancel}</Btn>
            <Btn className="flex-1" onClick={() => { localStorage.setItem(NOTICE, '1'); setNotice(false); startListening() }}>{t.tabSpeak}</Btn>
          </div>
        </Sheet>
      </>
    )
  }

  return (
    <>
      <nav aria-label="Shortcuts" className="relative px-3 pb-2 pt-1">
        <div className="bg-white rounded-[32px] shadow-[0_-2px_20px_rgba(14,107,107,0.12)] flex items-center h-16 px-1">
          {tab('home', t.tabHome, <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></svg>, () => go('home', {}, { reset: true }), screen === 'home')}
          {micOn && <div className="flex-1 flex flex-col items-center">
            <motion.button onClick={onSpeak} aria-pressed={listening} aria-label={listening ? t.listening : t.tabSpeak}
              className="w-14 h-14 -mt-5 rounded-full flex items-center justify-center text-white"
              style={{ background: 'radial-gradient(circle at 32% 26%, #FFE9C2 0%, #7CC9BB 24%, #1A8A84 56%, #0A4F4F 100%)', boxShadow: listening ? '0 0 0 4px #F2A93B, 0 8px 18px rgba(10,79,79,0.35)' : '0 0 0 4px #fff, 0 8px 18px rgba(10,79,79,0.3)' }}
              animate={listening && !reduce ? { scale: [1, 1.08, 1] } : { scale: 1 }} transition={{ duration: 1, repeat: listening ? Infinity : 0 }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
            </motion.button>
            <span className="text-[length:calc(12.5px*var(--ts))] font-bold text-teal-dark">{listening ? t.listening : t.tabSpeak}</span>
          </div>}
          {tab('prog', t.tabProgress, <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19V5M4 19h16M8 15l4-4 3 3 5-6" /></svg>, () => go('progress'), screen === 'progress')}
          {tab('stages', t.tabStages, <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="5" cy="6" r="1.5" /><circle cx="5" cy="12" r="1.5" /><circle cx="5" cy="18" r="1.5" /><path d="M9 6h11M9 12h11M9 18h11" /></svg>, () => setStages(true), stages)}
        </div>
      </nav>
      <JourneyMap open={stages} onClose={() => setStages(false)} />
      <Sheet open={notice} onClose={() => setNotice(false)} label={t.tabSpeak}>
        <h2 className="font-serif text-[length:calc(22px*var(--ts))] text-teal-dark m-0 mb-2">{t.tabSpeak}</h2>
        <p className="text-[length:calc(15px*var(--ts))] leading-relaxed">{usingViewerVoice() ? t.voicePrivacyViewer : t.voicePrivacy}</p>
        <div className="flex gap-3 mt-4">
          <Btn kind="secondary" className="flex-1" onClick={() => setNotice(false)}>{t.cancel}</Btn>
          <Btn className="flex-1" onClick={() => { localStorage.setItem(NOTICE, '1'); setNotice(false); startListening() }}>{t.tabSpeak}</Btn>
        </div>
      </Sheet>
      <AnimatePresence>
        {listening && (
          <motion.div className="absolute left-4 right-4 bottom-24 z-30 bg-teal-dark text-white rounded-2xl px-4 py-3 flex items-center gap-3 shadow-lg" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="status">
            <span className="flex gap-1 items-end h-6" aria-hidden>{[0, 1, 2, 3, 4].map((n) => <motion.span key={n} className="w-1 bg-marigold rounded" animate={reduce ? { height: 12 } : { height: [6, 22, 8, 18, 6] }} transition={{ duration: 0.9, repeat: Infinity, delay: n * 0.1 }} />)}</span>
            <span className="font-semibold">{t.listening}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

/** Register the options on screen so the Speak button can answer for them. */
/** Yes / no words heard in either language. */
export const VOICE_YES = ['yes', 'yeah', 'ok', 'हाँ', 'हां', 'जी']
export const VOICE_NO = ['no', 'not now', 'नहीं', 'ना']

export function useVoiceOptions(options: string[], onPick: (i: number) => void, extra?: { onText?: (t: string) => void; numbered?: boolean }) {
  const { voiceTarget } = useStore()
  voiceTarget.current = { options, onPick, ...extra }
}
