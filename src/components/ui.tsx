import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { createContext, useContext, useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { onSpeaking, speak, speakSeq, stopSpeaking } from '../services/voice'
import type { Lang } from '../i18n/strings'
import { useStore } from '../state/store'
import { DEMO_ONLY } from '../config/appConfig'

type BtnKind = 'primary' | 'door2' | 'secondary' | 'ghost' | 'danger'
const btnCls: Record<BtnKind, string> = {
  primary: 'bg-teal text-white shadow-[0_8px_18px_rgba(14,107,107,0.28)] hover:bg-teal-mid',
  door2: 'bg-marigold-deep text-white shadow-[0_8px_18px_rgba(154,91,0,0.28)]',
  secondary: 'bg-white text-teal-dark border-2 border-teal/70',
  ghost: 'bg-transparent text-teal-dark underline underline-offset-4',
  danger: 'bg-danger text-white',
}

export function Btn({ kind = 'primary', className = '', children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: BtnKind }) {
  const reduce = useReducedMotion()
  return (
    <motion.button whileTap={reduce ? undefined : { scale: 0.97 }} transition={{ duration: 0.12 }}
      className={`min-h-12 px-5 rounded-full font-bold text-[length:calc(16px*var(--ts))] leading-tight flex items-center justify-center gap-2 disabled:opacity-45 disabled:cursor-not-allowed ${btnCls[kind]} ${className}`}
      {...(rest as object)}>
      {children}
    </motion.button>
  )
}

export function Card({ children, className = '', tone = 'white' }: { children: ReactNode; className?: string; tone?: 'white' | 'mint' | 'marigold' | 'danger' }) {
  const t = { white: 'bg-white', mint: 'bg-mint-soft', marigold: 'bg-marigold-soft', danger: 'bg-danger-soft border-2 border-danger' }[tone]
  return <div className={`${t} rounded-[20px] p-4 shadow-[0_6px_18px_rgba(14,107,107,0.08)] ${className}`}>{children}</div>
}

export function H1({ children }: { children: ReactNode }) {
  return <h1 className="font-serif text-[length:calc(26px*var(--ts))] leading-[1.2] font-semibold text-teal-dark m-0 [overflow-wrap:anywhere]">{children}</h1>
}

/** A selectable option: big tap area, visible selected state (tick + border, not colour alone). */
export function Choice({ selected, onClick, children, sub, icon }: { selected?: boolean; onClick: () => void; children: ReactNode; sub?: ReactNode; icon?: ReactNode }) {
  const reduce = useReducedMotion()
  return (
    <motion.button role="radio" aria-checked={!!selected} onClick={onClick} whileTap={reduce ? undefined : { scale: 0.98 }}
      className={`w-full min-h-14 rounded-2xl px-4 py-3 text-left flex items-center gap-3 border-2 transition-colors ${selected ? 'border-teal bg-mint-soft' : 'border-[#D9E3E0] bg-white'}`}>
      {icon}
      <span className="flex-1"><span className="block font-semibold text-[length:calc(16px*var(--ts))]">{children}</span>{sub && <span className="block text-[length:calc(14px*var(--ts))] text-ink-soft">{sub}</span>}</span>
      <span aria-hidden className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${selected ? 'bg-teal border-teal' : 'border-[#9DB3AE]'}`}>
        {selected && <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3"><path d="M5 12l5 5 9-10" /></svg>}
      </span>
    </motion.button>
  )
}

export function Chip({ selected, onClick, children }: { selected?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button role="radio" aria-checked={!!selected} onClick={onClick}
      className={`min-h-11 px-4 rounded-full border-2 font-semibold text-[length:calc(15px*var(--ts))] ${selected ? 'bg-teal text-white border-teal' : 'bg-white text-teal-dark border-[#C9D8D4]'}`}>
      {selected && <span aria-hidden>✓ </span>}{children}
    </button>
  )
}

export function Field({ label, value, onChange, placeholder, type = 'text', inputMode, autoComplete, error, id }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string; inputMode?: 'text' | 'email' | 'tel' | 'numeric'; autoComplete?: string; error?: string; id: string }) {
  return (
    <label htmlFor={id} className="block">
      <span className="block text-[length:calc(14px*var(--ts))] font-semibold text-ink-soft mb-1">{label}</span>
      <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} inputMode={inputMode} autoComplete={autoComplete}
        aria-invalid={!!error} aria-describedby={error ? id + '-err' : undefined}
        className={`w-full min-h-12 rounded-2xl border-2 px-4 text-[length:calc(16px*var(--ts))] bg-white ${error ? 'border-danger' : 'border-[#C9D8D4] focus:border-teal'}`} />
      {error && <span id={id + '-err'} role="alert" className="block text-danger text-[length:calc(14px*var(--ts))] mt-1">⚠ {error}</span>}
    </label>
  )
}

/** Sahchari's voice caption: what she would say. The speaker button reads it aloud. */
export function Caption({ text, speech, lines }: { text: string; speech?: string; lines?: [string, Lang][] }) {
  const { say, t, prefs } = useStore()
  const [speaking, setSpeakingState] = useState(false)
  useEffect(() => onSpeaking(setSpeakingState), [])
  const full = speech ? `${speech} ${text}` : text
  // lines: say each line in its own language, one after another (used on the language screen)
  const read = () => (lines ? speakSeq(lines) : speak(full, prefs.lang))
  useEffect(() => { if (!prefs.voice) return; if (lines) speakSeq(lines); else say(full) }, [full]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="flex items-start gap-3 bg-white/90 border border-[#F3DDB4] rounded-2xl px-3 py-2.5 shadow-[0_4px_14px_rgba(242,169,59,0.12)]" aria-live="polite">
      <span aria-hidden className="w-7 h-7 shrink-0 rounded-full" style={{ background: 'radial-gradient(circle at 32% 26%, #FFE9C2 0%, #7CC9BB 30%, #1A8A84 62%, #0A4F4F 100%)' }} />
      <p className="m-0 flex-1 text-[length:calc(14.5px*var(--ts))] leading-snug text-ink">“{text}”</p>
      <button onClick={() => (speaking ? stopSpeaking() : read())} aria-label={speaking ? t.stopReading : t.hearIt} className="w-11 h-11 -m-1.5 shrink-0 rounded-full flex items-center justify-center text-teal-dark">
        {speaking
          ? <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
          : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 5 6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" /></svg>}
      </button>
    </div>
  )
}

/** Mute / unmute the voice assistant. One tap stops any speech at once; the choice is remembered. */
export function VoiceToggle({ className = '' }: { className?: string }) {
  const { prefs, setPrefs, t, toast } = useStore()
  const on = prefs.voice
  return (
    <button onClick={() => { setPrefs({ voice: !on }); toast(on ? t.voiceMutedToast : t.voiceOnToast) }} aria-pressed={!on} aria-label={on ? t.muteVoice : t.unmuteVoice} title={on ? t.muteVoice : t.unmuteVoice}
      className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center shadow ${on ? 'bg-white text-teal-dark' : 'bg-marigold-soft text-marigold-deep'} ${className}`}>
      {on
        ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M11 5 6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" /></svg>
        : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M11 5 6 9H3v6h3l5 4z" /><path d="M16 9l6 6M22 9l-6 6" /></svg>}
    </button>
  )
}

/** On the web layout, scenes move into the big picture panel; on phones they stay in the screen. */
export const SceneTarget = createContext<HTMLElement | null>(null)
export function SceneSlot({ children, className = 'rounded-[22px] overflow-hidden' }: { children: ReactNode; className?: string }) {
  const target = useContext(SceneTarget)
  if (target) return createPortal(<div className="scene-big">{children}</div>, target)
  return <div className={`scene-slot ${className}`}>{children}</div>
}

export function TopBar({ title, step, onBack, noBack }: { title: string; step?: string; onBack?: () => void; noBack?: boolean }) {
  const { back, canBack, t } = useStore()
  const handle = noBack ? undefined : onBack ?? (canBack ? back : undefined)
  return (
    <header className="flex items-center gap-2 h-14 shrink-0">
      {handle ? (
        <button onClick={handle} aria-label={t.back} className="w-11 h-11 rounded-full bg-white shadow flex items-center justify-center text-teal-dark">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
      ) : <span className="w-11" />}
      <h2 className="flex-1 m-0 text-[length:calc(17px*var(--ts))] font-bold text-teal-dark truncate">{title}</h2>
      {step && <span className="px-3 py-1 rounded-full bg-mint text-teal-dark text-[length:calc(13px*var(--ts))] font-semibold">{step}</span>}
      {DEMO_ONLY && <span className="px-2 py-1 rounded-full bg-marigold-soft text-marigold-deep text-[length:calc(11px*var(--ts))] font-bold">DEMO</span>}
      <VoiceToggle />
    </header>
  )
}

/** Standard screen: top bar, scrolling body, sticky actions, caption. */
export function Screen({ title, step, children, actions, caption, speech, captionLines, onBack, hideTop, noBack }: { title?: string; step?: string; children: ReactNode; actions?: ReactNode; caption?: string; speech?: string; captionLines?: [string, Lang][]; onBack?: () => void; hideTop?: boolean; noBack?: boolean }) {
  return (
    <div className="h-full flex flex-col">
      <div className="px-5">{!hideTop && title !== undefined && <TopBar title={title} step={step} onBack={onBack} noBack={noBack} />}</div>
      <main className="flex-1 overflow-y-auto px-5 pb-4 flex flex-col gap-4 [&>*]:shrink-0">{children}</main>
      {(actions || caption) && (
        <div className="px-5 pb-3 pt-2 flex flex-col gap-2.5">
          {actions}
          {caption && <Caption text={caption} speech={speech} lines={captionLines} />}
        </div>
      )}
    </div>
  )
}

export function Sheet({ open, onClose, children, label }: { open: boolean; onClose: () => void; children: ReactNode; label: string }) {
  const reduce = useReducedMotion()
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="absolute inset-0 z-40 flex items-end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button aria-label="Close" className="absolute inset-0 bg-[rgba(10,40,40,0.45)]" onClick={onClose} />
          <motion.div role="dialog" aria-modal="true" aria-label={label} className="relative w-full bg-cream rounded-t-[28px] p-5 pb-7 max-h-[88%] overflow-y-auto"
            initial={{ y: reduce ? 0 : 400 }} animate={{ y: 0 }} exit={{ y: reduce ? 0 : 400 }} transition={{ type: 'spring', stiffness: 320, damping: 34 }}>
            <div className="w-10 h-1.5 rounded-full bg-[#C9D8D4] mx-auto mb-4" aria-hidden />
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Tag({ children, tone = 'marigold' }: { children: ReactNode; tone?: 'marigold' | 'mint' | 'danger' }) {
  const c = { marigold: 'bg-marigold-soft text-marigold-deep', mint: 'bg-mint text-teal-dark', danger: 'bg-danger-soft text-danger' }[tone]
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[length:calc(12.5px*var(--ts))] font-bold ${c}`}>{children}</span>
}

export function Waveform({ level, active, bars = 28 }: { level: number; active: boolean; bars?: number }) {
  const reduce = useReducedMotion()
  return (
    <div className="flex items-center justify-center gap-[3px] h-14" aria-hidden>
      {Array.from({ length: bars }, (_, n) => {
        const shape = Math.sin((n / bars) * Math.PI)
        const h = active ? 6 + shape * 44 * Math.max(0.15, level) * (0.6 + ((n * 37) % 10) / 25) : 6
        return <motion.span key={n} className="w-[4px] rounded-full bg-teal" animate={{ height: h }} transition={{ duration: reduce ? 0 : 0.12 }} />
      })}
    </div>
  )
}

export function PinPad({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const { t } = useStore()
  const press = (d: string) => value.length < 4 && onChange(value + d)
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex gap-4" role="status" aria-label={label + '. ' + t.pinOf(value.length)}>
        {[0, 1, 2, 3].map((n) => <span key={n} className={`w-4 h-4 rounded-full border-2 border-teal ${n < value.length ? 'bg-teal' : ''}`} />)}
      </div>
      <div className="grid grid-cols-3 gap-3">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map((k) =>
          k === '' ? <span key="e" /> :
            <button key={k} onClick={() => (k === 'del' ? onChange(value.slice(0, -1)) : press(k))} aria-label={k === 'del' ? t.del : k}
              className="w-[72px] h-[56px] rounded-2xl bg-white shadow text-[length:calc(22px*var(--ts))] font-semibold text-teal-dark">
              {k === 'del' ? '⌫' : k}
            </button>)}
      </div>
    </div>
  )
}

export function Toasts() {
  const { toasts, dismissToast, t } = useStore()
  const reduce = useReducedMotion()
  return (
    <div className="absolute top-3 left-3 right-3 z-50 flex flex-col gap-2 pointer-events-none" aria-live="assertive">
      <AnimatePresence>
        {toasts.map((x) => (
          <motion.button key={x.id} onClick={() => dismissToast(x.id)} className={`pointer-events-auto text-left rounded-2xl px-4 py-3 shadow-lg font-semibold text-[length:calc(15px*var(--ts))] flex items-center gap-3 ${x.kind === 'error' ? 'bg-danger text-white' : x.kind === 'milestone' ? 'bg-teal-dark text-white' : 'bg-white text-ink'}`}
            initial={{ y: reduce ? 0 : -30, opacity: 0, scale: reduce ? 1 : 0.95 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
            {x.kind === 'milestone' && <motion.span aria-hidden className="w-9 h-9 rounded-full bg-marigold flex items-center justify-center text-[length:calc(18px*var(--ts))]" initial={{ rotate: reduce ? 0 : -90, scale: reduce ? 1 : 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 12 }}>✿</motion.span>}
            <span>{x.kind === 'milestone' && <span className="block text-[length:calc(12px*var(--ts))] text-marigold font-bold uppercase tracking-wide">{t.milestoneNew}</span>}{x.text}</span>
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  )
}

export const fmtDate = (iso: string | undefined, lang: string) => {
  if (!iso) return ''
  const d = new Date(iso)
  return isNaN(+d) ? iso : d.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'short', day: 'numeric', month: 'long' })
}
