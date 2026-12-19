// Voice in: the browser's speech recognition (Chrome, Edge, Safari). Some browsers send the sound to
// their own servers to turn it into text; the app tells the user this before the first use.
// Voice out: the browser's speech synthesis, which runs on the device.
// Inside Claude's artifact viewer the browser's own speech is usually blocked, so the viewer's
// "dictation" (speech to text) and "tts" (read aloud) are used instead when the viewer offers them.
import type { Lang } from '../i18n/strings'

/* eslint-disable @typescript-eslint/no-explicit-any */
type Dictation = { start(o?: { language?: string }): Promise<void>; stop(): Promise<void>; onFinal(h: (e: { text: string }) => void): () => void; onState(h: (e: { state: string; reason?: string }) => void): () => void }
type Tts = { speak(text: string, o?: { language?: string }): Promise<unknown>; stop(): Promise<void>; onState(h: (e: { state: string }) => void): () => void }
let dict: Dictation | null = null
let tts: Tts | null = null
const speakingListeners = new Set<(on: boolean) => void>()
const setSpeaking = (on: boolean) => speakingListeners.forEach((f) => f(on))
export function onSpeaking(f: (on: boolean) => void) { speakingListeners.add(f); return () => { speakingListeners.delete(f) } }
const host = (window as any).claude as { use?: (n: string) => Promise<unknown> } | undefined
if (host?.use) {
  const has = (o: any, ...fns: string[]) => !!o && fns.every((f) => typeof o[f] === 'function')
  host.use('dictation').then((d) => { if (has(d, 'start', 'stop', 'onFinal', 'onState')) dict = d as Dictation }).catch(() => {})
  host.use('tts').then((t) => { if (has(t, 'speak', 'stop', 'onState')) { tts = t as Tts; tts.onState(({ state }) => setSpeaking(state !== 'idle')) } }).catch(() => {})
}
/** True when the viewer's own speech services are in use (shown in the voice notice). */
export const usingViewerVoice = () => !!dict

type Rec = { lang: string; interimResults: boolean; continuous?: boolean; maxAlternatives: number; start(): void; abort(): void; stop?(): void; onresult: ((e: any) => void) | null; onerror: ((e: any) => void) | null; onend: (() => void) | null }
const SR = (): (new () => Rec) | null => (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition || null

export const listenSupported = () => !!dict || !!SR()
export const speakSupported = () => 'speechSynthesis' in window

const tag = (l: Lang) => (l === 'hi' ? 'hi-IN' : 'en-IN')

function listenViewer(d: Dictation, lang: Lang, onText: (t: string) => void, onDone: (err?: string) => void) {
  let heard = ''
  let finished = false
  const finish = (err?: string) => {
    if (finished) return
    finished = true; offF(); offS(); clearTimeout(timer)
    const text = heard.trim()
    if (text) { onText(text); onDone() } else onDone(err)
  }
  const offF = d.onFinal(({ text }) => { heard += text; d.stop().catch(() => {}) }) // one phrase is enough for a command
  const offS = d.onState(({ state, reason }) => {
    if (state !== 'idle' || !reason) return
    finish(reason === 'not_granted' ? 'denied' : reason === 'unavailable' ? 'unsupported' : reason === 'stopped' || reason === 'viewer_stopped' ? 'nomatch' : reason)
  })
  const timer = setTimeout(() => d.stop().catch(() => {}), 15000) // never leave the microphone on
  // start() must be called straight from her tap, before anything is awaited
  d.start(lang === 'hi' ? { language: 'hi' } : undefined).catch((e: { code?: string }) => {
    finish(e?.code === 'not_granted' ? 'denied' : e?.code === 'unavailable' ? 'unsupported' : e?.code === 'stopped' ? 'nomatch' : e?.code || 'error')
  })
  return () => { d.stop().catch(() => {}) }
}

export function listen(lang: Lang, onText: (t: string) => void, onDone: (err?: string) => void) {
  if (dict) return listenViewer(dict, lang, onText, onDone)
  const C = SR()
  if (!C) { onDone('unsupported'); return () => {} }
  const r = new C()
  r.lang = tag(lang); r.interimResults = false; r.maxAlternatives = 3
  let gotText = false
  r.onresult = (e) => { gotText = true; onText(String(e.results[0][0].transcript || '').trim()) }
  r.onerror = (e) => onDone(e.error === 'not-allowed' ? 'denied' : e.error || 'error')
  r.onend = () => { if (!gotText) onDone('nomatch'); else onDone() }
  r.start()
  return () => r.abort()
}

/** Live words during a visit recording: keeps listening until stopped (the browser stops after a pause,
 *  so it is started again). onWords(text, final, confidence): interim words replace each other; final ones are kept.
 *  confidence (0–1) is how sure the browser is; 0 or undefined means it did not say.
 *  mixed: listen for Hindi and English together, whatever her app language. The Hindi (India) model is used,
 *  because it is trained on Hindi with English words mixed in. English words may still come out in Hindi letters.
 *  Returns a stop function. onFail('unsupported' | 'denied' | other) when it cannot run. */
export function liveTranscribe(lang: Lang, onWords: (text: string, final: boolean, confidence?: number) => void, onFail: (err: string) => void, opts: { mixed?: boolean } = {}) {
  let on = true
  const speechLang: Lang = opts.mixed ? 'hi' : lang
  if (dict) {
    const d = dict
    const offF = d.onFinal(({ text }) => { if (text.trim()) onWords(text.trim(), true) })
    const offS = d.onState(({ state, reason }) => {
      if (state !== 'idle' || !on) return
      if (reason === 'not_granted') { on = false; onFail('denied'); return }
      if (reason === 'unavailable') { on = false; onFail('unsupported'); return }
      setTimeout(() => { if (on) d.start(speechLang === 'hi' ? { language: 'hi' } : undefined).catch(() => {}) }, 250)
    })
    d.start(speechLang === 'hi' ? { language: 'hi' } : undefined).catch((e: { code?: string }) => { on = false; onFail(e?.code === 'not_granted' ? 'denied' : 'unsupported') })
    return () => { on = false; offF(); offS(); d.stop().catch(() => {}) }
  }
  const C = SR()
  if (!C) { onFail('unsupported'); return () => {} }
  let r: Rec | null = null
  const begin = () => {
    r = new C()
    r.lang = tag(speechLang); r.interimResults = true; r.continuous = true; r.maxAlternatives = 1
    r.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const text = String(e.results[i][0].transcript || '').trim()
        const conf = Number(e.results[i][0].confidence)
        if (text) onWords(text, !!e.results[i].isFinal, Number.isFinite(conf) && conf > 0 ? conf : undefined)
      }
    }
    r.onerror = (e) => {
      if (e.error === 'no-speech' || e.error === 'aborted') return
      on = false; onFail(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'denied' : e.error === 'audio-capture' ? 'busy' : e.error || 'error')
    }
    r.onend = () => { if (on) setTimeout(() => { if (on) begin() }, 250) }
    try { r.start() } catch { on = false; onFail('unsupported') }
  }
  begin()
  return () => { on = false; try { r?.abort() } catch { /* already stopped */ } }
}

let queue: [string, Lang][] = []
let offQueue: (() => void) | null = null
const clearQueue = () => { queue = []; offQueue?.(); offQueue = null }
/** Say several lines one after another, each in its own language (e.g. English, then Hindi). */
export function speakSeq(lines: [string, Lang][]) {
  clearQueue()
  if (!lines.length) return
  const [first, ...rest] = lines
  if (tts) {
    const t = tts
    queue = rest
    let started = false
    offQueue = t.onState(({ state }) => {
      if (state !== 'idle') { started = true; return }
      if (!started) return
      started = false
      const next = queue.shift()
      if (next) t.speak(next[0], { language: next[1] === 'hi' ? 'hi' : 'en' }).catch(() => {})
      else clearQueue()
    })
    t.speak(first[0], { language: first[1] === 'hi' ? 'hi' : 'en' }).catch(() => {})
    return
  }
  speak(first[0], first[1])
  rest.forEach(([text, lang]) => speakOne(text, lang))
}
export function speak(text: string, lang: Lang) {
  clearQueue()
  if (tts) { tts.speak(text, { language: lang === 'hi' ? 'hi' : 'en' }).catch(() => {}); return }
  if (!speakSupported()) return
  window.speechSynthesis.cancel()
  speakOne(text, lang)
}
function speakOne(text: string, lang: Lang) {
  if (!speakSupported()) return
  const u = new SpeechSynthesisUtterance(text)
  u.onstart = () => setSpeaking(true)
  u.onend = () => setSpeaking(false)
  u.onerror = () => setSpeaking(false)
  u.lang = tag(lang)
  const v = window.speechSynthesis.getVoices().find((x) => x.lang.toLowerCase().startsWith(lang === 'hi' ? 'hi' : 'en-in'))
    ?? window.speechSynthesis.getVoices().find((x) => x.lang.toLowerCase().startsWith(lang))
  if (v) u.voice = v
  u.rate = 0.95
  window.speechSynthesis.speak(u)
}
export function stopSpeaking() {
  clearQueue()
  if (tts) { tts.stop().catch(() => {}); return }
  if (speakSupported()) { window.speechSynthesis.cancel(); setSpeaking(false) }
}

// Match spoken words to the options on screen: numbers ("2", "two", "दो") or the option's own words.
const NUM: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, 'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पांच': 5, 'पाँच': 5, 'छह': 6, 'सात': 7, 'आठ': 8 }
export function matchOption(heard: string, options: string[], numbered = true): number | null {
  const h = heard.toLowerCase().trim()
  const i = options.findIndex((o) => h.includes(o.toLowerCase()) || o.toLowerCase().includes(h))
  if (i >= 0 && h.length > 1) return i
  if (numbered) {
    const n = Number(h.match(/\d+/)?.[0]) || NUM[h.split(/\s+/).find((w) => NUM[w]) ?? '']
    if (n && n >= 1 && n <= options.length) return n - 1
  }
  return null
}
