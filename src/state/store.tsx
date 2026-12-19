import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { STRINGS, type T } from '../i18n/strings'
import { emptyData, type Account, type AppData, type MilestoneId, type Prefs, type ScreenId } from './types'
import * as local from '../services/local'
import { supabase } from '../services/supabase'
import { currentSession, DEMO_ACCOUNT, signOutEverywhere, toAccount } from '../services/auth'
import { fetchRemote, pushMilestones, pushProfile } from '../services/remote'
import { speak, stopSpeaking } from '../services/voice'
import { screenViewed, setAnalytics } from '../services/analytics'

const PUBLIC_SCREENS: ScreenId[] = ['lang', 'greet', 'signup', 'code', 'signin', 'authwait']

export interface Toast { id: number; text: string; kind: 'info' | 'milestone' | 'error' }
export interface VoiceTarget { options: string[]; onPick: (i: number) => void; onText?: (t: string) => void; numbered?: boolean }

interface Store {
  ready: boolean
  prefs: Prefs
  t: T
  account: Account | null
  data: AppData
  screen: ScreenId
  params: Record<string, string>
  locked: boolean
  canBack: boolean
  go: (s: ScreenId, p?: Record<string, string>, opts?: { replace?: boolean; reset?: boolean }) => void
  back: () => void
  setPrefs: (p: Partial<Prefs>) => void
  update: (fn: (d: AppData) => AppData) => void
  event: (kind: string, text: string) => void
  award: (m: MilestoneId) => void
  toast: (text: string, kind?: Toast['kind']) => void
  toasts: Toast[]
  dismissToast: (id: number) => void
  signedIn: (acc: Account) => Promise<void>
  signOut: () => Promise<void>
  unlock: () => void
  resetAll: () => Promise<void>
  say: (text: string) => void
  voiceTarget: React.MutableRefObject<VoiceTarget | null>
  syncError: string | null
}

const Ctx = createContext<Store | null>(null)
export const useStore = () => {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore outside provider')
  return s
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [prefs, setPrefsState] = useState<Prefs>({ lang: 'en', voice: false })
  const [account, setAccount] = useState<Account | null>(null)
  const [data, setData] = useState<AppData>(emptyData())
  const [stack, setStack] = useState<{ s: ScreenId; p: Record<string, string> }[]>([{ s: 'lang', p: {} }])
  const [locked, setLocked] = useState(false)
  const [toasts, setToasts] = useState<Toast[]>([])
  const [syncError, setSyncError] = useState<string | null>(null)
  const voiceTarget = useRef<VoiceTarget | null>(null)
  const accRef = useRef<Account | null>(null)
  const dataRef = useRef<AppData>(data)
  dataRef.current = data
  const prefsRef = useRef(prefs)
  prefsRef.current = prefs

  const t = STRINGS[prefs.lang]
  const top = stack[stack.length - 1]

  const toast = useCallback((text: string, kind: Toast['kind'] = 'info') => {
    const id = Date.now() + Math.random()
    setToasts((x) => [...x, { id, text, kind }])
    setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), kind === 'milestone' ? 4200 : 3200)
  }, [])

  const go: Store['go'] = useCallback((s, p = {}, opts = {}) => {
    stopSpeaking()
    setStack((st) => (opts.reset ? [{ s, p }] : opts.replace ? [...st.slice(0, -1), { s, p }] : [...st, { s, p }]))
  }, [])
  const back = useCallback(() => { stopSpeaking(); setStack((st) => (st.length > 1 ? st.slice(0, -1) : st)) }, [])

  // Phone Back key / browser Back: keep one spare history entry so Back stays inside Sahchari and goes back one screen.
  // Screens that must not be left this way (About you, PIN, lock, recording) ignore it.
  const stackRef = useRef(stack); stackRef.current = stack
  const lockedRef = useRef(false)
  lockedRef.current = locked
  useEffect(() => {
    const guard = () => { try { history.pushState({ sahchari: 1 }, '') } catch { /* history not available: nothing to do */ } }
    guard()
    const onPop = () => {
      const st = stackRef.current
      const here = st[st.length - 1]?.s
      if (!lockedRef.current && st.length > 1 && !['about', 'pin', 'bio', 'lock', 'authwait', 'recording'].includes(here)) back()
      guard()
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [back])

  // Usage analytics: only after she agreed (prefs.analytics). Only the screen name is sent.
  useEffect(() => { if (ready) setAnalytics(prefs.analytics === true) }, [ready, prefs.analytics])
  useEffect(() => { if (ready && prefs.analytics === true) screenViewed(top.s, prefs.lang) }, [ready, prefs.analytics, top.s, prefs.lang])

  const persist = useCallback((d: AppData) => { if (accRef.current) local.saveData(accRef.current.id, d) }, [])
  const update: Store['update'] = useCallback((fn) => {
    setData((d) => { const n = fn(d); persist(n); return n })
  }, [persist])

  const event = useCallback((kind: string, text: string) => {
    update((d) => ({ ...d, timeline: [{ at: new Date().toISOString(), kind, text }, ...d.timeline].slice(0, 200) }))
  }, [update])

  const award = useCallback((m: MilestoneId) => {
    if (dataRef.current.milestones[m]) return
    const at = new Date().toISOString()
    const milestones = { ...dataRef.current.milestones, [m]: at }
    update((d) => ({ ...d, milestones, timeline: [{ at, kind: 'milestone', text: m }, ...d.timeline] }))
    toast(STRINGS[prefsRef.current.lang][m], 'milestone')
    const acc = accRef.current
    if (acc && acc.kind !== 'demo') pushMilestones(acc.id, milestones).catch((e) => setSyncError(String(e.message || e)))
  }, [update, toast])

  const setPrefs = useCallback((p: Partial<Prefs>) => {
    if (p.voice === false) stopSpeaking() // muting is instant
    setPrefsState((old) => {
      const n = { ...old, ...p }
      local.savePrefs(n)
      const acc = accRef.current, d = dataRef.current
      if (acc && acc.kind !== 'demo' && d.profile) pushProfile(acc.id, d.profile, n, d.sub).catch((e) => setSyncError(String(e.message || e)))
      return n
    })
  }, [])

  // After any successful sign-in: load this account's local records, then restore server basics.
  const signedIn = useCallback(async (acc: Account) => {
    accRef.current = acc
    setAccount(acc)
    let d = await local.loadData(acc.id)
    let isNew = !d.profile
    if (acc.kind !== 'demo') {
      try {
        const r = await fetchRemote(acc.id)
        if (r) {
          isNew = false
          d = { ...d, profile: { ...(d.profile ?? { doctors: '' }), ...r.profile, doctors: d.profile?.doctors ?? '' } as AppData['profile'], sub: r.sub ?? d.sub, milestones: { ...r.milestones, ...d.milestones } }
          if (r.prefs) setPrefsState((p) => { const n = { ...p, ...r.prefs }; local.savePrefs(n); return n })
        }
      } catch (e) { setSyncError(String((e as Error).message || e)) }
    }
    setData(d)
    await local.saveData(acc.id, d)
    await local.rememberAccount({ id: acc.id, kind: acc.kind, label: acc.label, name: d.profile?.name, active: true })
    if (isNew || !d.profile) go('about', {}, { reset: true })
    else {
      toast(STRINGS[prefsRef.current.lang].welcomeBack(d.profile.name))
      go('home', {}, { reset: true })
      if (d.lastScreen && !['home', 'lock', 'profile'].includes(d.lastScreen)) setTimeout(() => go(d.lastScreen as ScreenId), 0)
    }
  }, [go, toast])

  const signOut = useCallback(async () => {
    const was = accRef.current
    accRef.current = null
    setAccount(null)
    setData(emptyData())
    setLocked(false)
    await local.markSignedOut()
    if (was && was.kind !== 'demo') await signOutEverywhere()
    go('lang', {}, { reset: true })
  }, [go])

  const resetAll = useCallback(async () => {
    const acc = accRef.current
    if (!acc) return
    await local.resetAccount(acc.id, dataRef.current)
    const d = emptyData()
    d.profile = dataRef.current.profile
    setData(d)
    await local.saveData(acc.id, d)
    go('home', {}, { reset: true })
  }, [go])

  const say = useCallback((text: string) => { if (prefsRef.current.voice) speak(text, prefsRef.current.lang) }, [])

  // Boot: preferences, then an existing session (real) or the remembered demo account.
  useEffect(() => {
    let alive = true
    ;(async () => {
      const p = await local.loadPrefs()
      if (!alive) return
      setPrefsState(p)
      try {
        const callback = /[?&]code=|access_token=|error_description=/.test(window.location.href)
        if (callback) setStack([{ s: 'authwait', p: {} }])
        const s = await currentSession()
        if (callback) window.history.replaceState({}, '', window.location.pathname)
        if (s) {
          await signedIn(toAccount(s))
          const d = dataRef.current
          if (d.profile?.pinHash) setLocked(true)
        } else {
          if (callback) toastLater(STRINGS[p.lang].authError)
          const last = await local.lastAccount()
          if (last?.kind === 'demo' && last.active) {
            await signedIn(DEMO_ACCOUNT)
            if (dataRef.current.profile?.pinHash) setLocked(true)
          } else if (callback) setStack([{ s: 'signin', p: {} }])
        }
      } catch {
        toastLater(STRINGS[p.lang].authError)
        setStack([{ s: 'signin', p: {} }])
      }
      setReady(true)
    })()
    function toastLater(m: string) { setTimeout(() => toast(m, 'error'), 300) }
    return () => { alive = false }
  }, [signedIn, toast])

  // Session expiry or sign-out in another tab: lock the app away again.
  useEffect(() => {
    if (!supabase) return
    const { data: sub } = supabase.auth.onAuthStateChange((evt) => {
      if (evt === 'SIGNED_OUT' && accRef.current && accRef.current.kind !== 'demo') {
        accRef.current = null
        setAccount(null)
        setData(emptyData())
        toast(STRINGS[prefsRef.current.lang].sessionExpired, 'error')
        setStack([{ s: 'signin', p: {} }])
      }
    })
    return () => sub.subscription.unsubscribe()
  }, [toast])

  // Protected screens need an account. Remember the last screen for "pick up where you left off".
  useEffect(() => {
    if (!ready) return
    if (!account && !PUBLIC_SCREENS.includes(top.s)) setStack([{ s: 'lang', p: {} }])
    if (account && !PUBLIC_SCREENS.includes(top.s) && top.s !== dataRef.current.lastScreen) update((d) => ({ ...d, lastScreen: top.s }))
  }, [ready, account, top.s, update])

  // Keep the page language right for screen readers and Hindi fonts.
  useEffect(() => { document.documentElement.lang = prefs.lang === 'hi' ? 'hi' : 'en' }, [prefs.lang])

  const value = useMemo<Store>(() => ({
    ready, prefs, t, account, data, screen: top.s, params: top.p, locked, canBack: stack.length > 1,
    go, back, setPrefs, update, event, award, toast, toasts, dismissToast: (id) => setToasts((x) => x.filter((y) => y.id !== id)),
    signedIn, signOut, unlock: () => setLocked(false), resetAll, say, voiceTarget, syncError,
  }), [ready, prefs, t, account, data, top, locked, stack.length, go, back, setPrefs, update, event, award, toast, toasts, signedIn, signOut, resetAll, say, syncError])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const uid = () => (crypto.randomUUID?.() ?? String(Date.now() + Math.random()))
