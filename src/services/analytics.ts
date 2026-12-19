// Usage analytics: Vercel Web Analytics (visits) and PostHog (which screens people reach, for funnels).
// Rules:
// - Off until she says yes (prefs.analytics === true). Saying no, or switching it off in My profile, stops sending at once.
// - Sent: a page view per screen (its own address, like /plan), and a 'clicked' event per tap with the
//   button's label, plus her app language and phone/web layout.
// - A tap label is sent only when it is one of the app's own fixed words (English or Hindi, from strings.ts).
//   Anything else (her questions, transcript lines, doctor or medicine names, PIN digits) is sent as '[hidden]'.
//   Never answers, typed text, recordings, photos, names, emails or account ids.
// - No PostHog session recording and no automatic click capture (they could pick up text on the screen).
// - Never in the Claude demo build.
import { DEMO_ONLY } from '../config/appConfig'
import { STRINGS } from '../i18n/strings'

const PH_KEY = import.meta.env.VITE_POSTHOG_KEY as string | undefined
const PH_HOST = (import.meta.env.VITE_POSTHOG_HOST as string | undefined) || 'https://us.i.posthog.com'

/** Analytics can run in this build (the hosted site). The demo build in Claude never sends anything. */
export const ANALYTICS_AVAILABLE = !DEMO_ONLY

type PH = typeof import('posthog-js').default
let on = false
let ph: PH | null = null
let phLoading: Promise<PH | null> | null = null
let vercelLoaded = false
let screenNow = ''
let lastLang = ''
let clicksOn = false
const where = () => ({ $current_url: `${location.origin}/${screenNow}`, $pathname: `/${screenNow}`, screen: screenNow, lang: lastLang, layout: layout() })

// The app's own fixed words, in both languages. Only these are ever sent as a tap label.
const norm = (x: string) => x.normalize('NFC').replace(/[^\p{L}\p{N}\p{M}\s'’-]/gu, ' ').replace(/\s+/g, ' ').trim().toLowerCase()
let safe: Set<string> | null = null
const safeWords = () => safe ??= new Set(Object.values(STRINGS).flatMap((l) => Object.values(l)).filter((v): v is string => typeof v === 'string').concat(['English', 'हिंदी']).map(norm).filter(Boolean)) // language names are written in the screens, not strings.ts
const TAPPABLE = 'button, a, [role=button], [role=radio], [role=checkbox], [role=switch], [role=tab], [role=menuitem], input[type=checkbox], input[type=radio], summary'

/** The label of what she tapped, if it is app wording; otherwise '[hidden]'. */
function tapLabel(el: Element): string {
  const raw = [el.getAttribute('aria-label') ?? '', (el as HTMLElement).innerText ?? '', ...((el as HTMLElement).innerText ?? '').split('\n')]
  for (const c of raw) { const n = norm(c); if (n && !/^\d+$/.test(n) && safeWords().has(n)) return c.replace(/\s+/g, ' ').trim() }
  return '[hidden]'
}

function onTap(e: MouseEvent) {
  if (!on) return
  const el = (e.target as Element | null)?.closest?.(TAPPABLE)
  if (!el) return
  const label = tapLabel(el)
  const kind = el.getAttribute('role') ?? el.tagName.toLowerCase()
  loadPostHog().then((p) => { if (on) p?.capture('clicked', { label, element: kind, ...where() }) })
}

const layout = () => (window.matchMedia('(min-width: 768px)').matches ? 'web' : 'phone')

async function loadPostHog(): Promise<PH | null> {
  if (!PH_KEY) return null
  if (!phLoading) {
    phLoading = import('posthog-js').then(({ default: posthog }) => {
      posthog.init(PH_KEY, {
        api_host: PH_HOST,
        autocapture: false,
        capture_pageview: false,
        capture_pageleave: false,
        disable_session_recording: true,
        disable_surveys: true,
        person_profiles: 'identified_only', // anonymous: we never call identify()
        persistence: 'localStorage',
        mask_all_text: true,
        mask_all_element_attributes: true,
      })
      ph = posthog
      return posthog
    }).catch(() => null)
  }
  return phLoading
}

/** Turn sending on or off. Called whenever her choice changes, and once at start. */
export async function setAnalytics(allowed: boolean) {
  on = allowed && ANALYTICS_AVAILABLE
  if (!ANALYTICS_AVAILABLE) return
  if (on && !vercelLoaded) {
    vercelLoaded = true
    const { inject } = await import('@vercel/analytics')
    // beforeSend drops every visit while she has it switched off
    inject({ mode: import.meta.env.PROD ? 'production' : 'development', beforeSend: (e) => (on ? e : null) })
  }
  if (on && !clicksOn) { clicksOn = true; document.addEventListener('click', onTap, true) }
  if (on) { const p = await loadPostHog(); p?.opt_in_capturing() }
  else ph?.opt_out_capturing()
}

/** One screen was opened: sent as a page view with its own address (like /plan). Only its name is sent. */
export function screenViewed(screen: string, lang: string) {
  screenNow = screen; lastLang = lang
  if (!on) return
  loadPostHog().then((p) => { if (on) p?.capture('$pageview', where()) })
}
