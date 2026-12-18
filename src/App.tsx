import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type ComponentType } from 'react'
import { TabBar } from './components/nav'
import { SceneTarget, Toasts } from './components/ui'
import { ArrivalScene } from './art/scenes'
import { PHONE_ONLY } from './config/appConfig'
import { useStore, StoreProvider } from './state/store'
import type { ScreenId } from './state/types'
import { AboutScreen, AuthWaitScreen, CodeScreen, GreetScreen, LangScreen, LockScreen, PinScreen, BioScreen, SignInScreen, SignUpScreen } from './screens/onboarding'
import { HomeScreen, PlansScreen, ProfileScreen, TestingScreen } from './screens/home'
import { CheckScreen, LifeScreen, ResultScreen, ShareScreen, SharedScreen } from './screens/door1'
import { RxScreen } from './screens/rx'
import { BeforeLeaveScreen, KitScreen, NoRecScreen, QuickCheckScreen, RecAskScreen, RecordingScreen, SummaryScreen, TranscriptScreen, VisitScreen } from './screens/door2'
import { CompleteScreen, DocScreen, PlanScreen, ProgressScreen, RemindersScreen } from './screens/care'

const SCREENS: Record<ScreenId, ComponentType> = {
  lang: LangScreen, greet: GreetScreen, signup: SignUpScreen, code: CodeScreen, about: AboutScreen, pin: PinScreen, bio: BioScreen, signin: SignInScreen, lock: LockScreen, authwait: AuthWaitScreen,
  home: HomeScreen, stages: HomeScreen, profile: ProfileScreen, plans: PlansScreen, testing: TestingScreen,
  life: LifeScreen, check: CheckScreen, result: ResultScreen, share: ShareScreen, shared: SharedScreen,
  kit: KitScreen, visit: VisitScreen, recask: RecAskScreen, recording: RecordingScreen, beforeleave: BeforeLeaveScreen, quickcheck: QuickCheckScreen, summary: SummaryScreen, transcript: TranscriptScreen, norec: NoRecScreen, rx: RxScreen,
  plan: PlanScreen, reminders: RemindersScreen, progress: ProgressScreen, complete: CompleteScreen, doc: DocScreen,
}
const NO_TABS: ScreenId[] = ['lang', 'greet', 'signup', 'code', 'signin', 'about', 'pin', 'bio', 'lock', 'authwait', 'recording']

/** True on laptop and desktop widths, where Sahchari uses the web layout. */
function useWide() {
  const q = '(min-width: 1024px) and (min-height: 600px)'
  const [wide, setWide] = useState(() => !PHONE_ONLY && typeof matchMedia !== 'undefined' && matchMedia(q).matches)
  useEffect(() => { if (PHONE_ONLY) return; const m = matchMedia(q); const f = () => setWide(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])
  return wide
}

/** A touch phone turned sideways: use the whole screen, never the shrunken desktop phone frame. */
const phoneSideways = () => typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse) and (orientation: landscape) and (max-height: 540px)').matches

/** On a computer window, the phone frame keeps its 390 x 844 shape and shrinks evenly if the window is too short. */
function usePhoneFit() {
  const calc = () => {
    const sideways = phoneSideways()
    return { sideways, k: typeof window === 'undefined' || window.innerWidth < 640 || sideways ? 1 : Math.min(1, (window.innerHeight - 48) / 844) }
  }
  const [v, setV] = useState(calc)
  useEffect(() => { const f = () => setV(calc()); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f) }, [])
  return v
}

/** Text size = her choice in Profile × the font size set in her browser or phone. */
const TEXT_SCALE = { m: 1, l: 1.15, xl: 1.3 }
function useTextScale(size: 'm' | 'l' | 'xl' = 'm') {
  useEffect(() => {
    const root = document.documentElement
    const browser = (parseFloat(getComputedStyle(root).fontSize) || 16) / 16
    root.style.setProperty('--ts', String(Math.min(1.6, TEXT_SCALE[size] * browser)))
  }, [size])
}

/** While Sahchari is open, due reminders pop up (and as a system notification if allowed). */
function useReminderWatcher() {
  const { data, account, toast, t } = useStore()
  const fired = useRef(new Set<string>())
  useEffect(() => {
    if (!account) return
    const check = () => {
      const now = Date.now()
      for (const p of data.plan) {
        if (p.status === 'done' || !p.remindAt) continue
        const key = p.id + p.remindAt
        if (new Date(p.remindAt).getTime() <= now && !fired.current.has(key)) {
          fired.current.add(key)
          toast(`⏰ ${t.remTitle}: ${p.title}`)
          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') new Notification('Sahchari', { body: p.title })
        }
      }
    }
    check()
    const id = setInterval(check, 30000)
    return () => clearInterval(id)
  }, [data.plan, account, toast, t])
}

function Shell() {
  const store = useStore()
  const { ready, screen, locked, account, prefs, voiceTarget } = store
  const reduce = useReducedMotion()
  useReminderWatcher()
  useTextScale(prefs.textSize)
  voiceTarget.current = null // each screen registers its own voice options while it renders
  const S = SCREENS[screen] ?? HomeScreen
  const showLock = locked && !!account
  const wide = useWide()
  const { k: fit, sideways } = usePhoneFit()
  const [panel, setPanel] = useState<HTMLElement | null>(null)
  const tabs = ready && !showLock && !NO_TABS.includes(screen)
  const body = !ready ? <AuthWaitScreen /> : showLock ? <LockScreen /> : (
    <div className="flex-1 min-h-0 relative">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={screen} className="absolute inset-0" initial={{ opacity: 0, y: reduce ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduce ? 0 : -8 }} transition={{ duration: 0.28, ease: 'easeOut' }}>
          <S />
        </motion.div>
      </AnimatePresence>
    </div>
  )
  const motionCls = prefs.reducedMotion ? 'app-reduced-motion' : ''

  if (wide) {
    // Web: navigation on the left, the scene large in the middle, the screen's content on the right.
    return (
      <MotionConfig reducedMotion={prefs.reducedMotion ? 'always' : 'user'}>
        <div className={`app-web h-[100dvh] w-full flex ${motionCls}`}>
          <aside className="w-[248px] shrink-0 relative">{tabs && <TabBar side />}</aside>
          <section aria-label="Picture" className="flex-1 min-w-0 p-6 pl-0 flex">
            <div ref={setPanel} className="scene-panel relative flex-1 rounded-[36px] overflow-hidden">
              <div className="scene-default" aria-hidden><ArrivalScene alt="" arrived /></div>
            </div>
          </section>
          <section aria-label="Sahchari" className="w-[440px] shrink-0 p-6 pl-0 flex">
            <div className="app-bg relative flex-1 rounded-[32px] shadow-[0_24px_60px_rgba(10,40,40,0.16)] overflow-hidden flex flex-col">
              <SceneTarget.Provider value={panel}>{body}</SceneTarget.Provider>
              <Toasts />
            </div>
          </section>
        </div>
      </MotionConfig>
    )
  }
  return (
    <MotionConfig reducedMotion={prefs.reducedMotion ? 'always' : 'user'}>
      <div className={`min-h-[100dvh] flex items-center justify-center overflow-hidden ${motionCls}`}>
        {/* Phone: fills the screen. Larger windows: a 390 x 844 phone frame, shrunk evenly if the window is short. */}
        <div className={`app-bg relative w-full h-[100dvh] overflow-hidden flex flex-col ${sideways ? '' : 'sm:w-[390px] sm:h-[844px] sm:shrink-0 sm:rounded-[36px] sm:shadow-[0_30px_80px_rgba(10,40,40,0.25)]'}`}
          style={fit < 1 ? { zoom: fit } : undefined}>
          {body}
          {tabs && <TabBar />}
          <Toasts />
        </div>
      </div>
    </MotionConfig>
  )
}

export default function App() {
  return <StoreProvider><Shell /></StoreProvider>
}
